export const CFG = {
  fingerBendOn: 55,      // barmoq "ochiq" deb hisoblanishi uchun maksimal egilish (gradus)
  fingerBendOff: 80,     // "yopiq"qa qaytishi uchun egilish (gisterezis — titrashga qarshi)
  thumbReachOn: 1.30,    // bosh barmoq uchining kaft markazidan uzoqligi (nisbat)
  thumbReachOff: 1.12,
  voteWindow: 9,         // necha kadr bo'yicha ovoz berish
  voteNeed: 6,           // shakl almashishi uchun kerakli ovozlar
  lostDelay: 0.4,        // qo'l yo'qolganda shakl yana necha soniya turadi
  filterMinCutoff: 1.4,  // One Euro filtri: pastroq = silliqroq, lekin kechikish ko'proq
  filterBeta: 0.012,     // balandroq = tez harakatda kamroq kechikish
};

class LowPass { constructor() { this.y = null; } f(x, a) { this.y = this.y === null ? x : a * x + (1 - a) * this.y; return this.y; } }
export class OneEuro {
  constructor(minCutoff, beta, dCutoff = 1.0) { Object.assign(this, { minCutoff, beta, dCutoff }); this.x = new LowPass(); this.dx = new LowPass(); this.t = null; }
  alpha(cutoff, dt) { const tau = 1 / (2 * Math.PI * cutoff); return 1 / (1 + tau / dt); }
  filter(v, t) {
    if (this.t === null) { this.t = t; this.dx.f(0, 1); return this.x.f(v, 1); }
    const dt = Math.max(1e-3, t - this.t); this.t = t;
    const prev = this.x.y; const d = (v - prev) / dt;
    const ed = this.dx.f(d, this.alpha(this.dCutoff, dt));
    return this.x.f(v, this.alpha(this.minCutoff + this.beta * Math.abs(ed), dt));
  }
}

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const len = (v) => Math.hypot(v.x, v.y, v.z);
const dist = (a, b) => len(sub(a, b));
export function bendDeg(a, b, c) { // b nuqtadagi egilish: 0 = tekis
  const u = sub(a, b), v = sub(c, b);
  const cos = (u.x * v.x + u.y * v.y + u.z * v.z) / (len(u) * len(v) + 1e-9);
  return 180 - (Math.acos(Math.min(1, Math.max(-1, cos))) * 180 / Math.PI);
}


const FINGERS = [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];

export function fingerState(world, previous = [false,false,false,false,false]) {
  const open = [...previous];
  FINGERS.forEach(([m, p, d, tip], i) => {
    const bend = bendDeg(world[m], world[p], world[d]) + bendDeg(world[p], world[d], world[tip]);
    const reach = dist(world[tip], world[0]) > dist(world[p], world[0]);
    if (open[i + 1]) { if (bend > CFG.fingerBendOff || !reach) open[i + 1] = false; }
    else if (bend < CFG.fingerBendOn && reach) open[i + 1] = true;
  });
  // Bosh barmoq: tekisligi + kaftdan uzoqligi
  const palmC = { x: (world[0].x + world[5].x + world[17].x) / 3, y: (world[0].y + world[5].y + world[17].y) / 3, z: (world[0].z + world[5].z + world[17].z) / 3 };
  const thumbBend = bendDeg(world[2], world[3], world[4]);
  const reach = dist(world[4], palmC) / (dist(world[2], palmC) + 1e-9);
  const reachIdx = dist(world[4], world[5]) / (dist(world[3], world[5]) + 1e-9);
  if (open[0]) { if (reach < CFG.thumbReachOff || thumbBend > 50) open[0] = false; }
  else if (reach > CFG.thumbReachOn && thumbBend < 35 && reachIdx > 1.15) open[0] = true;

  return open;
}

export function classifyHands(hands) {
  if (hands.length === 2 && hands.every(hand => hand.count >= 4)) return 'two';
  if (!hands.length) return 'none';
  const count = Math.max(...hands.map(hand => hand.count));
  return count === 0 ? 'fist' : String(count);
}
export class GestureStabilizer {
  constructor() { this.reset(); }
  reset() { this.votes = []; this.gesture = null; this.lastSeen = -Infinity; }
  update(raw, time) {
    if (raw !== 'none' && time - this.lastSeen > CFG.lostDelay) this.votes = [];
    this.votes.push(raw);
    if (this.votes.length > CFG.voteWindow) this.votes.shift();
    const tally = new Map();
    for (const vote of this.votes) tally.set(vote, (tally.get(vote) || 0) + 1);
    const [best, count] = [...tally.entries()].sort((a,b) => b[1]-a[1])[0];
    if (raw !== 'none') this.lastSeen = time;
    if (best !== 'none' && count >= CFG.voteNeed) this.gesture = best;
    if (time - this.lastSeen > CFG.lostDelay) this.gesture = null;
    return this.gesture;
  }
}

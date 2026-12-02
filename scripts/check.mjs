import { readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
for(const file of (await readdir('public')).filter(f=>f.endsWith('.js')))execFileSync(process.execPath,['--check','public/'+file],{stdio:'inherit'});
execFileSync(process.execPath,['--check','server.mjs'],{stdio:'inherit'});
console.log('All application modules parse successfully.');

export const $ = id => document.getElementById(id);
const messages = {
  uz: {
    intro: "Kameraga qo‘lingizni ko‘rsating. Barmoqlar soni shaklni tanlaydi, ikki ochiq qo‘l prizmani kattalashtiradi, musht — shar.",
    privacy: "Video faqat qurilmangizda qayta ishlanadi. Serverga yuborilmaydi.",
    go: 'Boshlash', demo: 'Kamerasiz sinash', cancel: 'Bekor qilish', ready: 'Kameraga ruxsat berib boshlang yoki kamerasiz sinab ko‘ring.',
    loading: '3D sahna yuklanmoqda…', cameraLoading: 'Kameraga ruxsat so‘ralmoqda…', modelLoading: 'Qo‘l modeli yuklanmoqda… Birinchi marta biroz vaqt oladi.',
    cpu: 'Yengil aniqlash rejimi ishga tushmoqda…', denied: 'Kameraga ruxsat berilmadi. Brauzer manzil qatoridagi kamera belgisidan ruxsat bering va qayta bosing.',
    missing: 'Kamera topilmadi. Kamerasiz sinash rejimi ishlaydi.', busy: 'Kamera boshqa dasturda band. Uni yoping va qayta urinib ko‘ring.',
    secure: 'Kamera uchun saytni HTTPS havolasi orqali Chrome, Edge yoki Safari brauzerida oching.',
    loadError: 'Yuklanmadi. Internetni tekshirib, qayta urinib ko‘ring.', webgl: '3D grafikani ishga tushirib bo‘lmadi. Brauzerni yangilang va grafik tezlashtirishni yoqing.',
    runtime: 'Qo‘lni aniqlash to‘xtadi. Kamerani qayta ishga tushiring yoki kamerasiz sinang.', cameraEnded: 'Kamera uzildi. Qayta ulab, Boshlash tugmasini bosing.',
    stopped: 'Kamera to‘xtatildi.', paused: 'Sahifa yashirilganda kamera to‘xtatildi. Davom etish uchun Boshlash tugmasini bosing.',
    home: 'Chiqish', stop: 'Kamerani to‘xtatish', camera: 'Kamerani yoqish', snapshot: 'Rasm olish', full: 'To‘liq ekran', exitFull: 'Ekrandan chiqish',
    help: 'Yordam', close: 'Yopish', settings: 'Grafika', auto: 'Avto', low: 'Yengil', high: 'Yuqori',
    waiting: 'kutilmoqda', manual: 'Kamerasiz rejim', tracking: 'Qo‘lingizni kameraga ko‘rsating',
    hint: 'Shaklni tanlang · Barmoq yoki sichqoncha bilan suring · 1–7 tugmalari',
    captured: 'Rasm tayyor. Yuklab olish boshlandi.', snapshotError: 'Rasmni saqlab bo‘lmadi. Qayta urinib ko‘ring.',
    fullError: 'Bu brauzerda to‘liq ekran mavjud emas.', helpTitle: 'Qanday ishlaydi?',
    helpBody: 'Yorug‘ joyda kameradan 50–100 sm uzoqda turing. Qo‘l kafti va barcha barmoqlar kadrga sig‘sin. 1–5 ta barmoq shaklni almashtiradi. Musht sharni, ikkita ochiq kaft prizmani ko‘rsatadi. Kaftlaringizni uzoqlashtirib prizmani kattalashtiring. Kamerasiz rejimda pastdagi shakllarni tanlab, ekranda suring. Rasm olish faqat tugmani bosganingizda tasvirni qurilmangizga saqlaydi.',
    names: ['Tetraedr','Kub','Piramida','Oktaedr','Ikosaedr','Prizma','Shar'], labels: ['1 barmoq','2','3','4','5','2 qo‘l','Musht']
  },
  ru: {
    intro: 'Покажите руку камере. Количество пальцев выбирает фигуру, две открытые ладони увеличивают призму, кулак — шар.',
    privacy: 'Видео обрабатывается только на вашем устройстве и не отправляется на сервер.',
    go: 'Начать', demo: 'Попробовать без камеры', cancel: 'Отмена', ready: 'Разрешите доступ к камере или попробуйте без неё.', loading: 'Загрузка 3D-сцены…',
    cameraLoading: 'Запрашиваем доступ к камере…', modelLoading: 'Загружается модель рук… Первый запуск займёт немного времени.', cpu: 'Запускается облегчённое распознавание…',
    denied: 'Доступ к камере запрещён. Разрешите его через значок камеры в адресной строке и попробуйте снова.', missing: 'Камера не найдена. Можно попробовать без камеры.',
    busy: 'Камера занята другой программой. Закройте её и попробуйте снова.', secure: 'Для камеры откройте HTTPS-ссылку в Chrome, Edge или Safari.',
    loadError: 'Не удалось загрузить. Проверьте интернет и попробуйте снова.', webgl: 'Не удалось запустить 3D. Обновите браузер и включите аппаратное ускорение.',
    runtime: 'Распознавание остановилось. Перезапустите камеру или попробуйте без неё.', cameraEnded: 'Камера отключилась. Подключите её и нажмите «Начать».',
    stopped: 'Камера остановлена.', paused: 'Камера остановлена, когда вкладка скрылась. Нажмите «Начать», чтобы продолжить.',
    home: 'Выйти', stop: 'Остановить камеру', camera: 'Включить камеру', snapshot: 'Снимок', full: 'Полный экран', exitFull: 'Выйти из экрана',
    help: 'Помощь', close: 'Закрыть', settings: 'Графика', auto: 'Авто', low: 'Лёгкая', high: 'Высокая', waiting: 'ожидание', manual: 'Без камеры', tracking: 'Покажите руку камере',
    hint: 'Выберите фигуру · Перемещайте пальцем или мышью · Клавиши 1–7', captured: 'Снимок готов. Загрузка началась.', snapshotError: 'Не удалось сохранить снимок. Попробуйте снова.',
    fullError: 'Полный экран недоступен в этом браузере.', helpTitle: 'Как это работает?',
    helpBody: 'Встаньте в освещённом месте на расстоянии 50–100 см от камеры. Ладонь и все пальцы должны быть в кадре. 1–5 пальцев меняют фигуру. Кулак показывает шар, две открытые ладони — призму. Раздвигайте ладони, чтобы увеличить призму. Без камеры выбирайте фигуры внизу и перемещайте их по экрану. Снимок сохраняется на устройство только при нажатии кнопки.',
    names: ['Тетраэдр','Куб','Пирамида','Октаэдр','Икосаэдр','Призма','Шар'], labels: ['1 палец','2','3','4','5','2 руки','Кулак']
  },
  en: {
    intro: 'Show your hand to the camera. Your finger count selects a shape, two open hands resize the prism, and a fist creates a sphere.',
    privacy: 'Video is processed only on your device. It is never sent to a server.',
    go: 'Start', demo: 'Try without camera', cancel: 'Cancel', ready: 'Allow the camera to start, or try without it.', loading: 'Loading the 3D scene…', cameraLoading: 'Requesting camera access…',
    modelLoading: 'Loading the hand model… The first launch may take a moment.', cpu: 'Starting lightweight tracking…', denied: 'Camera access was denied. Allow it using the camera icon in your address bar, then try again.',
    missing: 'No camera found. You can try without a camera.', busy: 'Another application is using the camera. Close it and try again.', secure: 'Open the HTTPS link in Chrome, Edge or Safari to use the camera.',
    loadError: 'Could not load. Check your connection and try again.', webgl: 'Could not start 3D graphics. Update your browser and enable hardware acceleration.',
    runtime: 'Hand tracking stopped. Restart the camera or try without it.', cameraEnded: 'The camera disconnected. Reconnect it and press Start.', stopped: 'Camera stopped.',
    paused: 'The camera stopped when the tab was hidden. Press Start to continue.', home: 'Exit', stop: 'Stop camera', camera: 'Enable camera', snapshot: 'Snapshot', full: 'Fullscreen', exitFull: 'Exit fullscreen',
    help: 'Help', close: 'Close', settings: 'Graphics', auto: 'Auto', low: 'Low', high: 'High', waiting: 'waiting', manual: 'No camera', tracking: 'Show your hand to the camera',
    hint: 'Select a shape · Move it with your finger or mouse · Keys 1–7', captured: 'Snapshot ready. Download started.', snapshotError: 'Could not save the snapshot. Please try again.',
    fullError: 'Fullscreen is unavailable in this browser.', helpTitle: 'How does it work?',
    helpBody: 'Stand in a well-lit place, 50–100 cm from the camera. Keep your palm and all fingers in frame. Hold up 1–5 fingers to switch shapes. A fist shows a sphere, and two open palms show a prism. Move your palms apart to enlarge the prism. Without a camera, select shapes below and move them across the screen. A snapshot is saved to your device only when you press the button.',
    names: ['Tetrahedron','Cube','Pyramid','Octahedron','Icosahedron','Prism','Sphere'], labels: ['1 finger','2','3','4','5','2 hands','Fist']
  }
};
export let language = 'uz';
try { const saved = localStorage.getItem('fv.language'); if (messages[saved]) language = saved; } catch {}
export const tr = key => messages[language][key] ?? key;
export const shapeKeys = ['1','2','3','4','5','two','fist'];
export const shapeName = key => tr('names')[shapeKeys.indexOf(key)] || tr('waiting');
export function applyLanguage() {
  document.documentElement.lang = language;
  $('language').value = language;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
  document.querySelectorAll('[data-key]').forEach(el => {
    const idx = shapeKeys.indexOf(el.dataset.key);
    el.querySelector('span').textContent = tr('labels')[idx] + ' · ' + tr('names')[idx];
  });
  document.dispatchEvent(new Event('languagechange'));
}
export function setLanguage(value) {
  language = messages[value] ? value : 'uz';
  try { localStorage.setItem('fv.language', language); } catch {}
  applyLanguage();
}
export function status(key, error = false) {
  $('status').textContent = tr(key);
  $('status').classList.toggle('err', error);
  $('status').dataset.i18n = key;
}
let toastTimer;
export function toast(key) {
  const el = $('toast'); el.textContent = tr(key); el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 4500);
}

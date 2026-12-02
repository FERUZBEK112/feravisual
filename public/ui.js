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

const studioMessages = {
 uz: {
  intro:'Qo‘lingiz bilan butun bir olam yarating. Galaktikalar, jonli mavjudotlar va energiya — barchasi sizning harakatingizga javob beradi.',
  heroTitle:'Tasavvuringizga',heroAccent:'harakat bering.',heroTag:'INTERAKTIV VIZUAL STUDIYA',
  go:'Kamera bilan boshlash',demo:'Kamerasiz sinash',collection:'Sahnalar to‘plami',sceneCount:'19 ta interaktiv sahna',studio:'Sahnalar',customize:'Sozlash',
  all:'Barchasi',cosmos:'Kosmos',nature:'Tabiat',energy:'Energiya',shapes:'Klassik',favorites:'Sevimlilar',emptyFavorites:'Sahnada ☆ tugmasini bosib, yoqqanlarini shu yerga qo‘shing.',
  favorite:'Sevimlilarga qo‘shish',previous:'Oldingi',next:'Keyingi',shuffle:'Tasodifiy',burst:'Energiya',pauseMotion:'Pauza',resumeMotion:'Davom etish',focus:'Fokus',showControls:'Boshqaruvni ko‘rsatish',
  size:'Kattalik',speed:'Tezlik',glow:'Yorqinlik',palette:'Rang palitrasi',original:'Asl ranglar',aurora:'Aurora',sunset:'Quyosh botishi',ice:'Muz',backdrop:'Orqa fon',space:'Kosmik',dark:'Qora',cameraBackground:'Kamera',
  controlMode:'Sahnani almashtirish',selectedScene:'Tanlangan sahna',gestureScenes:'Barmoqlar bilan',gestureCollection:'Imo-ishora to‘plami',skeleton:'Qo‘l chiziqlarini ko‘rsatish',resetView:'Ko‘rinishni tiklash',
  share:'Ulashish',linkCopied:'Sahna havolasi nusxalandi.',shareTitle:'Shu sahnani ulashing',record:'Video yozish',stopRecord:'Yozishni tugatish',recordLimit:'Video 30 soniyagacha yoziladi.',recordSaved:'Video tayyor. Yuklab olish boshlandi.',recordUnsupported:'Bu brauzer video yozishni qo‘llamaydi. Rasm olishdan foydalaning.',recordError:'Video yozib bo‘lmadi. Rasm olishdan foydalaning.',
  tracking:'Kaft bilan boshqaring · Ikki qo‘l bilan kattalashtiring',hint:'Surib aylantiring · G‘ildirak yoki ikki barmoq bilan kattalashtiring',gestureCount:'barmoqlar',twoHands:'2 qo‘l',fistLabel:'Musht',
  helpBody:'Kamerasiz: sahnani tanlang, surib aylantiring, sichqoncha g‘ildiragi yoki ikki barmoq bilan kattalashtiring. Space — pauza, E — energiya, H — fokus. Kamera bilan: kaftni ko‘rsating; ikki ochiq kaftni uzoqlashtirib sahnani kattalashtiring. Sozlash ichidagi “Barmoqlar bilan” rejimi tanlangan to‘plam sahnalarini 1–5 barmoq, ikki kaft va musht orqali almashtiradi. Avvalgi shakllar “Klassik”da. Video va rasm faqat qurilmangizga saqlanadi. Quyosh tizimi va atom — badiiy tasvir, o‘lchamlar masshtabda emas.',
  feature1:'Qo‘l bilan boshqaruv',feature2:'12 yangi olam',feature3:'Rasm va video',versionTag:'STUDIO 2.0',loadingScene:'Sahna tayyorlanmoqda…'
 },
 ru: {
  intro:'Создайте целый мир движением руки. Галактики, живые создания и энергия откликаются на ваши движения.',heroTitle:'Приведите воображение',heroAccent:'в движение.',heroTag:'ИНТЕРАКТИВНАЯ ВИЗУАЛЬНАЯ СТУДИЯ',
  go:'Начать с камерой',demo:'Попробовать без камеры',collection:'Коллекция сцен',sceneCount:'19 интерактивных сцен',studio:'Сцены',customize:'Настроить',all:'Все',cosmos:'Космос',nature:'Природа',energy:'Энергия',shapes:'Классика',favorites:'Избранное',emptyFavorites:'Нажмите ☆ рядом со сценой, чтобы добавить её сюда.',favorite:'Добавить в избранное',previous:'Назад',next:'Далее',shuffle:'Случайная',burst:'Энергия',pauseMotion:'Пауза',resumeMotion:'Продолжить',focus:'Фокус',showControls:'Показать управление',
  size:'Размер',speed:'Скорость',glow:'Свечение',palette:'Палитра',original:'Оригинал',aurora:'Аврора',sunset:'Закат',ice:'Лёд',backdrop:'Фон',space:'Космос',dark:'Чёрный',cameraBackground:'Камера',controlMode:'Переключение сцен',selectedScene:'Выбранная сцена',gestureScenes:'Пальцами',gestureCollection:'Коллекция жестов',skeleton:'Показывать линии рук',resetView:'Сбросить вид',share:'Поделиться',linkCopied:'Ссылка на сцену скопирована.',shareTitle:'Поделитесь этой сценой',record:'Записать видео',stopRecord:'Остановить запись',recordLimit:'Запись видео до 30 секунд.',recordSaved:'Видео готово. Загрузка началась.',recordUnsupported:'Этот браузер не поддерживает запись видео. Сделайте снимок.',recordError:'Не удалось записать видео. Сделайте снимок.',tracking:'Управляйте ладонью · Масштабируйте двумя руками',hint:'Перетаскивайте для вращения · Масштабируйте колесом или двумя пальцами',gestureCount:'пальцы',twoHands:'2 руки',fistLabel:'Кулак',
  helpBody:'Без камеры: выберите сцену, перетаскивайте для вращения, используйте колесо или два пальца для масштаба. Space — пауза, E — энергия, H — фокус. С камерой: покажите ладонь; разводите две открытые ладони для увеличения сцены. В настройках режим «Пальцами» переключает сцены коллекции с помощью 1–5 пальцев, двух ладоней и кулака. Старые фигуры находятся в «Классике». Видео и снимки сохраняются только на устройство. Солнечная система и атом — художественные изображения, размеры не в масштабе.',feature1:'Управление жестами',feature2:'12 новых миров',feature3:'Фото и видео',versionTag:'STUDIO 2.0',loadingScene:'Подготовка сцены…'
 },
 en: {
  intro:'Create a whole world with a wave of your hand. Galaxies, living creatures and energy respond to your movement.',heroTitle:'Set your imagination',heroAccent:'in motion.',heroTag:'INTERACTIVE VISUAL STUDIO',go:'Start with camera',demo:'Try without camera',collection:'Scene collection',sceneCount:'19 interactive scenes',studio:'Scenes',customize:'Customize',all:'All',cosmos:'Cosmos',nature:'Nature',energy:'Energy',shapes:'Classics',favorites:'Favorites',emptyFavorites:'Press ☆ beside a scene to save it here.',favorite:'Add to favorites',previous:'Previous',next:'Next',shuffle:'Shuffle',burst:'Energy',pauseMotion:'Pause',resumeMotion:'Resume',focus:'Focus',showControls:'Show controls',
  size:'Size',speed:'Speed',glow:'Glow',palette:'Palette',original:'Original',aurora:'Aurora',sunset:'Sunset',ice:'Ice',backdrop:'Background',space:'Cosmic',dark:'Black',cameraBackground:'Camera',controlMode:'Scene switching',selectedScene:'Selected scene',gestureScenes:'With fingers',gestureCollection:'Gesture collection',skeleton:'Show hand lines',resetView:'Reset view',share:'Share',linkCopied:'Scene link copied.',shareTitle:'Share this scene',record:'Record video',stopRecord:'Stop recording',recordLimit:'Video records for up to 30 seconds.',recordSaved:'Video ready. Download started.',recordUnsupported:'This browser cannot record video. Use Snapshot instead.',recordError:'Could not record video. Use Snapshot instead.',tracking:'Move your palm · Scale with two hands',hint:'Drag to rotate · Scroll or pinch to zoom',gestureCount:'fingers',twoHands:'2 hands',fistLabel:'Fist',
  helpBody:'Without a camera: choose a scene, drag to rotate, scroll or pinch to scale. Space pauses, E releases energy, H toggles focus. With a camera: show your palm; move two open palms apart to enlarge the scene. In Customize, “With fingers” switches the collection’s scenes using 1–5 fingers, two palms and a fist. Original shapes live in Classics. Videos and snapshots save only to your device. The solar system and atom are artistic representations, not to scale.',feature1:'Gesture control',feature2:'12 new worlds',feature3:'Photo and video',versionTag:'STUDIO 2.0',loadingScene:'Preparing scene…'
 }
};
for(const lang of Object.keys(studioMessages)) Object.assign(messages[lang],studioMessages[lang]);

export let language = 'uz';
try { const saved = localStorage.getItem('fv.language'); if (messages[saved]) language = saved; } catch {}
export const tr = key => messages[language][key] ?? key;
export const shapeKeys = ['1','2','3','4','5','two','fist'];
export const shapeName = key => tr('names')[shapeKeys.indexOf(key)] || tr('waiting');
export function applyLanguage() {
  document.documentElement.lang = language;
  $('language').value = language;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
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

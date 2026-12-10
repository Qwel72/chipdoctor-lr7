"use strict";

const root = document.documentElement;
const byId = (id) => document.getElementById(id);
const money = new Intl.NumberFormat("ru-RU");
const formatPrice = (price) => `${money.format(price)} ₽`;
const formatRange = ([low, high]) => `${money.format(low)}–${formatPrice(high)}`;

root.classList.replace("no-js", "js");

// Тема сохраняется на устройстве, если браузер разрешает локальное хранилище.
const themeButton = byId("theme-toggle");
const themeIcon = themeButton.querySelector("use");
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeKey = "chipdoctor-theme";

function applyTheme(theme) {
  const dark = theme === "dark";
  root.dataset.theme = theme;
  themeButton.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
  themeIcon.setAttribute("href", dark ? "#i-sun" : "#i-moon");
  themeColor.content = getComputedStyle(root).getPropertyValue("--theme-color").trim();
}

try {
  const savedTheme = localStorage.getItem(themeKey);
  if (savedTheme === "light" || savedTheme === "dark") applyTheme(savedTheme);
} catch {
  // При открытии локального файла хранилище может быть недоступно.
}
themeButton.hidden = false;
themeButton.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // Переключение работает и без сохранения.
  }
});

// Мобильное меню, текущий раздел и заряд батареи по мере прокрутки.
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navigation = byId("site-nav");
const navLinks = [...navigation.querySelectorAll("a")];
const sections = navLinks.map((link) => document.querySelector(link.hash));
const battery = document.querySelector(".battery");
const batteryFill = byId("battery-fill");
const batteryText = byId("battery-text");
const smallScreen = window.matchMedia("(max-width: 768px)");
let currentSection = -1;
let currentProgress = -1;
let scrollFrame = 0;

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
}

menuButton.hidden = false;
menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});
smallScreen.addEventListener("change", () => setMenu(false));

function updateScroll() {
  scrollFrame = 0;
  const maxScroll = root.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0
    ? Math.max(0, Math.min(100, Math.round(window.scrollY / maxScroll * 100)))
    : 0;

  if (currentProgress !== progress) {
    currentProgress = progress;
    battery.setAttribute("aria-valuenow", progress);
    batteryText.textContent = `${progress}%`;
    batteryFill.setAttribute("width", (18 * progress / 100).toFixed(2));
    const color = progress < 20 ? "var(--danger)" : progress < 50 ? "#f8ca77" : "var(--success)";
    battery.style.setProperty("--battery-color", color);
  }

  const threshold = header.offsetHeight + Math.min(110, window.innerHeight * 0.2);
  let active = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= threshold) active = index;
  });
  if (progress === 100) active = sections.length - 1;
  if (currentSection !== active) {
    currentSection = active;
    navLinks.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
}

function scheduleScrollUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}

window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("resize", scheduleScrollUpdate);
new ResizeObserver(scheduleScrollUpdate).observe(document.body);
scheduleScrollUpdate();

// Данные демонстрационной диагностики по устройствам и симптомам.
const otherSymptom = {
  name: "Другая проблема",
  check: "Уточним модель и симптомы. Укажите в заявке, когда появилась проблема и что уже пробовали сделать."
};

const devices = {
  phone: {
    name: "Смартфон",
    diagramTitle: "Схема смартфона",
    partPrices: { screen: 3500, board: 2500, camera: 2200, battery: 1800, port: 1500 },
    symptoms: [
      {
        key: "power",
        name: "Не включается",
        check: "Проверим, реагирует ли смартфон на зарядку, и измерим напряжение аккумулятора. Если питание поступает, отдельно проверим плату."
      },
      {
        key: "screen",
        name: "Разбит экран",
        check: "Проверим изображение, сенсор и геометрию корпуса. Цена модуля зависит от модели.",
        service: "Замена дисплейного модуля", range: [3500, 9500], time: "2–4 часа"
      },
      {
        name: "Быстро разряжается",
        check: "Проверим состояние аккумулятора и расход в режиме ожидания. Повышенный расход может быть связан с приложениями или платой.",
        service: "Замена аккумулятора", range: [1800, 4500], time: "1–2 часа"
      },
      {
        key: "charging",
        name: "Не заряжается",
        check: "Проверим кабель и адаптер, осмотрим разъём на загрязнение и повреждения.",
        service: "Замена разъёма зарядки", range: [1500, 3800], time: "2–4 часа"
      },
      otherSymptom
    ]
  },
  tablet: {
    name: "Планшет",
    diagramTitle: "Схема планшета",
    partPrices: { screen: 3000, camera: 2100, battery: 2000, board: 2500, port: 1600 },
    symptoms: [
      {
        name: "Разбит экран",
        check: "Проверим изображение, отклик сенсора и состояние рамки. Уточним, можно ли заменить сенсор отдельно.",
        service: "Замена дисплейного модуля", range: [3000, 11000], time: "1–2 дня"
      },
      {
        name: "Не заряжается",
        check: "Проверим адаптер, кабель и разъём. По току зарядки определим, нужно ли проверять цепь питания.",
        service: "Замена разъёма зарядки", range: [1600, 4200], time: "1–2 дня"
      },
      {
        name: "Не включается",
        check: "Проверим питание и запуск экрана. От результата зависит, нужен ли новый аккумулятор, дисплей или ремонт платы."
      },
      {
        name: "Быстро разряжается",
        check: "Проверим ёмкость аккумулятора, расход в режиме ожидания и температуру корпуса.",
        service: "Замена аккумулятора", range: [2000, 6000], time: "1–2 дня"
      },
      otherSymptom
    ]
  },
  laptop: {
    name: "Ноутбук",
    diagramTitle: "Схема ноутбука",
    partPrices: { screen: 4500, keyboard: 2500, trackpad: 2200, cooling: 1200, board: 3500, storage: 2500, port: 1700, dataPort: 2000, battery: 2900 },
    symptoms: [
      {
        name: "Шумит и греется",
        check: "Измерим температуру под нагрузкой, проверим вентилятор и состояние радиатора.",
        service: "Чистка и замена термопасты", range: [1200, 3500], time: "2–4 часа"
      },
      {
        name: "Не заряжается",
        check: "Проверим адаптер, разъём питания и состояние аккумулятора. Цена ниже относится к замене разъёма.",
        service: "Замена разъёма питания", range: [1700, 4500], time: "1–2 дня"
      },
      {
        name: "Тормозит",
        check: "Проверим температуру, состояние накопителя и нагрузку на систему. Цена зависит от того, поможет ли настройка, чистка или потребуется замена детали."
      },
      {
        name: "Не работают клавиши",
        check: "Проверим отдельные клавиши, подключение шлейфа и следы жидкости. У некоторых моделей клавиатура меняется вместе с верхней панелью.",
        service: "Замена клавиатуры", range: [2500, 7000], time: "1–2 дня"
      },
      {
        name: "Не работает трекпад",
        check: "Проверим настройки, шлейф и состояние трекпада. Если поверхность приподнялась, отдельно осмотрим аккумулятор.",
        service: "Замена трекпада", range: [2200, 6000], time: "1–2 дня"
      },
      {
        name: "Разбит экран",
        check: "Проверим матрицу, петли и рамку. Если повреждена крышка, её стоимость рассчитывается отдельно.",
        service: "Замена матрицы", range: [4500, 15000], time: "1–3 дня"
      },
      {
        name: "Не работает разъём USB или HDMI",
        check: "Проверим разъём с исправным кабелем и устройством. Если контакты целы, проверим пайку и сигнальные цепи.",
        service: "Ремонт или замена разъёма USB или HDMI", range: [2000, 5000], time: "1–2 дня"
      },
      otherSymptom
    ]
  }
};

const quiz = byId("quiz-form");
const question = byId("quiz-question");
const options = byId("quiz-options");
const next = byId("quiz-next");
const back = byId("quiz-back");
const apply = byId("quiz-apply");
const reset = byId("quiz-reset");
const quizFields = byId("quiz-fields");
const quizResult = byId("quiz-result");
const resultTitle = byId("quiz-result-title");
const stepText = byId("quiz-step");
const stepBars = [...document.querySelectorAll(".quiz-bars i")];
const contactMessage = byId("contact-message");
let step = 1;
let chosenDevice = "";
let chosenSymptom = "";
let lastEstimate = "";

function addQuizOption(value, name, checked) {
  const label = document.createElement("label");
  const input = document.createElement("input");

  label.className = "quiz-option";
  input.type = "radio";
  input.name = "choice";
  input.value = value;
  input.required = true;
  input.checked = value === checked;
  label.append(input, document.createTextNode(name));
  options.append(label);
}

function showQuiz(newStep, moveFocus = true) {
  step = newStep;
  stepText.textContent = `Шаг ${step} из 3`;
  stepBars.forEach((bar, index) => bar.classList.toggle("complete", index < step));
  quizFields.hidden = quizFields.disabled = step === 3;
  quizResult.hidden = apply.hidden = reset.hidden = step !== 3;
  next.hidden = step === 3;
  back.hidden = step === 1;
  back.textContent = step === 3 ? "Изменить симптом" : "Назад";
  next.textContent = step === 1 ? "Продолжить" : "Показать оценку";
  options.replaceChildren();

  if (step === 1) {
    question.textContent = "Какое устройство сломалось?";
    for (const [key, device] of Object.entries(devices)) addQuizOption(key, device.name, chosenDevice);
  } else if (step === 2) {
    question.textContent = "Что случилось с устройством?";
    devices[chosenDevice].symptoms.forEach((symptom, index) => {
      addQuizOption(String(index), symptom.name, chosenSymptom);
    });
  } else {
    const device = devices[chosenDevice];
    const symptom = device.symptoms[Number(chosenSymptom)];
    resultTitle.textContent = `${device.name} / ${symptom.name.toLowerCase()}`;
    byId("quiz-result-check").textContent = symptom.check;
    byId("quiz-estimate").hidden = !symptom.range;
    byId("quiz-unpriced").hidden = Boolean(symptom.range);
    if (symptom.range) {
      byId("quiz-service").textContent = symptom.service;
      byId("quiz-price").textContent = formatRange(symptom.range);
      byId("quiz-time").textContent = symptom.time;
    }
  }

  showDeviceDiagram(chosenDevice || "phone");
  if (moveFocus) (step === 3 ? resultTitle : question).focus({ preventScroll: true });
}

options.addEventListener("change", (event) => {
  if (step === 1 && event.target instanceof HTMLInputElement) {
    selectDevice(event.target.value);
  }
});

function selectDevice(key) {
  if (chosenDevice !== key) chosenSymptom = "";
  chosenDevice = key;
  showDeviceDiagram(key);
}

quiz.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = new FormData(quiz).get("choice");
  if (value === null) return;

  if (step === 1) {
    selectDevice(value);
    showQuiz(2);
  } else if (step === 2) {
    chosenSymptom = value;
    showQuiz(3);
  }
});
back.addEventListener("click", () => {
  if (step === 3) {
    showQuiz(2);
  } else {
    chosenSymptom = new FormData(quiz).get("choice") ?? "";
    showQuiz(1);
  }
});
reset.addEventListener("click", () => {
  chosenDevice = chosenSymptom = "";
  showQuiz(1);
});

for (const link of document.querySelectorAll("[data-device-link]")) {
  link.addEventListener("click", () => {
    const device = link.dataset.deviceLink;
    selectDevice(device);
    const symptomKey = link.dataset.symptomLink;
    const index = symptomKey
      ? devices[device].symptoms.findIndex((symptom) => symptom.key === symptomKey)
      : -1;
    chosenSymptom = index < 0 ? "" : String(index);
    showQuiz(index < 0 ? 2 : 3);
  });
}

apply.addEventListener("click", () => {
  const device = devices[chosenDevice];
  const symptom = device.symptoms[Number(chosenSymptom)];
  const estimate = symptom.range
    ? `${symptom.service}: ${formatRange(symptom.range)}, ${symptom.time} при наличии детали.`
    : "Цена и срок после диагностики.";
  const estimateText = `Устройство: ${device.name.toLowerCase()}. Симптом: ${symptom.name.toLowerCase()}. ${estimate}`;
  let ownText = contactMessage.value;
  if (lastEstimate && (ownText === lastEstimate || ownText.startsWith(`${lastEstimate}\n\n`))) {
    ownText = ownText.slice(lastEstimate.length).trimStart();
  }
  contactMessage.value = ownText.trim() ? `${estimateText}\n\n${ownText}` : estimateText;
  lastEstimate = estimateText;
  contactMessage.dispatchEvent(new Event("input", { bubbles: true }));
  contactMessage.focus({ preventScroll: true });
});

// Схема реагирует на клик и касание. Для клавиатуры используется список деталей.
const parts = {
  screen: "Замена дисплея.",
  battery: "Замена аккумулятора.",
  board: "Диагностика платы и пайка компонентов.",
  camera: "Замена модуля камеры.",
  port: "Замена разъёма питания.",
  dataPort: "Восстановление контактов или замена разъёма USB или HDMI.",
  cooling: "Чистка вентилятора и замена термопасты.",
  storage: "Проверка и замена накопителя.",
  keyboard: "Проверка шлейфа, чистка или замена клавиатуры.",
  trackpad: "Проверка шлейфа и замена трекпада."
};
const diagrams = [...document.querySelectorAll("[data-diagram]")];
const diagramSvg = document.querySelector(".device-diagram");
const partButtons = [...diagramSvg.querySelectorAll("[data-part]")];
const partSelect = byId("part-select");
let activeDiagram;

function showDeviceDiagram(device) {
  if (activeDiagram?.dataset.diagram === device) return;

  for (const diagram of diagrams) {
    const active = diagram.dataset.diagram === device;
    diagram.toggleAttribute("hidden", !active);
    if (active) activeDiagram = diagram;
  }
  byId("schematic-title").textContent = devices[device].diagramTitle;
  partSelect.replaceChildren(...Array.from(activeDiagram.querySelectorAll("[data-part]"), (button) =>
    new Option(button.dataset.label, button.dataset.part)
  ));
  showPart("screen");
}

function showPart(key) {
  const button = activeDiagram.querySelector(`[data-part="${key}"]`);
  if (!button) return;

  partButtons.forEach((partButton) => partButton.toggleAttribute("data-selected", partButton === button));
  partSelect.value = key;
  byId("part-name").textContent = button.dataset.label;
  byId("part-description").textContent = parts[key];
  const price = devices[activeDiagram.dataset.diagram].partPrices[key];
  byId("part-price").textContent = `от ${formatPrice(price)}`;
}

partSelect.addEventListener("change", () => showPart(partSelect.value));
document.querySelector(".part-control").hidden = false;
diagramSvg.addEventListener("click", (event) => {
  const part = event.target.closest("[data-part]");
  if (part) showPart(part.dataset.part);
});

byId("quiz-interactive").hidden = false;
showQuiz(1, false);

// Фотографии можно листать кнопками и стрелками во время просмотра.
const galleryDialog = byId("gallery-dialog");
const galleryPreview = byId("gallery-preview");
const galleryLinks = [...document.querySelectorAll(".gallery-link")];
let activePhoto = 0;

function showGalleryPhoto(index) {
  activePhoto = (index + galleryLinks.length) % galleryLinks.length;
  const link = galleryLinks[activePhoto];
  const image = link.querySelector("img");
  const caption = link.dataset.caption;
  const position = `${activePhoto + 1} из ${galleryLinks.length}`;

  galleryPreview.src = link.href;
  galleryPreview.alt = image.alt;
  byId("gallery-caption").textContent = caption;
  byId("gallery-position").textContent = position;
  if (galleryDialog.open) byId("gallery-announcement").textContent = `${caption}. ${position}.`;
}

if (typeof galleryDialog.showModal === "function") {
  galleryLinks.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      byId("gallery-announcement").textContent = "";
      showGalleryPhoto(index);
      galleryDialog.showModal();
    });
  });
  galleryDialog.querySelectorAll("[data-gallery-step]").forEach((button) => {
    button.addEventListener("click", () => showGalleryPhoto(activePhoto + Number(button.dataset.galleryStep)));
  });
  galleryDialog.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    showGalleryPhoto(activePhoto + (event.key === "ArrowRight" ? 1 : -1));
  });
  galleryDialog.addEventListener("click", (event) => {
    if (event.target === galleryDialog) galleryDialog.close();
  });
}

// Проверка формы в браузере. Введённые данные не отправляются.
const contactForm = byId("contact-form");
const status = byId("form-status");
const validators = [
  { input: byId("contact-name"), error: byId("error-name"), message: "Введите имя, минимум 2 символа.", valid: (value) => value.length >= 2 },
  { input: byId("contact-email"), error: byId("error-email"), message: "Введите email с символом @, например name@example.ru.", valid: (value) => /^[^\s@]+@[^\s@]+$/.test(value) },
  { input: contactMessage, error: byId("error-message"), message: "Опишите поломку, минимум 10 символов.", valid: (value) => value.length >= 10 && value.length <= 2000 }
];

function validateField(field) {
  const value = field.input.value.trim();
  const invalid = !field.valid(value);
  field.error.textContent = value.length > 2000 ? "Сократите сообщение до 2000 символов." : invalid ? field.message : "";
  if (invalid) field.input.setAttribute("aria-invalid", "true");
  else field.input.removeAttribute("aria-invalid");
  return !invalid;
}

for (const field of validators) {
  field.input.addEventListener("input", () => {
    status.hidden = true;
    if (field.input.hasAttribute("aria-invalid")) validateField(field);
  });
}
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const invalid = validators.filter((field) => !validateField(field));
  status.hidden = invalid.length > 0;
  if (invalid.length) invalid[0].input.focus();
  else {
    contactForm.reset();
    lastEstimate = "";
  }
});
contactForm.noValidate = true;
byId("contact-submit").disabled = false;

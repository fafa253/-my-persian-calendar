
const grid = document.getElementById("week-grid");
const title = document.getElementById("month-title");
const effects = document.getElementById("season-effects");

let currentWeek = getSaturday(new Date());
let isTurning = false;

const weekdays = [
  "شنبه", "یکشنبه", "دوشنبه",
  "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"
];

const months = [
  "فروردین", "اردیبهشت", "خرداد",
  "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر",
  "دی", "بهمن", "اسفند"
];

function getSaturday(date) {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  d.setHours(12, 0, 0, 0);
  return d;
}

function normalizeDigits(value) {
  return String(value)
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}

function getDatePart(date, type) {
  const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    day: "numeric",
    month: "numeric",
    year: "numeric"
  }).formatToParts(date);

  const part = parts.find(p => p.type === type);
  return part ? normalizeDigits(part.value) : "";
}

function getMonthNumber(date) {
  return Number(getDatePart(date, "month"));
}

function getFullDate(date) {
  const year = getDatePart(date, "year");
  const month = getDatePart(date, "month");
  const day = getDatePart(date, "day");

  return `${year}/${month}/${day}`;
}

function storageKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return "note-" + y + "-" + m + "-" + d;
}

function lockStorageKey(date) {
  return "locked-" + storageKey(date);
}

function render() {
  grid.innerHTML = "";

  const monthNumber = getMonthNumber(currentWeek);
  title.textContent = months[monthNumber - 1] || "تقویم من";

  for (let i = 0; i < 7; i++) {
    const date = new Date(currentWeek);
    date.setDate(date.getDate() + i);

    const card = document.createElement("article");
    card.className = "day-card" + (i === 6 ? " friday" : "");

    const dayTitle = document.createElement("div");
    dayTitle.className = "day-title";

    const name = document.createElement("span");
    name.textContent = weekdays[i];

    const butterfly = document.createElement("span");
    butterfly.className = "note-flower";
    butterfly.textContent = "🦋";
    butterfly.setAttribute("aria-label", "این روز یادداشت دارد");

    const number = document.createElement("span");
    number.textContent = getFullDate(date);

    const lockIcon = document.createElement("span");
    lockIcon.className = "note-lock";
    lockIcon.textContent = "🔒";
    lockIcon.setAttribute("aria-label", "یادداشت قفل است");

    dayTitle.append(name, butterfly, number, lockIcon);

    const note = document.createElement("textarea");
    note.placeholder = i === 6
      ? "روز تعطیل؛ برای خودت وقت بگذار..."
      : "یادداشت‌های امروزت را بنویس...";

    note.value = localStorage.getItem(storageKey(date)) || "";

    butterfly.hidden = note.value.trim().length === 0;

    // وضعیت قفل این روز
    let isLocked = localStorage.getItem(lockStorageKey(date)) === "true";

    function updateLock() {
      note.readOnly = isLocked;
      lockIcon.hidden = !isLocked;
      card.classList.toggle("locked-day", isLocked);
    }

    updateLock();

    // ذخیره یادداشت و نمایش پروانه
    note.addEventListener("input", () => {
      const hasNote = note.value.trim().length > 0;

      if (hasNote) {
        localStorage.setItem(storageKey(date), note.value);
      } else {
        localStorage.removeItem(storageKey(date));
      }

      butterfly.hidden = !hasNote;
    });

    // قفل و باز کردن با نگه داشتن عنوان روز
    let pressTimer = null;
    let longPressDone = false;

    dayTitle.addEventListener("pointerdown", () => {
      longPressDone = false;

      pressTimer = setTimeout(() => {
        isLocked = !isLocked;

        localStorage.setItem(
          lockStorageKey(date),
          String(isLocked)
        );

        updateLock();
        longPressDone = true;

        if (navigator.vibrate) {
          navigator.vibrate(35);
        }
      }, 650);
    });

    function cancelPress() {
      clearTimeout(pressTimer);
    }

    dayTitle.addEventListener("pointerup", cancelPress);
    dayTitle.addEventListener("pointerleave", cancelPress);
    dayTitle.addEventListener("pointercancel", cancelPress);

    dayTitle.addEventListener("contextmenu", event => {
      event.preventDefault();
    });

    card.append(dayTitle, note);

    if (i === 6) {
      const holiday = document.createElement("small");
      holiday.textContent = "تعطیل";
      card.append(holiday);
    }

    grid.appendChild(card);
  }

  updateSeason();
}

function updateSeason() {
  const month = getMonthNumber(currentWeek);

  const themes = {
    1: { color: "#fce8e7", particle: "🌸" },
    2: { color: "#f7e9ef", particle: "🌷" },
    3: { color: "#f8eddc", particle: "🌼" },
    4: { color: "#f9ead9", particle: "☀️" },
    5: { color: "#f8e6d5", particle: "🌻" },
    6: { color: "#f2e7d9", particle: "🍃" },
    7: { color: "#f3dfc9", particle: "🍂" },
    8: { color: "#e9c7a6", particle: "🍁" },
    9: { color: "#e9d8b8", particle: "🍂" },
    10: { color: "#e6edf2", particle: "❄️" },
    11: { color: "#e2e9f2", particle: "❄️" },
    12: { color: "#e9edf4", particle: "❄️" }
  };

  const theme = themes[month] || themes[1];

  document.body.style.setProperty("--season-color", theme.color);
  effects.innerHTML = "";

  for (let i = 0; i < 16; i++) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.textContent = theme.particle;
    particle.style.left = Math.random() * 100 + "%";
    particle.style.animationDuration = (5 + Math.random() * 8) + "s";
    particle.style.animationDelay = Math.random() * 8 + "s";
    particle.style.fontSize = (12 + Math.random() * 13) + "px";

    effects.appendChild(particle);
  }
}

function changeWeek(amount) {
  if (isTurning) return;

  isTurning = true;

  grid.classList.remove("turn-next", "turn-prev");
  void grid.offsetWidth;

  grid.classList.add(amount > 0 ? "turn-next" : "turn-prev");

  setTimeout(() => {
    currentWeek.setDate(currentWeek.getDate() + amount * 7);
    render();

    grid.classList.remove("turn-next", "turn-prev");
    isTurning = false;
  }, 320);
}

document.getElementById("prev").addEventListener("click", () => {
  changeWeek(-1);
});

document.getElementById("next").addEventListener("click", () => {
  changeWeek(1);
});

let touchStartX = 0;

grid.addEventListener("touchstart", event => {
  touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

grid.addEventListener("touchend", event => {
  const difference = event.changedTouches[0].screenX - touchStartX;

  if (Math.abs(difference) > 80) {
    changeWeek(difference > 0 ? -1 : 1);
  }
}, { passive: true });

// انتخاب فونت تمام یادداشت‌ها


const fontOptions = {
  vazirmatn: '"Vazirmatn", sans-serif',
  lalezar: '"Lalezar", sans-serif',
  aref: '"Aref Ruqaa", serif',
  reem: '"Reem Kufi", sans-serif',
  handwriting: '"Noto Nastaliq Urdu", serif'
};


const fontPicker = document.createElement("div");
fontPicker.className = "font-picker";

const fontLabel = document.createElement("label");
fontLabel.textContent = "فونت نوشته‌ها ✍️";

const fontSelect = document.createElement("select");


const fontNames = [
  ["vazirmatn", "ساده و خوانا"],
  ["lalezar", "فانتزی و بامزه"],
  ["aref", "هنری و کلاسیک"],
  ["reem", "گرد و مدرن"],
  ["handwriting", "دست‌خط هنری 🖋️"]
];


fontNames.forEach(([value, name]) => {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = name;
  fontSelect.appendChild(option);
});

const savedFont = localStorage.getItem("my-note-font") || "vazirmatn";

fontSelect.value = fontOptions[savedFont] ? savedFont : "vazirmatn";

function applyFont(font) {
  document.documentElement.style.setProperty(
    "--note-font",
    fontOptions[font]
  );
}

applyFont(fontSelect.value);

fontSelect.addEventListener("change", () => {
  localStorage.setItem("my-note-font", fontSelect.value);
  applyFont(fontSelect.value);
});

fontPicker.append(fontLabel, fontSelect);

document.querySelector(".top").appendChild(fontPicker);
// ===== آسمان شب و روز =====

const topSection = document.querySelector(".top");

const skyScene = document.createElement("div");
skyScene.className = "sky-scene";

skyScene.innerHTML = `
  <div class="sun">
    <span class="sun-face">⌣</span>
  </div>
  <div class="moon">🌙</div>
  <div class="cloud cloud-one"></div>
  <div class="cloud cloud-two"></div>
  <div class="stars"></div>
`;

const stars = skyScene.querySelector(".stars");

for (let i = 0; i < 45; i++) {
  const star = document.createElement("span");
  star.className = "sky-star";
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  star.style.animationDelay = Math.random() * 4 + "s";
  stars.appendChild(star);
}

topSection.prepend(skyScene);


// ===== گوشه اختصاصی گنجشک و تغییر تم =====

const skyControls = document.createElement("div");
skyControls.className = "sky-controls";

const themePicker = document.createElement("div");
themePicker.className = "theme-picker";

themePicker.innerHTML = `
  <select id="theme-mode" aria-label="انتخاب تم">
    <option value="auto">خودکار 🌗</option>
    <option value="day">روز ☀️</option>
    <option value="night">شب 🌙</option>
  </select>
`;

const themeSelect = themePicker.querySelector("select");

const savedTheme = localStorage.getItem("my-calendar-theme") || "auto";

themeSelect.value = ["auto", "day", "night"].includes(savedTheme)
  ? savedTheme
  : "auto";

function applyTheme() {
  let mode = themeSelect.value;

  if (mode === "auto") {
    const hour = new Date().getHours();
    mode = hour >= 7 && hour < 19 ? "day" : "night";
  }

  document.body.classList.toggle("night-mode", mode === "night");
  document.body.classList.toggle("day-mode", mode === "day");

  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", mode === "night" ? "#10182b" : "#f7eee5");
}

themeSelect.addEventListener("change", () => {
  localStorage.setItem("my-calendar-theme", themeSelect.value);
  applyTheme();
});

applyTheme();

setInterval(() => {
  if (themeSelect.value === "auto") applyTheme();
}, 60000);


// ===== گنجشک کوچولو =====

const birdPerch = document.createElement("div");
birdPerch.className = "bird-perch";

birdPerch.innerHTML = `
  <div class="bird">
    <div class="bird-tail"></div>
    <div class="bird-body"></div>
    <div class="bird-wing"></div>
    <div class="bird-head"></div>
    <div class="bird-eye"></div>
    <div class="bird-beak"></div>
  </div>
`;

skyControls.append(birdPerch, themePicker);
topSection.appendChild(skyControls);
// ===== ستاره‌های چشمک‌زن در سراسر آسمان =====

const nightStars = document.createElement("div");
nightStars.className = "night-stars";
document.body.appendChild(nightStars);

for (let i = 0; i < 75; i++) {
  const star = document.createElement("span");
  star.className = "background-star";

  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";

  star.style.animationDuration = (1.2 + Math.random() * 3) + "s";
  star.style.animationDelay = (Math.random() * 4) + "s";

  const size = 1 + Math.random() * 2.5;
  star.style.width = size + "px";
  star.style.height = size + "px";

  nightStars.appendChild(star);
}
render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.log("SW Error:", error));
  });
}

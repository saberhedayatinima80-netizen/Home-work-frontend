const STORAGE_KEY = "batman-timesheet-v1";

const JALALI_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

function div(a, b) {
  return ~~(a / b);
}

function mod(a, b) {
  return a - ~~(a / b) * b;
}

function jalCal(jy) {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const bl = breaks.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = breaks[0];
  let jump = 0;
  let n = 0;

  if (jy < jp || jy >= breaks[bl - 1]) {
    throw new Error("سال شمسی نامعتبر است");
  }

  for (let i = 1; i < bl; i += 1) {
    const jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  n = jy - jp;

  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function g2d(gy, gm, gd) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy, jm, jd) {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn) {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

function toJalaali(gy, gm, gd) {
  return d2j(g2d(gy, gm, gd));
}

function toGregorian(jy, jm, jd) {
  return d2g(j2d(jy, jm, jd));
}

function isLeapJalaaliYear(jy) {
  return jalCal(jy).leap === 0;
}

function daysInJalaaliMonth(jy, jm) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalaaliYear(jy) ? 30 : 29;
}

function faNum(value, pad) {
  const text = pad ? String(value).padStart(pad, "0") : String(value);
  return text.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit]);
}

const hourlyWageInput = document.getElementById("hourlyWage");
const entryForm = document.getElementById("entryForm");
const yearSelect = document.getElementById("jy");
const monthSelect = document.getElementById("jm");
const daySelect = document.getElementById("jd");
const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");
const formError = document.getElementById("formError");
const rowsEl = document.getElementById("rows");
const cardsEl = document.getElementById("cards");
const totalHoursEl = document.getElementById("totalHours");
const totalPayEl = document.getElementById("totalPay");
const clearAllBtn = document.getElementById("clearAll");

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { hourlyWage: "", entries: [] };
    const parsed = JSON.parse(raw);
    return {
      hourlyWage: parsed.hourlyWage ?? "",
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
    };
  } catch {
    return { hourlyWage: "", entries: [] };
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function toMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function calcHours(checkIn, checkOut) {
  let minutes = toMinutes(checkOut) - toMinutes(checkIn);
  if (minutes < 0) minutes += 24 * 60; // شیفت شب
  return Math.round((minutes / 60) * 100) / 100;
}

function formatHours(hours) {
  const whole = Math.floor(hours);
  const mins = Math.round((hours - whole) * 60);
  if (mins === 0) return `${whole} ساعت`;
  return `${whole} ساعت و ${mins} دقیقه`;
}

function formatMoney(amount) {
  return `${Math.round(amount).toLocaleString("fa-IR")} تومان`;
}

function digitsOnly(value) {
  return String(value)
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/\D/g, "");
}

function formatWage(value) {
  const digits = digitsOnly(value).replace(/^0+(?=\d)/, "");
  if (!digits) return "";
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  return grouped.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit]);
}

function readWage() {
  const digits = digitsOnly(hourlyWageInput.value);
  if (!digits) return 0;
  return Math.round(Number(digits));
}

function placeWageCaret(digitIndex) {
  if (digitIndex <= 0) {
    hourlyWageInput.setSelectionRange(0, 0);
    return;
  }
  let seen = 0;
  const text = hourlyWageInput.value;
  for (let i = 0; i < text.length; i += 1) {
    if (digitsOnly(text[i])) seen += 1;
    if (seen >= digitIndex) {
      hourlyWageInput.setSelectionRange(i + 1, i + 1);
      return;
    }
  }
  hourlyWageInput.setSelectionRange(text.length, text.length);
}

function formatDateFa(isoDate) {
  const [gy, gm, gd] = String(isoDate).split("-").map(Number);
  if (!gy || !gm || !gd) return isoDate;
  const j = toJalaali(gy, gm, gd);
  return `${faNum(j.jy)}/${faNum(j.jm, 2)}/${faNum(j.jd, 2)}`;
}

function todayJalaali() {
  const now = new Date();
  return toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function fillDayOptions(preferredDay) {
  const jy = Number(yearSelect.value);
  const jm = Number(monthSelect.value);
  const count = daysInJalaaliMonth(jy, jm);
  const prev = preferredDay || Number(daySelect.value) || 1;
  daySelect.innerHTML = "";
  for (let day = 1; day <= count; day += 1) {
    const option = document.createElement("option");
    option.value = String(day);
    option.textContent = faNum(day);
    daySelect.appendChild(option);
  }
  daySelect.value = String(Math.min(prev, count));
}

function setShamsiDate(jy, jm, jd) {
  yearSelect.value = String(jy);
  monthSelect.value = String(jm);
  fillDayOptions(jd);
}

function readIsoDate() {
  const jy = Number(yearSelect.value);
  const jm = Number(monthSelect.value);
  const jd = Number(daySelect.value);
  if (!jy || !jm || !jd) return "";
  const g = toGregorian(jy, jm, jd);
  const pad = (n) => String(n).padStart(2, "0");
  return `${g.gy}-${pad(g.gm)}-${pad(g.gd)}`;
}

function initShamsiPicker() {
  const today = todayJalaali();
  for (let year = today.jy - 10; year <= today.jy + 1; year += 1) {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = faNum(year);
    yearSelect.appendChild(option);
  }
  JALALI_MONTHS.forEach((name, index) => {
    const option = document.createElement("option");
    option.value = String(index + 1);
    option.textContent = name;
    monthSelect.appendChild(option);
  });
  setShamsiDate(today.jy, today.jm, today.jd);
  yearSelect.addEventListener("change", () => fillDayOptions());
  monthSelect.addEventListener("change", () => fillDayOptions());
}

let state = loadState();

function showError(message) {
  formError.hidden = !message;
  formError.textContent = message || "";
}

function render() {
  if (document.activeElement !== hourlyWageInput) {
    hourlyWageInput.value = formatWage(state.hourlyWage);
  }

  if (!state.entries.length) {
    rowsEl.innerHTML = `
      <tr class="empty-row">
        <td colspan="6">هنوز رکوردی ثبت نشده است.</td>
      </tr>
    `;
    cardsEl.innerHTML = `<p class="empty-card">هنوز رکوردی ثبت نشده است.</p>`;
  } else {
    const wage = Number(state.hourlyWage) || 0;
    const sorted = [...state.entries].sort((a, b) => b.date.localeCompare(a.date));

    rowsEl.innerHTML = sorted
      .map((entry) => {
        const hours = calcHours(entry.checkIn, entry.checkOut);
        const pay = hours * wage;
        return `
          <tr data-id="${entry.id}">
            <td>${formatDateFa(entry.date)}</td>
            <td>${entry.checkIn}</td>
            <td>${entry.checkOut}</td>
            <td>${formatHours(hours)}</td>
            <td>${formatMoney(pay)}</td>
            <td>
              <button type="button" class="btn danger" data-delete="${entry.id}">حذف</button>
            </td>
          </tr>
        `;
      })
      .join("");

    cardsEl.innerHTML = sorted
      .map((entry) => {
        const hours = calcHours(entry.checkIn, entry.checkOut);
        const pay = hours * wage;
        return `
          <article class="day-card">
            <div class="day-top">
              <strong class="day-date">${formatDateFa(entry.date)}</strong>
              <button type="button" class="btn danger" data-delete="${entry.id}">حذف</button>
            </div>
            <div class="day-times">
              <div class="time-box">
                <span>ورود</span>
                <b>${entry.checkIn}</b>
              </div>
              <div class="time-box">
                <span>خروج</span>
                <b>${entry.checkOut}</b>
              </div>
            </div>
            <div class="day-foot">
              <span class="day-hours">${formatHours(hours)}</span>
              <strong class="day-pay">${formatMoney(pay)}</strong>
            </div>
          </article>
        `;
      })
      .join("");
  }

  const wage = Number(state.hourlyWage) || 0;
  const totalHours = state.entries.reduce(
    (sum, entry) => sum + calcHours(entry.checkIn, entry.checkOut),
    0
  );
  const totalPay = totalHours * wage;

  totalHoursEl.textContent = formatHours(Math.round(totalHours * 100) / 100);
  totalPayEl.textContent = formatMoney(totalPay);
}

entryForm.addEventListener("submit", (e) => {
  e.preventDefault();
  showError("");

  const date = readIsoDate();
  const checkIn = checkInInput.value;
  const checkOut = checkOutInput.value;
  const wage = readWage();

  if (!date || !checkIn || !checkOut) {
    showError("تاریخ، ساعت ورود و ساعت خروج را کامل وارد کن.");
    return;
  }

  if (!wage || wage < 0) {
    showError("اول حقوق هر ساعت را به تومان وارد کن.");
    hourlyWageInput.focus();
    return;
  }

  if (checkIn === checkOut) {
    showError("ساعت ورود و خروج نمی‌تواند یکسان باشد.");
    return;
  }

  state.hourlyWage = String(Math.round(wage));
  state.entries.push({
    id: crypto.randomUUID(),
    date,
    checkIn,
    checkOut,
  });

  saveState(state);
  entryForm.reset();
  setShamsiDate(todayJalaali().jy, todayJalaali().jm, todayJalaali().jd);
  render();
});

hourlyWageInput.addEventListener("input", () => {
  const digitIndex = digitsOnly(hourlyWageInput.value.slice(0, hourlyWageInput.selectionStart ?? 0)).length;
  const digits = digitsOnly(hourlyWageInput.value).replace(/^0+(?=\d)/, "");
  hourlyWageInput.value = formatWage(digits);
  placeWageCaret(digitIndex);
  state.hourlyWage = digits;
  saveState(state);
  render();
});

function deleteEntry(event) {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  state.entries = state.entries.filter((entry) => entry.id !== button.getAttribute("data-delete"));
  saveState(state);
  render();
}

rowsEl.addEventListener("click", deleteEntry);
cardsEl.addEventListener("click", deleteEntry);

clearAllBtn.addEventListener("click", () => {
  if (!state.entries.length) return;
  if (!confirm("همه رکوردها پاک شوند؟")) return;
  state.entries = [];
  saveState(state);
  render();
});

initShamsiPicker();
render();

const WINTER_KEY = "batman-timesheet-winter";
const winterBtn = document.getElementById("winterTheme");

function applyWinter(on) {
  document.body.classList.toggle("theme-winter", on);
  winterBtn.setAttribute("aria-pressed", on ? "true" : "false");
}

applyWinter(localStorage.getItem(WINTER_KEY) !== "0");

winterBtn.addEventListener("click", () => {
  const on = winterBtn.getAttribute("aria-pressed") !== "true";
  localStorage.setItem(WINTER_KEY, on ? "1" : "0");
  applyWinter(on);
});

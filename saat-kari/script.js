const STORAGE_KEY = "batman-timesheet-v1";

const hourlyWageInput = document.getElementById("hourlyWage");
const entryForm = document.getElementById("entryForm");
const workDateInput = document.getElementById("workDate");
const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");
const formError = document.getElementById("formError");
const rowsEl = document.getElementById("rows");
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

function formatDateFa(isoDate) {
  try {
    return new Date(`${isoDate}T00:00:00`).toLocaleDateString("fa-IR");
  } catch {
    return isoDate;
  }
}

let state = loadState();

function showError(message) {
  formError.hidden = !message;
  formError.textContent = message || "";
}

function render() {
  hourlyWageInput.value = state.hourlyWage;

  if (!state.entries.length) {
    rowsEl.innerHTML = `
      <tr class="empty-row">
        <td colspan="6">هنوز رکوردی ثبت نشده است.</td>
      </tr>
    `;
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

  const date = workDateInput.value;
  const checkIn = checkInInput.value;
  const checkOut = checkOutInput.value;
  const wage = Number(hourlyWageInput.value);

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
  workDateInput.value = new Date().toISOString().slice(0, 10);
  render();
});

hourlyWageInput.addEventListener("change", () => {
  const wage = Number(hourlyWageInput.value);
  if (wage >= 0) {
    state.hourlyWage = hourlyWageInput.value === "" ? "" : String(Math.round(wage));
    saveState(state);
    render();
  }
});

rowsEl.addEventListener("click", (e) => {
  const id = e.target.getAttribute("data-delete");
  if (!id) return;
  state.entries = state.entries.filter((entry) => entry.id !== id);
  saveState(state);
  render();
});

clearAllBtn.addEventListener("click", () => {
  if (!state.entries.length) return;
  if (!confirm("همه رکوردها پاک شوند؟")) return;
  state.entries = [];
  saveState(state);
  render();
});

workDateInput.value = new Date().toISOString().slice(0, 10);
render();

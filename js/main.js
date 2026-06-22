/* =========================================
   AlpFamilyHouse — Main JS
   ========================================= */

// ── Зайняті дати (оновлюйте вручну) ──────────────────────────────────────
// Формат: "YYYY-MM-DD" або ["YYYY-MM-DD", "YYYY-MM-DD"] для діапазону
const BOOKED_DATES_C1 = [
  "2025-07-10", "2025-07-11", "2025-07-12",
  "2025-07-20", "2025-07-21",
  "2025-08-05", "2025-08-06", "2025-08-07", "2025-08-08",
];

const BOOKED_DATES_C2 = [
  "2025-07-15", "2025-07-16", "2025-07-17",
  "2025-07-28", "2025-07-29", "2025-07-30",
  "2025-08-10", "2025-08-11",
];
// ─────────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initFlatpickr();
  initBookingForm();
  initCottageButtons();
  initScrollAnimations();
  initFormSummary();
});

// ── Navbar scroll effect ──────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 60);
  }, { passive: true });

  toggle.addEventListener("click", () => {
    links.classList.toggle("open");
    toggle.classList.toggle("active");
  });

  links.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.classList.remove("active");
    });
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    if (!navbar.contains(e.target)) {
      links.classList.remove("open");
      toggle.classList.remove("active");
    }
  });
}

// ── Flatpickr date pickers ────────────────────────────────────────────────
let checkinPicker, checkoutPicker;

function getBookedDates() {
  const cottageEl = document.getElementById("cottage");
  const val = cottageEl ? cottageEl.value : "";
  if (val.includes("1")) return BOOKED_DATES_C1;
  if (val.includes("2")) return BOOKED_DATES_C2;
  return [...BOOKED_DATES_C1, ...BOOKED_DATES_C2];
}

function initFlatpickr() {
  const locale = flatpickr.l10ns.uk || {};

  const commonConfig = {
    locale: locale,
    dateFormat: "d.m.Y",
    minDate: "today",
    disableMobile: false,
  };

  checkinPicker = flatpickr("#checkin", {
    ...commonConfig,
    disable: [...BOOKED_DATES_C1, ...BOOKED_DATES_C2],
    onDayCreate: (dObj, dStr, fp, dayElem) => markBooked(dayElem, fp),
    onChange: ([date]) => {
      if (!date) return;
      const minOut = new Date(date);
      minOut.setDate(minOut.getDate() + 2);
      checkoutPicker.set("minDate", minOut);
      if (checkoutPicker.selectedDates[0] && checkoutPicker.selectedDates[0] <= date) {
        checkoutPicker.clear();
      }
      updateSummary();
    },
  });

  checkoutPicker = flatpickr("#checkout", {
    ...commonConfig,
    disable: [...BOOKED_DATES_C1, ...BOOKED_DATES_C2],
    onDayCreate: (dObj, dStr, fp, dayElem) => markBooked(dayElem, fp),
    onChange: () => updateSummary(),
  });

  // Re-init pickers when cottage changes
  document.getElementById("cottage").addEventListener("change", () => {
    const booked = getBookedDates();
    checkinPicker.set("disable", booked);
    checkoutPicker.set("disable", booked);
    checkinPicker.clear();
    checkoutPicker.clear();
    updateSummary();
  });
}

function markBooked(dayElem, fp) {
  const dateStr = dayElem.dateObj
    ? dayElem.dateObj.toISOString().slice(0, 10)
    : null;
  if (!dateStr) return;
  const booked = getBookedDates();
  if (booked.includes(dateStr)) {
    dayElem.classList.add("booked");
    dayElem.title = "Дата зайнята";
  }
}

// ── Form summary preview ───────────────────────────────────────────────────
function initFormSummary() {
  const fields = ["cottage", "guests", "checkin", "checkout"];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", updateSummary);
  });
  document.querySelectorAll("input[name='chan'], input[name='pet']").forEach(el => {
    el.addEventListener("change", updateSummary);
  });
}

function updateSummary() {
  const summary = document.getElementById("formSummary");
  const content = document.getElementById("summaryContent");
  const cottage = document.getElementById("cottage").value;
  const guests = document.getElementById("guests").value;
  const checkin = document.getElementById("checkin").value;
  const checkout = document.getElementById("checkout").value;

  if (!cottage || !checkin || !checkout) {
    summary.style.display = "none";
    return;
  }

  const chan = document.querySelector("input[name='chan']:checked")?.value || "";
  const pet = document.querySelector("input[name='pet']:checked")?.value || "";

  let totalDays = 0;
  if (checkin && checkout) {
    const [d1, m1, y1] = checkin.split(".");
    const [d2, m2, y2] = checkout.split(".");
    const a = new Date(`${y1}-${m1}-${d1}`);
    const b = new Date(`${y2}-${m2}-${d2}`);
    totalDays = Math.round((b - a) / 86400000);
  }

  const basePrice = cottage.includes("1") ? 4500 : 5000;
  let guestsNum = parseInt(guests) || 2;
  let extraGuests = Math.max(0, guestsNum - 2);
  let pricePerNight = basePrice + extraGuests * 500;
  let petFee = pet.includes("Так") ? 500 : 0;
  let chanFee = chan.includes("Так") ? 2500 : 0;
  let total = totalDays * pricePerNight + petFee + chanFee;
  let prepay = Math.round(total * 0.5);

  content.innerHTML = `
    <div style="font-size:0.88rem; color: var(--text); line-height:1.9;">
      <div>🏡 <strong>${cottage}</strong></div>
      <div>📅 ${checkin} — ${checkout} (${totalDays} д.)</div>
      <div>👥 ${guests ? guests + " ос." : "—"}</div>
      ${chan.includes("Так") ? `<div>♨️ Чан — 2 500 ₴</div>` : ""}
      ${pet.includes("Так") ? `<div>🐾 Песик — 500 ₴</div>` : ""}
      <div style="margin-top:8px; padding-top:8px; border-top:1px solid var(--beige-dark);">
        <strong>Разом: ~${total.toLocaleString("uk-UA")} ₴</strong>
        &nbsp;|&nbsp; Передоплата 50%: <strong>${prepay.toLocaleString("uk-UA")} ₴</strong>
      </div>
    </div>
  `;
  summary.style.display = "block";
}

// ── Booking form submit ───────────────────────────────────────────────────
function initBookingForm() {
  const form = document.getElementById("bookingForm");
  const success = document.getElementById("bookingSuccess");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = "Надсилання…";
    btn.disabled = true;

    const data = new FormData(form);

    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        form.style.display = "none";
        success.style.display = "block";
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        btn.textContent = "Помилка. Спробуйте ще раз";
        btn.disabled = false;
      }
    } catch {
      btn.textContent = "Помилка. Спробуйте ще раз";
      btn.disabled = false;
    }
  });
}

// ── Cottage card → pre-select in form ────────────────────────────────────
function initCottageButtons() {
  document.querySelectorAll("[data-cottage]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const num = btn.getAttribute("data-cottage");
      const select = document.getElementById("cottage");
      if (select) {
        const option = [...select.options].find(o => o.value.includes(`${num} —`));
        if (option) {
          select.value = option.value;
          select.dispatchEvent(new Event("change"));
        }
      }
    });
  });
}

// ── Scroll animations ─────────────────────────────────────────────────────
function initScrollAnimations() {
  const targets = document.querySelectorAll(
    ".cottage-card, .chan-card, .rules-list li, .feature, .about-text, .about-gallery"
  );

  targets.forEach(el => el.classList.add("fade-up"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add("visible"), i * 80);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach(el => observer.observe(el));
}

const CONFIG = {
  prices: { old: 1899, now: 1049 },
  stock: { min: 7, max: 29 },
  visitors: { min: 18, max: 86 },
  countdownSeconds: (2 * 24 * 60 * 60) + (3 * 60 * 60) + (16 * 60)
};

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}
function calcDiscountPct(oldP, nowP) {
  return Math.round((1 - nowP / oldP) * 100);
}
function initPrices() {
  const pct = calcDiscountPct(CONFIG.prices.old, CONFIG.prices.now);
  setText("priceNow", CONFIG.prices.now);
  setText("priceOld", CONFIG.prices.old);
  setText("discountPct", `−${pct}%`);
  setText("discountPctInline", `Знижка −${pct}%`);
}
function initYear() { setText("year", new Date().getFullYear()); }

function initGallery() {
  const main = document.getElementById("galleryMain");
  if (!main) return;
  document.querySelectorAll(".thumb").forEach(btn => {
    btn.addEventListener("click", () => {
      const src = btn.getAttribute("data-src");
      if (!src) return;
      main.src = src;
      document.querySelectorAll(".thumb").forEach(x => x.classList.remove("is-active"));
      btn.classList.add("is-active");
    });
  });
}

function initBurger() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("mobileNav");
  if (!burger || !nav) return;

  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    nav.setAttribute("aria-hidden", String(!open));
  });

  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    nav.setAttribute("aria-hidden", "true");
  }));
}

function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function initLiveCounters() {
  const visitorsEl = document.getElementById("visitorsNow");
  const stockEl = document.getElementById("stockNow");

  let visitors = randInt(CONFIG.visitors.min, CONFIG.visitors.max);
  let stock = randInt(CONFIG.stock.min, CONFIG.stock.max);

  if (visitorsEl) visitorsEl.textContent = visitors;
  if (stockEl) stockEl.textContent = stock;

  setInterval(() => {
    visitors = clamp(visitors + randInt(-4, 6), CONFIG.visitors.min, CONFIG.visitors.max);
    if (visitorsEl) visitorsEl.textContent = visitors;
  }, 2400);

  setInterval(() => {
    const roll = Math.random();
    let delta = 0;
    if (roll < 0.62) delta = -1;
    else if (roll < 0.84) delta = 0;
    else delta = +1;
    stock = clamp(stock + delta, CONFIG.stock.min, CONFIG.stock.max);
    if (stockEl) stockEl.textContent = stock;
  }, 7800);
}

function formatHMS(total) {
  const s = Math.max(0, total);
  const hh = String(Math.floor((s % 86400) / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(Math.floor(s % 60)).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}
function initCountdown() {
  const el = document.getElementById("countdown");
  if (!el) return;

  const key = "kettle_countdown_end";
  const now = Date.now();
  let end = Number(localStorage.getItem(key));

  if (!end || end < now) {
    end = now + CONFIG.countdownSeconds * 1000;
    localStorage.setItem(key, String(end));
  }

  const tick = () => {
    const left = Math.floor((end - Date.now()) / 1000);
    el.textContent = left <= 0 ? "00:00:00" : formatHMS(left);
  };

  tick();
  setInterval(tick, 1000);
}

/* Modal */
function openModal() {
  const modal = document.getElementById("specModal");
  if (!modal) return;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeModal() {
  const modal = document.getElementById("specModal");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
function initModal() {
  const openBtn = document.getElementById("openSpecs");
  const modal = document.getElementById("specModal");
  if (openBtn && modal) {
    openBtn.addEventListener("click", openModal);
    modal.addEventListener("click", (e) => {
      const t = e.target;
      if (t && t.hasAttribute && t.hasAttribute("data-close")) closeModal();
    });
    modal.querySelectorAll("[data-close]").forEach(x => x.addEventListener("click", closeModal));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  }
  const modalToOrder = document.getElementById("modalToOrder");
  if (modalToOrder) modalToOrder.addEventListener("click", () => closeModal());
}

/* ===== Form rules =====
  - phone always starts with +38
  - submit disabled until form valid
  - on submit -> thanks.html
*/
function validateName(name) {
  return (name || "").trim().length >= 3;
}
function normalizePhone(raw) {
  let s = (raw || "").trim();
  // keep digits and plus
  s = s.replace(/[^0-9+]/g, "");

  // ensure prefix +38 always
  if (!s.startsWith("+38")) {
    // remove any leading + or 38 or 0 and rebuild
    s = s.replace(/^\+/, "");
    if (s.startsWith("38")) s = s.slice(2);
    if (s.startsWith("0")) s = s.slice(1);
    s = "+38" + s;
  }
  return s;
}
function validatePhone(phone) {
  const p = normalizePhone(phone);
  // minimal check: +380XXXXXXXXX (12-13 digits total with country)
  const digits = p.replace(/\D/g, "");
  return p.startsWith("+38") && digits.length >= 11 && digits.length <= 13;
}
function setFieldError(form, name, msg) {
  const small = form.querySelector(`[data-error-for="${name}"]`);
  if (small) small.textContent = msg || "";
}
function setSubmitState(btn, enabled) {
  if (!btn) return;
  btn.disabled = !enabled;
  btn.setAttribute("aria-disabled", String(!enabled));
}

function initOrderForm() {
  const form = document.getElementById("orderForm");
  const submitBtn = document.getElementById("submitBtn");
  const phoneEl = document.getElementById("phone");
  const nameEl = document.getElementById("name");
  if (!form || !submitBtn || !phoneEl || !nameEl) return;

  // initial phone value always +38
  if (!phoneEl.value || phoneEl.value.trim() === "") phoneEl.value = "+38";
  phoneEl.setAttribute("placeholder", "+38 (0__) ___-__-__");

  const updateValidity = () => {
    const name = nameEl.value;
    const phone = phoneEl.value;

    const okName = validateName(name);
    const okPhone = validatePhone(phone);

    setFieldError(form, "name", okName ? "" : "Вкажіть ПІБ (мінімум 3 символи).");
    setFieldError(form, "phone", okPhone ? "" : "Вкажіть коректний номер (починається з +38...).");

    setSubmitState(submitBtn, okName && okPhone);
  };

  // keep +38 locked on input
  phoneEl.addEventListener("input", () => {
    const cur = phoneEl.value;
    const normalized = normalizePhone(cur);
    if (normalized !== cur) {
      const pos = phoneEl.selectionStart || normalized.length;
      phoneEl.value = normalized;
      // try to keep cursor near end
      phoneEl.setSelectionRange(pos, pos);
    }
    updateValidity();
  });

  // prevent deleting +38 by backspace at start
  phoneEl.addEventListener("keydown", (e) => {
    const start = phoneEl.selectionStart || 0;
    const end = phoneEl.selectionEnd || 0;
    const val = phoneEl.value || "";
    if ((e.key === "Backspace" || e.key === "Delete") && start <= 3 && end <= 3 && val.startsWith("+38")) {
      e.preventDefault();
      phoneEl.value = "+38";
      phoneEl.setSelectionRange(3, 3);
      updateValidity();
    }
  });

  nameEl.addEventListener("input", updateValidity);
  nameEl.addEventListener("blur", updateValidity);
  phoneEl.addEventListener("blur", updateValidity);

  updateValidity();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    updateValidity();
    if (submitBtn.disabled) return;

    const payload = {
      name: nameEl.value.trim(),
      phone: normalizePhone(phoneEl.value),
      createdAt: new Date().toISOString(),
      priceNow: CONFIG.prices.now,
      priceOld: CONFIG.prices.old
    };

    localStorage.setItem("kettle_last_order", JSON.stringify(payload));

    // Send to Telegram bot
    const now = new Date();
    const date = now.toLocaleDateString("uk-UA");
    const time = now.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
    const siteUrl = window.location.href;
    const text = `Нове замовлення!\n\nПІБ: ${payload.name}\nТелефон: ${payload.phone}\nДата: ${date}\nЧас: ${time}\nСайт: ${siteUrl}`;

    const TG_BOT_TOKEN = "8238136423:AAGhlFwZbDMqzOr5RmZBNxe6PGWNvcFv0lU";
    const TG_CHAT_ID = "-5234504493";

    fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TG_CHAT_ID, text: text, parse_mode: "HTML" })
    }).finally(() => {
      window.location.href = "thanks.html";
    });
  });
}

/* Thanks page */
function initThanksPage() {
  const sumName = document.getElementById("sumName");
  const sumPhone = document.getElementById("sumPhone");
  if (!sumName || !sumPhone) return;

  const raw = localStorage.getItem("kettle_last_order");
  if (raw) {
    try {
      const data = JSON.parse(raw);
      sumName.textContent = data.name || "—";
      sumPhone.textContent = data.phone || "—";
    } catch {}
  }

  const backBtn = document.getElementById("goBack");
  if (backBtn) backBtn.addEventListener("click", () => window.history.back());
}

/* Reveal on scroll (animations) */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("is-visible");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(el => io.observe(el));
}

/* Simple tilt for gallery on desktop */
function initTilt() {
  const tiltEl = document.querySelector(".tilt");
  if (!tiltEl) return;

  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  if (isTouch) return;

  tiltEl.addEventListener("mousemove", (e) => {
    const r = tiltEl.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (py - 0.5) * -6;
    const ry = (px - 0.5) * 6;
    tiltEl.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });

  tiltEl.addEventListener("mouseleave", () => {
    tiltEl.style.transform = "none";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initPrices();
  initGallery();
  initBurger();
  initLiveCounters();
  initCountdown();
  initModal();
  initOrderForm();
  initThanksPage();
  initReveal();
  initTilt();
});
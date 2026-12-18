// =============================================================
// Portfolio — interaksi & animasi ringan tanpa library
// =============================================================
window.__revealReady = true; // tanda untuk pengaman di <head>

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// ----- Tahun di footer -----
document.getElementById("year").textContent = new Date().getFullYear();

// ----- Satu handler scroll (di-throttle dengan rAF) -----
// Mengurus: latar navbar, progress bar, dan garis timeline.
const nav = document.querySelector(".nav");
const progress = document.querySelector(".progress");
const timelineWrap = document.querySelector(".timeline-wrap");
const timelineItems = timelineWrap ? [...timelineWrap.querySelectorAll("li")] : [];

let ticking = false;
function update() {
  ticking = false;
  const y = window.scrollY;
  const vh = window.innerHeight;

  nav.classList.toggle("is-scrolled", y > 8);

  const max = root.scrollHeight - vh;
  progress.style.setProperty("--p", max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);

  if (timelineWrap) {
    const line = vh * 0.6; // titik baca di 60% tinggi layar
    const rect = timelineWrap.getBoundingClientRect();
    const p = Math.min(Math.max((line - rect.top) / rect.height, 0), 1);
    timelineWrap.style.setProperty("--tp", p.toFixed(4));
    timelineItems.forEach((li) => {
      li.classList.toggle("is-active", li.getBoundingClientRect().top + 36 <= line);
    });
  }
}
function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });
update();

// ----- Menu mobile -----
const toggle = document.querySelector(".nav__toggle");
const menu = document.getElementById("nav-menu");
[...menu.children].forEach((el, i) => el.style.setProperty("--i", i));

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
}
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    toggle.focus();
  }
});
window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => e.matches && setMenu(false));

// ----- Penanda section aktif di navbar -----
// Semua section diamati: section tanpa menu (hero, journey, kontak) mengosongkan penanda.
const navLinks = [...document.querySelectorAll(".nav__link")];
const sections = [...document.querySelectorAll("main > section")];

if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const active = !!entry.target.id && link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", active);
          active ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));
}

// ----- Scroll reveal (sekali saja) dengan stagger -----
document.querySelectorAll(".reveal[data-stagger]").forEach((group) => {
  [...group.children].forEach((child, i) => child.style.setProperty("--i", Math.min(i, 6)));
});

const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion.matches) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }),
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}

// ----- Salin email -----
document.querySelectorAll(".copy").forEach((btn) => {
  const status = btn.parentElement.querySelector(".copy__status");
  let timer;
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Cadangan untuk browser tanpa Clipboard API
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      ta.remove();
    }
    status.textContent = ok ? "Email copied" : "Gagal menyalin";
    status.classList.add("is-shown");
    clearTimeout(timer);
    timer = setTimeout(() => status.classList.remove("is-shown"), 2000);
  });
});

// ----- Form kontak (membuka aplikasi email) -----
const EMAIL_TUJUAN = "davidalmadani07@gmail.com";
document.getElementById("contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const subject = encodeURIComponent(`Pesan dari ${data.get("name")}`);
  const body = encodeURIComponent(`${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`);
  window.location.href = `mailto:${EMAIL_TUJUAN}?subject=${subject}&body=${body}`;
});

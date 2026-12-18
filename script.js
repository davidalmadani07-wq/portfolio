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
// Parallax gambar proyek: hanya desktop dengan pointer halus, tanpa reduced motion
const projectMedia = [...document.querySelectorAll(".project__media")];
const parallaxMQ = window.matchMedia("(min-width: 861px) and (hover: hover) and (pointer: fine)");
const PARALLAX = 16; // px, geser maksimal ke atas/bawah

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

  const parallaxOn = parallaxMQ.matches && !reduceMotion.matches;
  projectMedia.forEach((m) => {
    if (!parallaxOn) return m.style.removeProperty("--py");
    // Ukur dari kartu proyek (tidak ikut bergeser), bukan dari gambarnya sendiri
    const r = m.parentElement.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const p = Math.min(Math.max((r.top + r.height / 2 - vh / 2) / vh, -1), 1);
    m.style.setProperty("--py", `${(p * PARALLAX).toFixed(2)}px`);
  });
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

// ----- ID card bergantung: drag + fisika pegas + tali SVG -----
// Motion for React tidak dipakai karena situs ini bukan React; perilakunya
// (drag, batas elastis, kembali dengan pegas, rotasi mengikuti gerak) ditulis langsung.
(() => {
  const stage = document.querySelector(".idstage");
  if (!stage) return;
  const card = stage.querySelector(".idcard");
  const paths = [...stage.querySelectorAll(".lanyard path")];
  const hint = stage.querySelector(".idstage__hint");
  const DEG = 180 / Math.PI;
  const STRAP_ABOVE = 100; // tali berlanjut ke atas area dan memudar

  let W = 0, pinX = 0, pinY = 0, anchorY = 0, L = 0, cardW = 0;
  let x = 0, y = 0, r = 0, s = 1, vx = 0, vy = 0, vr = 0, vs = 0;
  let minX = -120, maxX = 120;
  let dragging = false, startPX = 0, startPY = 0, startX = 0, startY = 0, lastX = 0, lastY = 0;
  let raf = 0, lastT = 0;

  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  // Batas elastis: lewat batas, gerakan diperlambat (seperti dragElastic)
  const rubber = (v, min, max) => (v < min ? min + (v - min) * 0.22 : v > max ? max + (v - max) * 0.22 : v);

  function measure() {
    W = stage.clientWidth;
    cardW = card.offsetWidth;
    const clip = parseFloat(getComputedStyle(stage).getPropertyValue("--clip")) || 40;
    pinX = W / 2;
    pinY = card.offsetTop - clip;
    anchorY = -STRAP_ABOVE;
    L = pinY - anchorY;
    render();
  }

  function strapPath() {
    const ax = pinX, ay = anchorY, px = pinX + x, py = pinY + y;
    const dx = px - ax, dy = py - ay, d = Math.hypot(dx, dy) || 1;
    // Tali tidak memanjang: kalau kartu didorong mendekat, tali melengkung
    const sag = Math.sqrt(Math.max(0, L * L - d * d)) * 0.45;
    const side = x >= 0 ? -1 : 1;
    const cx = (ax + px) / 2 + (-dy / d) * sag * side;
    const cy = (ay + py) / 2 + (dx / d) * sag * side;
    return `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
  }

  function render() {
    card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
    // Bayangan: cahaya dari atas. Makin diangkat (scale) atau ditarik ke atas, bayangan makin jauh & lebar.
    // Offset dihitung di arah dunia lalu diputar balik, jadi bayangan tetap jatuh ke bawah saat kartu miring.
    const lift = Math.max(0, (s - 1) * 260) + Math.max(0, -y) * 0.06;
    const wx = clamp(x * 0.035, -10, 10), wy = 12 + lift;
    const rad = r / DEG, cos = Math.cos(rad), sin = Math.sin(rad);
    card.style.setProperty("--sx", `${(wx * cos + wy * sin).toFixed(2)}px`);
    card.style.setProperty("--sy", `${(-wx * sin + wy * cos).toFixed(2)}px`);
    card.style.setProperty("--sb", `${(28 + lift * 1.6).toFixed(1)}px`);
    const d = strapPath();
    paths.forEach((p) => p.setAttribute("d", d));
  }

  function step(t) {
    const dt = Math.min((t - (lastT || t)) / 1000, 1 / 30) || 1 / 60;
    lastT = t;

    if (dragging) {
      // Kecepatan dari perpindahan pointer, dihaluskan
      vx = vx * 0.6 + ((x - lastX) / dt) * 0.4;
      vy = vy * 0.6 + ((y - lastY) / dt) * 0.4;
      lastX = x; lastY = y;
    } else {
      // Pegas kembali ke posisi awal (sedikit berayun, lalu diam)
      vx += (-170 * x - 13 * vx) * dt;
      vy += (-170 * y - 15 * vy) * dt;
      x += vx * dt; y += vy * dt;
    }

    // Rotasi: kartu searah tali + sedikit tertinggal saat bergerak, maks ±18°
    const target = clamp(-Math.atan2(x, L + y) * DEG * 0.7 + clamp(vx * 0.012, -8, 8), -18, 18);
    vr += (260 * (target - r) - 22 * vr) * dt;
    r += vr * dt;

    const st = dragging ? 1.03 : 1;
    vs += (300 * (st - s) - 28 * vs) * dt;
    s += vs * dt;

    render();

    const settled = !dragging && Math.abs(x) < 0.05 && Math.abs(y) < 0.05 && Math.abs(vx) < 0.5 &&
      Math.abs(vy) < 0.5 && Math.abs(r) < 0.02 && Math.abs(vr) < 0.05 && Math.abs(s - 1) < 0.0005;
    if (settled) {
      x = y = r = vx = vy = vr = vs = 0; s = 1; render();
      raf = 0; lastT = 0;
      return;
    }
    raf = requestAnimationFrame(step);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
  const hideHint = () => hint && hint.classList.add("is-hidden");

  card.addEventListener("pointerdown", (e) => {
    if (reduceMotion.matches || (e.pointerType === "mouse" && e.button !== 0)) return;
    dragging = true;
    card.setPointerCapture(e.pointerId);
    card.classList.add("is-dragging");
    // Batas horizontal: kartu tetap di dalam layar (sisi kiri boleh sampai tepi hero)
    const rest = stage.getBoundingClientRect().left + W / 2 - cardW / 2;
    const hero = stage.parentElement.getBoundingClientRect();
    minX = Math.min(-30, hero.left + 8 - rest);
    maxX = Math.max(30, document.documentElement.clientWidth - 12 - cardW - rest);
    startPX = e.clientX; startPY = e.clientY; startX = x; startY = y; lastX = x; lastY = y;
    hideHint();
    wake();
  });
  card.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    x = rubber(startX + e.clientX - startPX, minX, maxX);
    y = rubber(startY + e.clientY - startPY, -70, 120);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    card.classList.remove("is-dragging");
    vx = clamp(vx, -1400, 1400); vy = clamp(vy, -1400, 1400);
    wake();
  };
  card.addEventListener("pointerup", release);
  card.addEventListener("pointercancel", release);
  card.addEventListener("lostpointercapture", release);

  // Keyboard: tombol panah memberi dorongan kecil
  card.addEventListener("keydown", (e) => {
    const push = { ArrowLeft: [-520, 0], ArrowRight: [520, 0], ArrowUp: [0, -420], ArrowDown: [0, 420] }[e.key];
    if (!push || reduceMotion.matches) return;
    e.preventDefault();
    vx += push[0]; vy += push[1];
    hideHint();
    wake();
  });

  new ResizeObserver(measure).observe(stage);
  measure();
})();

// ----- Text reveal: kata demi kata muncul dari balik masker -----
// Teks tetap utuh untuk pembaca layar; spasi asli tidak diubah.
(() => {
  if (reduceMotion.matches) return;
  const ids = ["about-title", "work-title", "journey-title", "edu-title", "contact-title"];
  ids.forEach((id) => {
    const h = document.getElementById(id);
    if (!h || h.children.length) return;
    const words = h.textContent.trim().split(/\s+/);
    h.textContent = "";
    words.forEach((word, i) => {
      const outer = document.createElement("span");
      outer.className = "tr__w";
      const inner = document.createElement("span");
      inner.className = "tr__i";
      inner.style.setProperty("--w", i);
      inner.textContent = word;
      outer.appendChild(inner);
      h.appendChild(outer);
      if (i < words.length - 1) h.appendChild(document.createTextNode(" "));
    });
    h.classList.add("tr");
  });
})();

// ----- Magnetic CTA: hanya mouse/trackpad, geser maksimal beberapa piksel -----
(() => {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const MAX_X = 6, MAX_Y = 4;
  document.querySelectorAll(".hero__cta .btn, .nav__menu > .btn, .form .btn").forEach((btn) => {
    btn.classList.add("magnet");
    btn.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !fine.matches || reduceMotion.matches) return;
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      btn.classList.add("is-pulling");
      btn.style.setProperty("--mx", `${(Math.max(-1, Math.min(1, dx)) * MAX_X).toFixed(2)}px`);
      btn.style.setProperty("--my", `${(Math.max(-1, Math.min(1, dy)) * MAX_Y).toFixed(2)}px`);
    });
    btn.addEventListener("pointerleave", () => {
      btn.classList.remove("is-pulling");
      btn.style.removeProperty("--mx");
      btn.style.removeProperty("--my");
    });
  });
})();

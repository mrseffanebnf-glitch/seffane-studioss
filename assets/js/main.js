/* SEFFANE STUDIOSS — interactions */
(() => {
  "use strict";
  const tr = s => (window.I18N && window.I18N[s]) || s;

  /* ---- réglages : numéro WhatsApp (format international, sans + ni espaces) ---- */
  const WHATSAPP = "212633983456";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;

  /* ---- liens WhatsApp ---- */
  $$(".wa-link").forEach(a => {
    const msg = a.dataset.msg || tr("السلام");
    a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });

  $("#year").textContent = new Date().getFullYear();

  /* ---- étoiles / particules ---- */
  const cv = $("#stars");
  const ctx = cv.getContext("2d");
  let W, H, DPR, stars = [];
  function sizeCanvas() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(160, (W * H) / 9000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.4 + .2,
      v: Math.random() * .25 + .05,
      t: Math.random() * Math.PI * 2,
      c: Math.random() < .18 ? "245,199,107" : (Math.random() < .5 ? "56,225,255" : "220,232,255")
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const sy = scrollY * .04;
    for (const s of stars) {
      s.t += .015;
      s.y -= s.v * .3;
      if (s.y < -5) { s.y = H + 5; s.x = Math.random() * W; }
      const a = .35 + Math.sin(s.t) * .3;
      const y = ((s.y - sy * s.v * 4) % H + H) % H;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.c},${a})`;
      ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduce) requestAnimationFrame(draw);
  }
  sizeCanvas(); draw();
  addEventListener("resize", sizeCanvas, { passive: true });

  /* ---- nav ---- */
  const nav = $("#nav"), waFloat = $(".wa-float");
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 30);
    waFloat.classList.toggle("is-visible", y > innerHeight * .7);
  };
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  const burger = $("#burger"), links = $("#navLinks");
  // en-tête : si les liens ne tiennent pas sur une ligne (langue longue, écran moyen), on passe au menu burger
  const navBar = $("#nav");
  const ajuster = () => {
    navBar.classList.remove("compact");
    if (innerWidth <= 960) return;
    const n = navBar.getBoundingClientRect();
    if ([...navBar.children].some(c => { const r = c.getBoundingClientRect(); return r.width && (r.left < n.left - 1 || r.right > n.right + 1); })) navBar.classList.add("compact");
  };
  ajuster(); addEventListener("resize", ajuster); if (document.fonts) document.fonts.ready.then(ajuster);
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", open);
    links.classList.toggle("is-open", open);
  });
  $$("a", links).forEach(a => a.addEventListener("click", () => {
    burger.setAttribute("aria-expanded", "false");
    links.classList.remove("is-open");
  }));

  // lien actif
  const secs = $$("main section[id]");
  const navIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        $$("a", links).forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(s => navIO.observe(s));

  /* ---- apparition au scroll ---- */
  const revIO = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); revIO.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach(el => { if (!el.closest(".hero")) revIO.observe(el); });

  /* ---- vidéo du hero : son ---- */
  const hv = $("#heroVideo"), sb = $("#soundBtn");
  sb.addEventListener("click", () => {
    hv.muted = !hv.muted;
    if (!hv.muted) { hv.currentTime = 0; hv.play(); }
    sb.classList.toggle("is-on", !hv.muted);
    sb.setAttribute("aria-label", hv.muted ? tr("شغل الصوت") : tr("سكت الصوت"));
    $("use", sb).setAttribute("href", hv.muted ? "#i-mute" : "#i-sound");
  });
  // pause du hero quand il n'est plus visible
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) hv.play().catch(() => {}); else hv.pause();
  }, { threshold: .15 }).observe(hv);

  /* ---- téléphone 3D qui suit la souris ---- */
  const stage = $("#phoneStage"), phone = $("#phone");
  if (finePointer && !reduce) {
    const hero = $(".hero");
    hero.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      phone.style.setProperty("--ry", (-14 + dx * 22).toFixed(2) + "deg");
      phone.style.setProperty("--rx", (6 - dy * 14).toFixed(2) + "deg");
    });
    hero.addEventListener("pointerleave", () => {
      phone.style.removeProperty("--ry");
      phone.style.removeProperty("--rx");
    });
  }

  /* ---- lumière qui suit la souris sur les cartes ---- */
  $$(".card").forEach(c => c.addEventListener("pointermove", e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
    c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }));

  /* ---- vidéos : chargement et lecture seulement quand visibles ---- */
  const vids = $$("video[data-src]");
  const vIO = new IntersectionObserver(es => {
    es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.preload = "auto"; }
        if (!reduce) v.play().catch(() => {});
      } else if (v.src) {
        v.pause();
      }
    });
  }, { threshold: .25, rootMargin: "120px 0px" });
  vids.forEach(v => vIO.observe(v));

  /* ---- filtres du portfolio ---- */
  const items = $$(".work-item");
  $$(".filter").forEach(btn => btn.addEventListener("click", () => {
    $$(".filter").forEach(b => { b.classList.toggle("is-on", b === btn); b.setAttribute("aria-selected", b === btn); });
    const f = btn.dataset.filter;
    items.forEach(it => it.classList.toggle("is-hidden", f !== "all" && it.dataset.cat !== f));
  }));

  /* ---- lightbox avec son ---- */
  const lb = $("#lightbox"), lbv = $("#lbVideo");
  let lastFocus = null;
  function openLB(name) {
    lastFocus = document.activeElement;
    hv.pause();
    lbv.src = `assets/video/${name}.mp4`;
    lbv.poster = `assets/img/${name}.jpg`;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lbv.muted = false;
    lbv.play().catch(() => {});
    $("#lbClose").focus();
  }
  function closeLB() {
    lbv.pause();
    lbv.removeAttribute("src"); lbv.load();
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  $$("[data-video]").forEach(b => b.addEventListener("click", () => openLB(b.dataset.video)));
  $("#lbClose").addEventListener("click", closeLB);
  lb.addEventListener("click", e => { if (e.target === lb) closeLB(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) closeLB(); });
})();

/* ---- compte à rebours promo (fin : 1er janvier 2027, heure du Maroc) ---- */
(() => {
  const tr = s => (window.I18N && window.I18N[s]) || s;
  const END = new Date("2027-01-01T00:00:00+01:00").getTime();
  const cd = document.getElementById("countdown"); if (!cd) return;
  const pad = n => String(n).padStart(2, "0");
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = pad(v); };
  function tick() {
    let t = Math.max(0, END - Date.now());
    if (t === 0) {
      // promo finie : les prix d'après deviennent les prix affichés
      cd.classList.add("over"); document.body.classList.add("promo-over");
      document.querySelectorAll(".plan").forEach(pl => {
        const after = pl.querySelector(".p-after s"), now = pl.querySelector(".p-now b");
        if (after && now) now.textContent = after.textContent;
        const ex = pl.querySelector(".p-extra"); const exs = ex && ex.querySelector("s");
        if (ex && exs) ex.innerHTML = '+ <b dir="ltr">' + exs.textContent + '</b> ' + tr('درهم ديال التسجيل');
      });
      const lead = document.getElementById("promoLead"); if (lead) lead.textContent = tr("الأثمنة ديال الفورماسيون. سولنا فالواتساب على المجموعة الجاية.");
      return;
    }
    t = Math.floor(t / 1000);
    set("cdD", Math.floor(t / 86400)); set("cdH", Math.floor(t % 86400 / 3600)); set("cdM", Math.floor(t % 3600 / 60)); set("cdS", t % 60);
    setTimeout(tick, 1000);
  }
  tick();
})();

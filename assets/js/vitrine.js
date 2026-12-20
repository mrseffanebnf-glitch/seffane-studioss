/* ==========================================================
   VITRINE HOLO-CINEMA 360° — anneau 3D, une seule vidéo active (avec son)
   Données : window.VITRINE (assets/js/vitrine-data.js)
   ========================================================== */
(() => {
  const tr = s => (window.I18N && window.I18N[s]) || s;
  const DATA = window.VITRINE || [];
  const stage = document.getElementById("vtStage");
  if (!stage || !DATA.length) return;
  const ring = document.getElementById("vtRing");
  const ambi = document.getElementById("vtAmbi"), actx = ambi.getContext("2d");
  const $ = id => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';

  /* ---------- filtres ---------- */
  const CATS = ["الكل", ...new Set(DATA.map(d => d.cat))];
  const fbox = $("vtFilters");
  CATS.forEach((c, k) => {
    const n = c === "الكل" ? DATA.length : DATA.filter(d => d.cat === c).length;
    const b = document.createElement("button");
    b.className = "vt-chip" + (k ? "" : " is-on"); b.type = "button";
    b.innerHTML = `${tr(c)}<b dir="ltr">${n}</b>`;
    b.addEventListener("click", () => { fbox.querySelectorAll(".vt-chip").forEach(x => x.classList.toggle("is-on", x === b)); build(c); });
    fbox.appendChild(b);
  });

  /* ---------- vidéo partagée (une seule joue, dans l'écran de devant) ---------- */
  const vid = document.createElement("video");
  vid.playsInline = true; vid.muted = true; vid.preload = "auto"; vid.setAttribute("playsinline", "");
  let soundOn = false, inView = false, list = [], panels = [], n = 0, step = 0, R = 0;
  let rot = 0, target = 0, front = -1, settleT = null, autoT = null;

  function W() { return parseFloat(getComputedStyle(stage).getPropertyValue("--W")) || 250; }

  function build(cat) {
    list = cat === "الكل" ? DATA.slice() : DATA.filter(d => d.cat === cat);
    n = list.length; step = 360 / n;
    const w = W();
    R = Math.max((w / 2) / Math.tan(Math.PI / Math.max(n, 3)) * (w < 200 ? 1.06 : 1.16), w * 0.95);
    ring.innerHTML = ""; panels = [];
    list.forEach((d, i) => {
      const p = document.createElement("div");
      p.className = "vt-panel" + (d.type === "image" ? " is-img" : "");
      p.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`;
      p.innerHTML = `<img src="${d.type === "image" ? d.src : d.poster}" alt="" decoding="async">
        <i class="vt-scan"></i><span class="vt-tag">${tr(d.cat)}</span><span class="vt-num">${String(i + 1).padStart(2, "0")}</span>
        <span class="vt-cap">${tr(d.titre)}</span><span class="vt-play">${ICON_PLAY}</span><i class="vt-shade" style="position:absolute;inset:0;background:#040915;pointer-events:none;z-index:4;opacity:0"></i>`;
      p.addEventListener("click", () => { if (moved) return; i === front ? openTheater(i) : goTo(i); });
      ring.appendChild(p); panels.push(p);
    });
    rot = target = 0; front = -1;
    paint(); markFront(0); settle(true);
  }

  const norm = a => ((a % 360) + 540) % 360 - 180;
  function paint() {
    ring.style.transform = `translateZ(${-R}px) rotateY(${rot}deg)`;
    for (let i = 0; i < n; i++) {
      const rel = norm(i * step + rot), c = Math.cos(rel * Math.PI / 180);
      panels[i].lastElementChild.style.opacity = (Math.min(1, (1 - c) * 0.9)).toFixed(3);
    }
    const deg = Math.round(((-rot % 360) + 360) % 360);
    $("vtDeg").firstChild.nodeValue = String(deg).padStart(3, "0") + "°";
    $("vtCompass").style.backgroundPosition = `${rot * 4}px 0, ${rot * 4}px 4px`;
  }

  /* ---------- animation (ressort vers la cible) ---------- */
  let raf = 0, lastF = 0, wd = 0;
  function loop(t) {
    clearTimeout(wd); cancelAnimationFrame(raf);
    const dt = lastF ? Math.min(t - lastF, 1000) : 16.7; lastF = t;
    const d = target - rot;
    rot += reduce ? d : d * (1 - Math.pow(0.88, dt / 16.7));
    if (Math.abs(d) < 0.02) rot = target;
    paint();
    const idx = ((Math.round(-rot / step) % n) + n) % n;
    if (idx !== front) markFront(idx);
    if (rot !== target || dragging) schedule(); else { raf = 0; lastF = 0; settle(); }
  }
  // rAF + filet de sécurité (onglet en arrière-plan, rAF ralenti)
  function schedule() { raf = requestAnimationFrame(loop); clearTimeout(wd); wd = setTimeout(() => loop(performance.now()), 120); }
  const kick = () => { if (!raf) schedule(); };

  function markFront(idx) {
    panels.forEach((p, i) => p.classList.toggle("is-front", i === idx));
    front = idx;
    const d = list[idx];
    $("vtTitle").textContent = tr(d.titre);
    $("vtCat").textContent = tr(d.cat);
    $("vtCount").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    $("vtDur").textContent = d.duree ? fmt(d.duree) : tr("صورة");
    if (vid.parentNode) { vid.pause(); vid.remove(); }
    $("vtProgI").style.width = "0";
    clearTimeout(settleT);
  }
  function settle(now) {
    clearTimeout(settleT);
    settleT = setTimeout(() => { if (!dragging && front >= 0) startFront(); }, now ? 50 : 220);
  }
  function startFront() {
    clearTimeout(autoT);
    const d = list[front], p = panels[front];
    if (d.type === "video") {
      if (vid.dataset.src !== d.src) { vid.src = d.src; vid.dataset.src = d.src; vid.poster = d.poster; }
      p.insertBefore(vid, p.children[1]);
      vid.muted = !soundOn;
      if (inView) vid.play().catch(() => {});
      // sans le son : on montre 12 s de chaque vidéo puis on passe à la suivante
      if (!soundOn) autoT = setTimeout(() => { if (!soundOn && inView && !dragging && !theaterOpen) next(); }, Math.min((d.duree || 12) * 1000, 12000));
    } else {
      autoT = setTimeout(() => { if (inView && !dragging && !theaterOpen) next(); }, 5000);
    }
    setPlayIcon();
  }
  vid.addEventListener("ended", () => { if (!theaterOpen) next(); });
  vid.addEventListener("timeupdate", () => { if (vid.duration) $("vtProgI").style.width = (vid.currentTime / vid.duration * 100) + "%"; });
  vid.addEventListener("play", setPlayIcon); vid.addEventListener("pause", setPlayIcon);

  function goTo(i) {
    let delta = norm(-(i * step) - target);
    target += delta; kick();
  }
  const next = () => { target = Math.round(target / step) * step - step; kick(); };
  const prev = () => { target = Math.round(target / step) * step + step; kick(); };

  /* ---------- glisser / swipe ---------- */
  let dragging = false, moved = false, sx = 0, sy = 0, srot = 0, lastX = 0, lastT = 0, vel = 0, axis = 0;
  stage.addEventListener("pointerdown", e => {
    if (e.target.closest(".vt-arrow")) return;
    dragging = true; moved = false; axis = 0; sx = lastX = e.clientX; sy = e.clientY; srot = target; lastT = performance.now(); vel = 0;
    clearTimeout(autoT);
  });
  window.addEventListener("pointermove", e => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!axis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) axis = Math.abs(dx) > Math.abs(dy) ? 1 : 2;
    if (axis !== 1) return;
    moved = true; stage.classList.add("is-drag");
    const k = 160 / Math.max(stage.clientWidth, 320);
    target = srot + dx * k;
    const now = performance.now(); vel = (e.clientX - lastX) / Math.max(1, now - lastT) * k; lastX = e.clientX; lastT = now;
    kick();
  });
  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false; stage.classList.remove("is-drag");
    if (moved) { target = Math.round((target + vel * 220) / step) * step; kick(); }
    setTimeout(() => moved = false, 30);
    if (!raf) settle();
  });
  stage.addEventListener("wheel", e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 8) { e.preventDefault(); e.deltaX > 0 ? next() : prev(); } }, { passive: false });
  stage.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { e.preventDefault(); next(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); prev(); }
    else if (e.key === "Enter") openTheater(front);
  });
  $("vtNext").addEventListener("click", next); $("vtPrev").addEventListener("click", prev);
  $("vtNext2").addEventListener("click", next); $("vtPrev2").addEventListener("click", prev);

  /* ---------- son, lecture, barre ---------- */
  const sbtn = $("vtSound");
  function setSound(on) {
    soundOn = on; vid.muted = !on;
    sbtn.classList.toggle("is-on", on);
    sbtn.querySelector("span").textContent = on ? tr("الصوت خدام") : tr("شغّل الصوت");
    sbtn.setAttribute("aria-pressed", on);
    if (on) { clearTimeout(autoT); if (front >= 0 && list[front].type === "video") { if (!vid.parentNode) startFront(); vid.play().catch(() => {}); } }
    else startFront();
  }
  sbtn.addEventListener("click", () => setSound(!soundOn));
  const pbtn = $("vtPlay");
  function setPlayIcon() { pbtn.innerHTML = vid.paused ? ICON_PLAY : ICON_PAUSE; }
  pbtn.addEventListener("click", () => { if (!vid.parentNode) return; vid.paused ? vid.play().catch(() => {}) : (vid.pause(), clearTimeout(autoT)); });
  $("vtProg").addEventListener("click", e => {
    if (!vid.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    let x = (e.clientX - r.left) / r.width; if (getComputedStyle(e.currentTarget).direction === "rtl") x = 1 - x;
    vid.currentTime = Math.max(0, Math.min(1, x)) * vid.duration;
  });
  $("vtFull").addEventListener("click", () => openTheater(front));
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

  /* ---------- lumière ambiante (couleurs de la vidéo derrière l'anneau) ---------- */
  ambi.width = 48; ambi.height = 27;
  function ambiLoop() {
    if (inView) {
      try {
        if (vid.parentNode && vid.readyState >= 2) actx.drawImage(vid, 0, 0, 48, 27);
        else if (front >= 0) { const im = panels[front] && panels[front].querySelector("img"); if (im && im.complete && im.naturalWidth) actx.drawImage(im, 0, 0, 48, 27); }
      } catch (e) {}
    }
    setTimeout(() => requestAnimationFrame(ambiLoop), 80);
  }
  ambiLoop();

  /* ---------- visible ou pas (pas de son quand on est ailleurs) ---------- */
  new IntersectionObserver(es => es.forEach(e => {
    inView = e.isIntersecting;
    if (inView) { if (vid.parentNode && !theaterOpen) vid.play().catch(() => {}); else if (front >= 0 && !vid.parentNode) startFront(); }
    else { vid.pause(); clearTimeout(autoT); }
  }), { threshold: 0.35 }).observe(stage);

  /* ---------- salle de cinéma plein écran ---------- */
  const th = $("vtTheater"), thFrame = $("vtThFrame"), thCv = $("vtThCanvas"), tctx = thCv.getContext("2d");
  const thVid = document.createElement("video"); thVid.controls = true; thVid.playsInline = true; thVid.setAttribute("playsinline", "");
  const thImg = document.createElement("img"); thImg.alt = "";
  let theaterOpen = false, thIdx = 0;
  thCv.width = 64; thCv.height = 36;
  function showTh(i) {
    thIdx = (i + n) % n; const d = list[thIdx];
    $("vtThTitle").innerHTML = `<small dir="ltr">${String(thIdx + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")} · ${tr(d.cat)}</small>${tr(d.titre)}`;
    thFrame.innerHTML = ""; thFrame.classList.toggle("is-img", d.type === "image");
    if (d.type === "video") { thVid.src = d.src; thVid.poster = d.poster; thVid.muted = false; thFrame.appendChild(thVid); thVid.play().catch(() => {}); }
    else { thVid.pause(); thImg.src = d.src; thFrame.appendChild(thImg); }
    thFrame.style.animation = "none"; void thFrame.offsetWidth; thFrame.style.animation = "";
    goTo(thIdx);
  }
  function openTheater(i) {
    if (i < 0) return;
    theaterOpen = true; vid.pause(); clearTimeout(autoT);
    th.hidden = false; document.body.style.overflow = "hidden";
    showTh(i); thLoop();
    $("vtThClose").focus();
  }
  function closeTheater() {
    theaterOpen = false; thVid.pause(); th.hidden = true; document.body.style.overflow = "";
    if (soundOn && inView) vid.play().catch(() => {});
    stage.focus({ preventScroll: true });
  }
  function thLoop() {
    if (!theaterOpen) return;
    try { const src = list[thIdx].type === "video" ? thVid : thImg; if ((src === thVid && thVid.readyState >= 2) || (src === thImg && thImg.complete)) tctx.drawImage(src, 0, 0, 64, 36); } catch (e) {}
    setTimeout(() => requestAnimationFrame(thLoop), 60);
  }
  thVid.addEventListener("ended", () => showTh(thIdx + 1));
  $("vtThClose").addEventListener("click", closeTheater);
  $("vtThNext").addEventListener("click", () => showTh(thIdx + 1));
  $("vtThPrev").addEventListener("click", () => showTh(thIdx - 1));
  th.addEventListener("click", e => { if (e.target === th || e.target.classList.contains("vt-th-grid")) closeTheater(); });
  document.addEventListener("keydown", e => {
    if (!theaterOpen) return;
    if (e.key === "Escape") closeTheater();
    if (e.key === "ArrowLeft") showTh(thIdx + 1);
    if (e.key === "ArrowRight") showTh(thIdx - 1);
  });
  let tsx = 0;
  th.addEventListener("touchstart", e => { tsx = e.touches[0].clientX; }, { passive: true });
  th.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - tsx; if (Math.abs(dx) > 60) showTh(thIdx + (dx > 0 ? 1 : -1)); });

  /* ---------- parallaxe légère à la souris ---------- */
  const world = $("vtWorld");
  if (matchMedia("(pointer: fine)").matches && !reduce) {
    stage.addEventListener("mousemove", e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      world.style.transform = `rotateX(${-5 - y * 6}deg) rotateZ(${x * 1.2}deg)`;
    });
    stage.addEventListener("mouseleave", () => world.style.transform = "");
  }

  let rz, lastW = innerWidth; addEventListener("resize", () => { if (Math.abs(innerWidth - lastW) < 40) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(() => { const c = fbox.querySelector(".is-on"); build(c ? c.firstChild.nodeValue : "الكل"); }, 250); });
  build("الكل");
})();

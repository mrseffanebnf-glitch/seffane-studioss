/* Compteurs du site (visites et clics), sans donnée personnelle : service gratuit Abacus.
   Le robot WhatsApp lit ces compteurs et envoie le rapport à Samir toutes les 3 h. */
(() => {
  if (!/github\.io$|seffane/i.test(location.hostname) || /^(localhost|127\.)/.test(location.hostname)) return;
  const NS = "seffane-studioss";
  // Les compteurs partent un par un (le service refuse parfois deux envois en même temps), avec un 2e essai.
  let file = Promise.resolve();
  const envoi = k => fetch(`https://abacus.jasoncameron.dev/hit/${NS}/${k}`, { cache: "no-store", keepalive: true }).then(r => { if (!r.ok) throw new Error(r.status); });
  const hit = k => { file = file.then(() => envoi(k).catch(() => new Promise(r => setTimeout(r, 1500)).then(() => envoi(k)).catch(() => {}))); };
  hit("visites");
  try { if (!localStorage.getItem("ss_vu")) { localStorage.setItem("ss_vu", "1"); hit("visiteurs"); } } catch (e) {}
  document.addEventListener("click", e => {
    const t = e.target;
    const wa = t.closest(".wa-link");
    if (wa) { hit("clic-whatsapp"); if (/سجل/.test(wa.dataset.msg || "")) hit("clic-inscription"); return; }
    if (t.closest("#vtFull") || t.closest(".vt-panel.is-front") || t.closest("[data-video]")) hit("video-ouverte");
    if (t.closest("[data-stat=cv]")) hit("clic-cv-video");
    const s = t.closest("#vtSound"); if (s && !s.classList.contains("is-on")) hit("son");
  }, true);
  const prix = document.getElementById("prices");
  if (prix && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { hit("clic-prix"); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(prix);
  }
})();

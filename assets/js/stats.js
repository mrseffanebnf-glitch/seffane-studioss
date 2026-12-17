/* Compteurs du site (visites et clics), sans donnée personnelle : service gratuit Abacus.
   Le robot WhatsApp lit ces compteurs et envoie le rapport à Samir toutes les 3 h. */
(() => {
  if (!/github\.io$|seffane/i.test(location.hostname) || /^(localhost|127\.)/.test(location.hostname)) return;
  const NS = "seffane-studioss";
  const hit = k => { try { fetch(`https://abacus.jasoncameron.dev/hit/${NS}/${k}`, { mode: "no-cors", keepalive: true, cache: "no-store" }).catch(() => {}); } catch (e) {} };
  hit("visites");
  try { if (!localStorage.getItem("ss_vu")) { localStorage.setItem("ss_vu", "1"); hit("visiteurs"); } } catch (e) {}
  document.addEventListener("click", e => {
    const t = e.target;
    const wa = t.closest(".wa-link");
    if (wa) { hit("clic-whatsapp"); if (/سجل/.test(wa.dataset.msg || "")) hit("clic-inscription"); return; }
    if (t.closest("#vtFull") || t.closest(".vt-panel.is-front") || t.closest("[data-video]")) hit("video-ouverte");
    const s = t.closest("#vtSound"); if (s && !s.classList.contains("is-on")) hit("son");
  }, true);
  const prix = document.getElementById("prices");
  if (prix && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { hit("clic-prix"); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(prix);
  }
})();

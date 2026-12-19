/* Inscription aux dورات مجانية : le formulaire prépare un message WhatsApp ; le robot l'enregistre (liste des inscrits + stats). */
(() => {
  const WHATSAPP = "212633983456";
  const ENTETE = "📝 تسجيل جديد من السيت";
  const hit = k => { try { fetch(`https://abacus.jasoncameron.dev/hit/seffane-studioss/${k}`, { cache: "no-store", keepalive: true }).catch(() => {}); } catch (e) {} };
  const INTERETS = ["الدورات المجانية", "الفورماسيون أونلاين", "الفورماسيون إكسبريس (سيمانة)", "الفورماسيون الحضورية فأكادير", "إعلان فيديو للمحل ديالي", "CV فيديو"];

  const formHTML = (k) => `
    <div class="ins-field"><label for="n${k}">الاسم الكامل <em>*</em></label><input id="n${k}" name="nom" autocomplete="name" placeholder="مثلا: يوسف العلوي" required maxlength="60"><span class="ins-err"></span></div>
    <div class="ins-row">
      <div class="ins-field"><label for="t${k}">رقم التليفون (واتساب) <em>*</em></label><input id="t${k}" name="tel" type="tel" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="06 12 34 56 78" required maxlength="20"><span class="ins-err"></span></div>
      <div class="ins-field"><label for="v${k}">المدينة <em>*</em></label><input id="v${k}" name="ville" autocomplete="address-level2" placeholder="مثلا: أكادير" required maxlength="40" list="villes"><span class="ins-err"></span></div>
    </div>
    <div class="ins-row">
      <div class="ins-field"><label for="e${k}">الإيميل <span class="muted">(اختياري)</span></label><input id="e${k}" name="email" type="email" dir="ltr" autocomplete="email" placeholder="exemple@gmail.com" maxlength="80"><span class="ins-err"></span></div>
      <div class="ins-field"><label for="i${k}">شنو كيهمك؟</label><select id="i${k}" name="interet">${INTERETS.map(x => `<option>${x}</option>`).join("")}</select></div>
    </div>
    <button class="btn btn-gold ins-submit" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>سجّل دابا، مجانا</button>
    <p class="ins-consent">ملي كتسجل، كيتحل الواتساب بميساج فيه المعلومات ديالك: صيفطو باش يتأكد التسجيل. كنستعملو هاد المعلومات غير باش نعلموك بالدورات المجانية والجديد ديالنا، وتقدر تطلب تحيدها وقتما بغيتي.</p>
    <div class="ins-done"><div class="ok">✓</div><h3>بقات خطوة وحدة!</h3><p>تحل الواتساب بالمعلومات ديالك. <b>صيفط الميساج</b> باش يتأكد التسجيل، وغادي نعلموك أول واحد ملي تكون دورة مجانية.</p><a class="btn btn-ghost ins-again" href="#" target="_blank" rel="noopener">ما تحلش الواتساب؟ كليكي هنا</a></div>`;

  const normTel = t => { let d = String(t).replace(/[^\d+]/g, ""); if (d.startsWith("+")) d = d.slice(1); if (d.startsWith("00")) d = d.slice(2); if (/^0[5-7]\d{8}$/.test(d)) d = "212" + d.slice(1); return d; };

  function brancher(form, ou) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      const champs = { nom: f.nom?.trim(), tel: normTel(f.tel || ""), ville: f.ville?.trim(), email: f.email?.trim() };
      const erreurs = {
        nom: !champs.nom || champs.nom.length < 2 ? "كتب السمية ديالك" : "",
        tel: !/^\d{9,15}$/.test(champs.tel) ? "رقم التليفون ماشي صحيح" : "",
        ville: !champs.ville ? "كتب المدينة ديالك" : "",
        email: champs.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(champs.email) ? "الإيميل ماشي صحيح" : "",
      };
      let ok = true;
      for (const [k, msg] of Object.entries(erreurs)) {
        const inp = form.querySelector(`[name=${k}]`); if (!inp) continue;
        const fl = inp.closest(".ins-field"); fl.classList.toggle("err", !!msg); fl.querySelector(".ins-err").textContent = msg;
        if (msg && ok) { inp.focus(); ok = false; }
      }
      if (!ok) return;
      const src = form.dataset.src || ou;
      const texte = `${ENTETE}\nالاسم: ${champs.nom}\nالتليفون: +${champs.tel}\nالمدينة: ${champs.ville}\nالإيميل: ${champs.email || "-"}\nكيهمني: ${f.interet}\n(من: ${src})`;
      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texte)}`;
      hit("inscription-form"); hit(`inscription-${src}`);
      try { localStorage.setItem("ss_inscrit", "1"); } catch (e) {}
      form.querySelector(".ins-again").href = url;
      form.classList.add("is-done");
      window.open(url, "_blank", "noopener") || (location.href = url);
    });
  }

  // formulaires posés dans la page
  document.querySelectorAll("[data-ins-form]").forEach((el, i) => { el.innerHTML = formHTML("p" + i); brancher(el, el.dataset.insForm || "page"); });

  // fenêtre
  const modal = document.createElement("div");
  modal.className = "ins-modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-labelledby", "insT");
  modal.innerHTML = `<div class="ins-box"><button class="ins-x" type="button" aria-label="سد">×</button>
    <span class="ins-badge"><i></i>الدورات المجانية</span><h3 id="insT">سجّل باش تبقى فالصورة</h3>
    <p class="lead">مرة مرة كنديرو <b class="gold-text">دورات مجانية</b>. سجّل دابا، ونعلموك فالواتساب قبل ما تبدا باش تحجز البلاصة ديالك.</p>
    <form class="ins-form" novalidate></form></div>`;
  document.body.appendChild(modal);
  const mform = modal.querySelector("form"); mform.innerHTML = formHTML("m"); 
  brancher(mform, "fenetre");
  const ouvrir = (src) => { mform.dataset.src = src || "fenetre"; mform.classList.remove("is-done"); modal.classList.add("is-open"); document.documentElement.style.overflow = "hidden"; setTimeout(() => mform.querySelector("input")?.focus(), 350); hit("inscription-ouverte"); try { localStorage.setItem("ss_popup", String(Date.now())); } catch (e) {} };
  const fermer = () => { modal.classList.remove("is-open"); document.documentElement.style.overflow = ""; };
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".ins-x")) fermer(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") fermer(); });
  document.addEventListener("click", e => { const b = e.target.closest("[data-ins-open]"); if (b) { e.preventDefault(); ouvrir(b.dataset.insOpen); } });

  // bouton flottant
  const fl = document.createElement("button");
  fl.className = "ins-float"; fl.type = "button"; fl.dataset.insOpen = "flottant"; fl.innerHTML = "📝 <span>سجّل مجانا</span>";
  document.body.appendChild(fl);
  const sec = document.getElementById("inscription");
  let secVisible = false;
  if (sec && "IntersectionObserver" in window) new IntersectionObserver(es => { secVisible = es[0].isIntersecting; maj(); }, { threshold: 0.15 }).observe(sec);
  function maj() { fl.classList.toggle("is-visible", scrollY > innerHeight * 0.7 && !secVisible); }
  addEventListener("scroll", maj, { passive: true }); maj();

  // fenêtre automatique : une fois, après 25 s ou à mi-page, jamais pour un inscrit, pas plus d'une fois en 3 jours
  let deja = false;
  const peut = () => { try { if (localStorage.getItem("ss_inscrit")) return false; const t = +localStorage.getItem("ss_popup") || 0; return Date.now() - t > 3 * 864e5; } catch (e) { return true; } };
  const auto = () => { if (deja || !peut() || modal.classList.contains("is-open") || document.querySelector(".vt-theater.is-open, .theater.is-open")) return; deja = true; ouvrir("auto"); };
  setTimeout(auto, 25000);
  addEventListener("scroll", () => { if (scrollY > (document.body.scrollHeight - innerHeight) * 0.5) auto(); }, { passive: true });
})();

/* ============================================================
   pentru Melissa — lucruri comune: teme, efecte, meniu, toast,
   scurtături, ecran complet, istoric vizite.
   Se încarcă pe fiecare pagină, înaintea scriptului paginii.
   ============================================================ */
(function () {
  const TEME = {
    noapte:  { nume: "Noapte",  icon: "☾" },
    craciun: { nume: "Crăciun", icon: "❄" },
    roz:     { nume: "Roz",     icon: "♡" }
  };
  const ORDINE = ["noapte", "craciun", "roz"];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // în decembrie (și până de Bobotează) tema de Crăciun pornește singură, dacă n-a ales ea alta
  function temaImplicita() {
    const d = new Date(), m = d.getMonth(), z = d.getDate();
    return (m === 11 || (m === 0 && z <= 6)) ? "craciun" : "noapte";
  }
  let tema = store.get("mel-tema", null);
  if (!TEME[tema]) tema = temaImplicita();
  document.documentElement.dataset.tema = tema;

  const MEL = window.MEL = {
    TEME, ORDINE, store,
    get tema() { return tema; },
    setTema(t, liniste) {
      if (!TEME[t]) return;
      tema = t; store.set("mel-tema", t);
      document.documentElement.dataset.tema = t;
      window.dispatchEvent(new CustomEvent("mel:tema", { detail: t }));
      if (!liniste) MEL.toast(`Temă: <i>${TEME[t].nume}</i>`);
      fx.reset();
    },
    nextTema() { MEL.setTema(ORDINE[(ORDINE.indexOf(tema) + 1) % ORDINE.length]); },

    /* ---------- toast ---------- */
    toast(html, ms = 2200) {
      let el = document.querySelector(".mel-toast");
      if (!el) { el = document.createElement("div"); el.className = "mel-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
      el.innerHTML = html; el.classList.add("on");
      clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), ms);
    },

    /* ---------- ecran complet ---------- */
    fullscreen() {
      const d = document;
      if (!d.fullscreenElement && !d.webkitFullscreenElement) {
        const r = d.documentElement; (r.requestFullscreen || r.webkitRequestFullscreen || (() => {})).call(r);
      } else (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    },

    /* ---------- vizite ---------- */
    visit(id) { store.set("mel-vizitat-" + id, String(Date.now())); store.set("mel-ultimul", id); },
    visited(id) { return !!store.get("mel-vizitat-" + id, null); },

    /* ---------- scurtături ---------- */
    _help: [],
    help(rows) { MEL._help = rows; },
    toggleHelp(force) {
      let el = document.querySelector(".mel-help");
      if (!el) {
        el = document.createElement("div"); el.className = "mel-help ascuns";
        el.addEventListener("click", () => MEL.toggleHelp(false));
        document.body.appendChild(el);
      }
      const rows = [...MEL._help, ["Schimbă tema", "T"], ["Ecran complet", "F"], ["Scurtăturile", "?"]];
      el.innerHTML = `<div class="card"><h3>Scurtături</h3>${rows.map(([a, k]) => `<div class="row"><span>${a}</span><kbd>${k}</kbd></div>`).join("")}<div class="close">Apasă oriunde ca să închizi.</div></div>`;
      const show = force === undefined ? el.classList.contains("ascuns") : force;
      el.classList.toggle("ascuns", !show);
    },

    /* ---------- meniu ---------- */
    menu(btn, build) {
      const m = document.createElement("div");
      m.className = "mel-menu ascuns"; m.setAttribute("role", "menu");
      document.body.appendChild(m);
      const render = () => {
        m.innerHTML = "";
        for (const it of build()) {
          if (it === "-") { m.appendChild(document.createElement("hr")); continue; }
          if (it.section) { const s = document.createElement("div"); s.className = "eticheta"; s.textContent = it.section; m.appendChild(s); continue; }
          const b = document.createElement(it.href ? "a" : "button");
          if (it.href) b.href = it.href; else b.type = "button";
          b.innerHTML = `<span><span class="t">${it.label}</span>${it.hint ? `<br><small>${it.hint}</small>` : ""}</span>${it.kbd ? `<kbd>${it.kbd}</kbd>` : ""}`;
          if (it.onClick) b.addEventListener("click", e => { e.stopPropagation(); close(); it.onClick(); });
          m.appendChild(b);
        }
      };
      const place = () => {
        const r = btn.getBoundingClientRect();
        m.style.top = (r.bottom + 8) + "px";
        m.style.right = Math.max(10, innerWidth - r.right) + "px";
      };
      const close = () => m.classList.add("ascuns");
      btn.addEventListener("click", e => {
        e.stopPropagation();
        if (m.classList.contains("ascuns")) { render(); place(); m.classList.remove("ascuns"); } else close();
      });
      document.addEventListener("pointerdown", e => { if (!m.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); }, true);
      addEventListener("keydown", e => { if (e.key === "Escape") close(); });
      return { close, el: m };
    }
  };

  /* ---------- efecte de temă: zăpadă / inimioare, desenate din caractere ---------- */
  const fx = {
    cv: null, ctx: null, parts: [], last: 0, on: false,
    init() {
      this.cv = document.createElement("canvas"); this.cv.id = "mel-fx";
      document.body.appendChild(this.cv);
      this.ctx = this.cv.getContext("2d");
      addEventListener("resize", () => this.size()); this.size();
      this.reset();
      requestAnimationFrame(t => this.loop(t));
    },
    size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      this.cv.width = innerWidth * d; this.cv.height = innerHeight * d; this.d = d;
    },
    reset() {
      this.parts = [];
      const n = tema === "noapte" ? 0 : Math.round(Math.min(tema === "roz" ? 40 : 120, innerWidth * innerHeight / (tema === "roz" ? 30000 : 12000)));
      for (let i = 0; i < n; i++) this.parts.push(this.make(true));
    },
    make(anywhere) {
      const snow = tema === "craciun";
      return {
        x: Math.random() * innerWidth, y: anywhere ? Math.random() * innerHeight : -20,
        z: .35 + Math.random() * .95, ph: Math.random() * 6.28,
        a: .25 + Math.random() * .55
      };
    },
    loop(ms) {
      const t = ms / 1000, dt = Math.min(.05, t - this.last); this.last = t;
      const c = this.ctx, d = this.d;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
      if (this.parts.length && !document.hidden) {
        const snow = tema === "craciun";
        for (const p of this.parts) {
          p.y += (snow ? 22 : 16) * p.z * dt;
          p.x += Math.sin(t * .7 + p.ph) * 12 * dt * p.z;
          if (p.y > innerHeight + 20) Object.assign(p, this.make(false));
          if (snow) {
            c.fillStyle = `rgba(240,238,233,${(p.a * p.z).toFixed(3)})`;
            c.beginPath(); c.arc(p.x, p.y, .8 + 1.9 * p.z, 0, 6.2832); c.fill();
          } else {
            const r = 2.2 + 3.2 * p.z;
            c.fillStyle = `rgba(247,202,201,${(p.a * p.z * .75).toFixed(3)})`;
            c.beginPath(); c.moveTo(p.x, p.y + r * .9);
            c.bezierCurveTo(p.x - r * 1.6, p.y - r * .2, p.x - r * .6, p.y - r * 1.4, p.x, p.y - r * .45);
            c.bezierCurveTo(p.x + r * .6, p.y - r * 1.4, p.x + r * 1.6, p.y - r * .2, p.x, p.y + r * .9);
            c.fill();
          }
        }
      }
      requestAnimationFrame(tt => this.loop(tt));
    }
  };

  /* ---------- instalația de Crăciun din colțul de sus ---------- */
  function lights() {
    const el = document.createElement("div"); el.id = "mel-lights";
    const cols = ["#BF1932", "#E4B95B", "#009473", "#F0EEE9", "#0F4C81"];
    const n = Math.ceil(innerWidth / 26);
    let html = `<svg width="100%" height="18" preserveAspectRatio="none" viewBox="0 0 ${n * 26} 18" style="position:absolute;inset:0"><path d="${Array.from({ length: n }, (_, i) => `${i ? "Q" : "M"}${i ? `${i * 26 - 13} 9 ` : ""}${i * 26} 2`).join(" ")}" stroke="rgba(240,238,233,.18)" fill="none"/></svg>`;
    for (let i = 0; i < n; i++) {
      html += `<span style="position:absolute;left:${i * 26 + 13}px;top:7px;width:5px;height:7px;border-radius:50% 50% 45% 45%;background:${cols[i % 5]};box-shadow:0 0 8px ${cols[i % 5]};animation:melBlink ${1.6 + (i % 4) * .45}s ${(i % 7) * .3}s ease-in-out infinite"></span>`;
    }
    el.innerHTML = html;
    document.body.appendChild(el);
    const st = document.createElement("style");
    st.textContent = "@keyframes melBlink{0%,100%{opacity:1}50%{opacity:.25}}";
    document.head.appendChild(st);
  }

  /* ---------- scurtături globale ---------- */
  addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("input, textarea, [contenteditable]")) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "t" || e.key === "T") MEL.nextTema();
    else if (e.key === "f" || e.key === "F") MEL.fullscreen();
    else if (e.key === "?") MEL.toggleHelp();
    else if (e.key === "Escape") MEL.toggleHelp(false);
  });

  const start = () => { fx.init(); lights(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

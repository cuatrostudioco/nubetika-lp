(() => {
  // Supabase (public key: the leads table only accepts inserts, see ../supabase/leads.sql)
  const SUPABASE_URL = "https://kuqnpldybjdppjtvehhi.supabase.co";
  const SUPABASE_KEY = "sb_publishable_faq2hep1zfP5b5eGRn6lAg_QKhs7vx5";

  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const hasGSAP = typeof window.gsap !== "undefined";

  if (!hasGSAP || reduced) {
    root.classList.add(hasGSAP ? "reduced" : "no-js");
    document.body.classList.remove("is-loading");
    initForm();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id === "#top" ? 0 : $(id);
        if (target === null) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: id === "#top" ? 0 : -24, duration: 1.6 });
      })
    );
  }

  /* ---------- Text splitting ---------- */
  const splitWords = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(" "));
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span>${part}</span>`;
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
  };
  $$("[data-split-words], [data-split-lines] .line").forEach(splitWords);

  $$("[data-letters]").forEach((el) => {
    const text = el.textContent;
    el.innerHTML = [...text].map((c) => `<span class="ch" aria-hidden="true">${c}</span>`).join("");
  });

  const manifesto = $("[data-manifesto]");
  if (manifesto) {
    $$("span", manifesto).forEach((group) => {
      group.innerHTML = group.textContent
        .trim()
        .split(/\s+/)
        .map((w) => `<span class="mw">${w}</span>`)
        .join(" ");
    });
  }

  /* ---------- Intro + hero entrance ---------- */
  const hero = $("[data-hero]");
  const nav = $("[data-nav]");
  gsap.set(".intro__logo span", { yPercent: 110 });
  gsap.set(nav, { y: -120, xPercent: -50, x: 0, left: "50%" });
  gsap.set(hero, { scale: 0.9, borderRadius: 80 });
  gsap.set("[data-split-lines] .w > span", { yPercent: 115, rotate: 3 });
  gsap.set("[data-hero-in]", { y: 30, opacity: 0 });
  gsap.set(".hero__arch", { clipPath: "inset(100% 0% 0% 0% round 343.5px 343.5px 0 0)" });
  gsap.set(".hero__arch img", { scale: 1.35 });

  const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
  intro
    .to(".intro__logo span", { yPercent: 0, duration: 1, stagger: 0.08 })
    .to(".intro__bar i", { scaleX: 1, duration: 0.9, ease: "power2.inOut" }, 0.2)
    .to(".intro", { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, "+=0.05")
    .to(hero, { scale: 1, borderRadius: 40, duration: 1.4 }, "<0.35")
    .to(".hero__arch", { clipPath: "inset(0% 0% 0% 0% round 343.5px 343.5px 0 0)", duration: 1.5, ease: "expo.inOut" }, "<0.05")
    .to(".hero__arch img", { scale: 1, duration: 2 }, "<")
    .to("[data-split-lines] .w > span", { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.035 }, "<0.25")
    .to("[data-hero-in]", { y: 0, opacity: 1, duration: 1, stagger: 0.08 }, "<0.2")
    .to(nav, { y: 0, duration: 1.1 }, "<0.1")
    .add(() => {
      document.body.classList.remove("is-loading");
      $(".intro").remove();
      gsap.set(hero, { clearProps: "transform,borderRadius" });
      lenis && lenis.start();
      ScrollTrigger.refresh();
    });

  /* ---------- Hero: parallax ---------- */
  gsap.to(".hero__content", {
    y: -80, opacity: 0.2, ease: "none",
    scrollTrigger: { trigger: hero, start: "40% top", end: "bottom top", scrub: true },
  });
  /* ---------- Section cards scale in as they enter ---------- */
  $$(".section-card").forEach((card) => {
    if (card === hero) return;
    gsap.fromTo(card, { scale: 0.93, borderRadius: 72 }, {
      scale: 1, borderRadius: 40, ease: "none",
      scrollTrigger: { trigger: card, start: "top bottom", end: "top 55%", scrub: true },
    });
  });

  /* ---------- Generic reveals ---------- */
  gsap.set("[data-reveal]", { y: 40, opacity: 0 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.1, overwrite: true }),
  });

  $$("[data-split-words]").forEach((el) => {
    gsap.from($$(".w > span", el), {
      yPercent: 115, rotate: 4, duration: 1.2, ease: "expo.out", stagger: 0.04,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  /* ---------- Gift card ---------- */
  const gift = $(".gift");
  if (gift) {
    gsap.from(gift, {
      y: 120, rotate: 8, rotateX: 30, opacity: 0, duration: 1.6, ease: "expo.out",
      scrollTrigger: { trigger: gift, start: "top 85%" },
    });
    gsap.fromTo(".gift__bar i", { scaleX: 0 }, {
      scaleX: 1, duration: 2.2, ease: "power3.inOut", delay: 0.4,
      scrollTrigger: { trigger: gift, start: "top 75%" },
    });
    gsap.to(".gift-wrap", { y: -14, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }

  /* ---------- Manifesto word-by-word scrub ---------- */
  if (manifesto) {
    gsap.fromTo($$(".mw", manifesto), { opacity: 0.12 }, {
      opacity: 1, ease: "none", stagger: 0.1,
      scrollTrigger: { trigger: manifesto, start: "top 80%", end: "bottom 45%", scrub: 0.6 },
    });
  }

  /* ---------- Services ---------- */
  const svcs = $$("[data-svc]");
  gsap.from(svcs, {
    y: 140, rotateX: -28, opacity: 0, transformOrigin: "50% 100%",
    duration: 1.4, ease: "expo.out", stagger: 0.12,
    scrollTrigger: { trigger: ".services__grid", start: "top 85%" },
  });
  svcs.forEach((card, i) => {
    gsap.from($(".svc__num", card), {
      yPercent: 100, duration: 1.4, ease: "expo.out", delay: 0.25 + i * 0.12,
      scrollTrigger: { trigger: ".services__grid", start: "top 85%" },
    });
    if ($(".svc__art", card)) gsap.from($(".svc__art", card), {
      scale: 0.6, rotate: 20, opacity: 0, duration: 1.8, ease: "expo.out", delay: 0.35 + i * 0.12,
      scrollTrigger: { trigger: ".services__grid", start: "top 85%" },
    });
  });

  /* ---------- Pillars ---------- */
  $$("[data-pillar]").forEach((p) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: "top 88%" } });
    tl.fromTo(p, { "--line-s": 0 }, { "--line-s": 1, duration: 1.2, ease: "expo.inOut" })
      .from($$(".pillar__num, h3, p", p), { y: 24, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.07 }, 0.25);
  });

  /* ---------- SLA module ---------- */
  const sla = $("[data-sla]");
  if (sla) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: sla, start: "top 80%" } });
    tl.from(sla, { x: 80, opacity: 0, rotate: 3, duration: 1.4, ease: "expo.out" })
      .from($$("[data-ticket]", sla), { x: 60, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.12 }, 0.25);
    $$("[data-count]", sla).forEach((b) => {
      const end = +b.dataset.count;
      const o = { v: 0 };
      tl.fromTo(o, { v: 0 }, { v: end, duration: 1.4, ease: "power2.out", onUpdate: () => (b.textContent = Math.round(o.v)) }, 0.5);
    });
    gsap.to(sla, { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".why", start: "top bottom", end: "bottom top", scrub: true } });
  }

  /* ---------- Contact ---------- */
  const letters = $$("[data-letters] .ch");
  if (letters.length) {
    gsap.from(letters, {
      yPercent: 120, rotate: 12, opacity: 0, duration: 1.3, ease: "expo.out", stagger: 0.05,
      scrollTrigger: { trigger: ".contact", start: "top 75%" },
    });
  }
  gsap.from(".form", {
    y: 100, opacity: 0, rotate: -3, duration: 1.4, ease: "expo.out",
    scrollTrigger: { trigger: ".contact", start: "top 70%" },
  });
  gsap.to(".contact__glow", { xPercent: 60, yPercent: -25, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom top", scrub: true } });

  gsap.from(".footer > *", { y: 20, opacity: 0, duration: 1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".footer", start: "top 98%" } });

  /* ---------- Scroll progress ---------- */
  gsap.to(".progress i", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* ---------- Dot patterns ("patrón en fase") ---------- */
  $$("[data-dots]").forEach(initDots);

  function initDots(canvas) {
    const ctx = canvas.getContext("2d");
    const size = parseFloat(canvas.dataset.size);
    const gap = parseFloat(canvas.dataset.gap);
    const colors = ["#7d03d9", "#9d4dff"];
    let w = 0, h = 0, dpr = 1, dots = [], visible = false, raf = 0;
    const mouse = { x: -9999, y: -9999 };

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      dots = [];
      // Staggered grid: every row has a dot every `gap`, odd rows offset by gap/2 (matches Figma).
      for (let row = 0, y = 0; y <= h; row++, y += gap) {
        const off = row % 2 ? gap / 2 : 0;
        for (let col = 0, x = off; x <= w; col++, x += gap) {
          dots.push({ x: x + size / 2, y: y + size / 2, c: colors[(col + row) % 2] });
        }
      }
    };

    const draw = (t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const time = t / 1000;
      const r0 = size / 2;
      const reach = gap * 3;
      for (const d of dots) {
        const phase = Math.sin(time * 1.6 - (d.x + d.y) / (gap * 2.2));
        let s = 0.55 + 0.45 * (phase * 0.5 + 0.5);
        let ox = 0, oy = 0;
        const dx = d.x - mouse.x, dy = d.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < reach) {
          const f = 1 - dist / reach;
          s += f * 1.4;
          ox = (dx / (dist || 1)) * f * gap * 0.35;
          oy = (dy / (dist || 1)) * f * gap * 0.35;
        }
        ctx.globalAlpha = 0.35 + 0.65 * (phase * 0.5 + 0.5);
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x + ox, d.y + oy, r0 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      if (visible) raf = requestAnimationFrame(draw);
    };

    build();
    new ResizeObserver(build).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    }).observe(canvas);

  }

  initForm();

  /* ---------- Form (also used without GSAP) ---------- */
  function initForm() {
    const form = document.querySelector("[data-form]");
    if (!form) return;
    const error = form.querySelector(".form__error");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      error.hidden = true;
      if (d.website) return form.classList.add("is-done"); // honeypot: bots fill it
      form.classList.add("is-sending");
      const clean = (v) => (v || "").trim() || null;
      const headers = { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" };
      if (SUPABASE_KEY.startsWith("eyJ")) headers.Authorization = `Bearer ${SUPABASE_KEY}`; // legacy anon key
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            nombre: clean(d.nombre),
            empresa: clean(d.empresa),
            correo: clean(d.correo),
            telefono: clean(d.telefono),
            necesidad: d.necesidad,
          }),
        });
        if (!res.ok) throw new Error(res.status);
        form.classList.add("is-done");
        form.reset();
      } catch (err) {
        error.hidden = false;
      } finally {
        form.classList.remove("is-sending");
      }
    });
  }
})();

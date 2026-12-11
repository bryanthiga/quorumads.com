(() => {
  const CONTACT_EMAIL = "hello@quorumads.com";
  const BOOKING_URL = "";   // e.g. a cal.com link; empty = the call request goes by email
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mail = (subj, body) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;

  /* ---------- links and forms ---------- */
  $$(".js-mail").forEach(a => { a.href = mail("Hello", ""); });
  $$(".js-book").forEach(a => {
    if (BOOKING_URL) { a.href = BOOKING_URL; a.target = "_blank"; a.rel = "noopener"; }
    else a.href = mail("15-minute call", "Hi, I'd like to book a 15-minute call.\n\nMy website: ");
  });
  $$("form.brief").forEach(f => {
    const input = $("input", f);
    input.addEventListener("input", () => f.classList.remove("err"));
    f.addEventListener("submit", e => {
      e.preventDefault();
      const v = input.value.trim().replace(/\s+/g, "");
      if (!v || !/\./.test(v)) { f.classList.add("err"); input.focus(); return; }
      location.href = mail("Free sample ad", `Hi Quorum,\n\nI'd like a free sample ad.\n\nMy website: ${v}\n`);
    });
  });
  const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 24);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- film: plays muted while in view, until the visitor takes over ---------- */
  const vid = $("[data-film] video");
  if (vid) {
    let touched = false;
    ["play", "pause", "volumechange", "seeking"].forEach(ev => vid.addEventListener(ev, e => { if (e.isTrusted) touched = true; }));
    vid.addEventListener("click", () => { touched = true; });
    new IntersectionObserver(([en]) => {
      if (touched) return;
      if (en.isIntersecting) vid.play().catch(() => {}); else vid.pause();
    }, { threshold: 0.45 }).observe(vid);
  }

  /* ---------- agents: one progress value drives every card ---------- */
  const cards = $$(".ag"), review = $("#review"), reviewSt = $("#review-st");
  function agents(p) {
    cards.forEach((c, i) => {
      const f = Math.max(0, Math.min(1, (p - i * 0.085) / 0.16));
      $(".bar i", c).style.transform = `scaleX(${f})`;
      const st = $(".st", c);
      const done = f >= 1;
      c.classList.toggle("done", done);
      const txt = done ? "✓ " + c.dataset.done : f > 0 ? "working…" : "queued";
      if (st.textContent !== txt) st.textContent = txt;
    });
    const on = p >= 0.86;
    review.classList.toggle("on", on);
    const t = on ? "✓ Signed off by a person" : "waiting on agents";
    if (reviewSt.textContent !== t) reviewSt.textContent = t;
  }

  const motionOK = document.documentElement.classList.contains("gs") && window.gsap && window.ScrollTrigger && window.Lenis;
  if (!motionOK) {
    document.documentElement.classList.remove("gs");
    // still play the agent sequence once it's seen
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return agents(1);
      (function tick(now) { const p = Math.min(1, (now - t0) / 3200); agents(p); if (p < 1) requestAnimationFrame(tick); })(t0);
    }, { threshold: 0.3 });
    io.observe($(".grid8"));
    return;
  }

  /* ---------- motion ---------- */
  window.__motion = true;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  window.__lenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const id = a.getAttribute("href");
    if (id.length < 2 || a.href.startsWith("mailto:")) return;
    const el = $(id); if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { offset: id === "#top" ? 0 : -72, duration: 1.4, onComplete: () => { if (id === "#start") $("#site2").focus({ preventScroll: true }); } });
  }));

  gsap.to("#prog", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  // headlines: line-by-line mask reveal
  const splitIn = () => $$("[data-split]").forEach(el => {
    const inHero = !!el.closest(".hero");
    if (!window.SplitText) { gsap.set(el, { visibility: "visible" }); return; }
    SplitText.create(el, {
      type: "lines", mask: "lines", linesClass: "ln", autoSplit: true,
      onSplit(self) {
        gsap.set(el, { visibility: "visible" });
        return gsap.from(self.lines, {
          yPercent: 112, duration: inHero ? 1.25 : 1.05, ease: "expo.out", stagger: 0.09, delay: inHero ? 0.15 : 0,
          scrollTrigger: inHero ? undefined : { trigger: el, start: "top 86%", once: true },
        });
      },
    });
  });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(splitIn);

  // body copy rises in, in batches
  ScrollTrigger.batch("[data-rise]", {
    start: "top 92%", once: true,
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08, delay: b[0].closest(".hero") ? 0.45 : 0 }),
  });

  // film eases up to full size as it arrives
  gsap.fromTo(".film", { scale: 0.92, borderRadius: 28 }, {
    scale: 1, borderRadius: 18, ease: "none",
    scrollTrigger: { trigger: ".film", start: "top bottom", end: "center 60%", scrub: true },
  });

  // hero content drifts and fades as you leave
  gsap.to(".hero-in", { yPercent: -12, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  const mm = gsap.matchMedia();

  // agents: pinned and scroll-driven on large screens, played once elsewhere
  gsap.to(".ag", { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.05, scrollTrigger: { trigger: ".grid8", start: "top 88%", once: true } });
  mm.add("(min-width: 1001px) and (min-height: 700px)", () => {
    const st = ScrollTrigger.create({
      trigger: ".agents .pin", start: "top top", end: "+=1500", pin: true, scrub: true,
      onUpdate: s => agents(s.progress),
    });
    agents(st.progress);
    return () => st.kill();
  });
  mm.add("(max-width: 1000px), (max-height: 699px)", () => {
    const state = { p: 0 };
    const tw = gsap.to(state, { p: 1, duration: 3.4, ease: "none", onUpdate: () => agents(state.p),
      scrollTrigger: { trigger: ".grid8", start: "top 70%", once: true } });
    return () => tw.kill();
  });

  // how it works: horizontal track pinned to vertical scroll
  mm.add("(min-width: 761px) and (min-height: 640px)", () => {
    const vp = $(".steps-vp"), track = $(".steps");
    vp.classList.add("pinned");
    const pad = () => Math.max(40, (innerWidth - 1200) / 2 + 40);
    const setPad = () => { track.style.paddingLeft = pad() + "px"; track.style.paddingRight = pad() + "px"; };
    setPad();
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tw = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: ".how-pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, onRefreshInit: setPad },
    });
    // each card's mock comes alive as it crosses the middle
    $$(".steps li").forEach(li => gsap.from($(".mock", li), {
      opacity: 0, y: 24, duration: 0.7, ease: "power2.out",
      scrollTrigger: { trigger: li, containerAnimation: tw, start: "left 75%", once: true },
    }));
    return () => { vp.classList.remove("pinned"); track.style.cssText = ""; };
  });

  // pricing cards follow the pointer with a soft light
  $$(".plan, .ag, .steps li").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  // magnetic primary buttons
  if (matchMedia("(hover: hover)").matches) $$(".btn.solid").forEach(b => {
    const qx = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3.out" }), qy = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3.out" });
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.22); qy((e.clientY - r.top - r.height / 2) * 0.3); });
    b.addEventListener("pointerleave", () => { qx(0); qy(0); });
  });

  addEventListener("load", () => ScrollTrigger.refresh());
})();

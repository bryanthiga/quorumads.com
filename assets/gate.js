/* Hero: eight agent strands feed one human-review gate. When every agent has delivered,
   the gate signs off and one campaign pulse goes out. Pure canvas, no libraries. */
(() => {
  const cv = document.getElementById("gate");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NAMES = ["research", "hooks", "creative", "audiences", "campaign", "budget", "testing", "reports"];
  const LAV = "174,182,255", GREEN = "61,220,132", INK = "236,235,242";

  let W = 0, H = 0, wide = true, G = { x: 0, y: 0 }, strands = [], parts = [], outs = [];
  let arrived = new Set(), glow = 0, ptr = null, running = false, last = 0, raf = 0;

  function layout() {
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wide = W >= 1000;
    const lx = wide ? W * 0.6 : W * 0.06;
    const x0 = wide ? lx + 84 : lx;
    const top = wide ? H * 0.2 : H * 0.70, bot = wide ? H * 0.8 : H * 0.93;
    G = { x: wide ? W * 0.87 : W * 0.8, y: (top + bot) / 2 };
    strands = NAMES.map((n, i) => {
      const y0 = top + (bot - top) * i / (NAMES.length - 1);
      const old = strands[i];
      return { n, i, lx, x0, y0, b: old ? old.b : 0 };
    });
  }

  // cubic bezier from a strand's start into the gate
  function pt(s, t) {
    const p0x = s.x0, p0y = s.y0;
    const p1x = s.x0 + (G.x - s.x0) * 0.45, p1y = s.y0 + s.b;
    const p2x = G.x - (G.x - s.x0) * 0.32, p2y = G.y;
    const u = 1 - t;
    return [
      u*u*u*p0x + 3*u*u*t*p1x + 3*u*t*t*p2x + t*t*t*G.x,
      u*u*u*p0y + 3*u*u*t*p1y + 3*u*t*t*p2y + t*t*t*G.y,
    ];
  }

  function spawn(s, t) { parts.push({ s, t: t || 0, v: 0.16 + Math.random() * 0.12 }); }

  function step(dt) {
    // strands lean toward the pointer
    for (const s of strands) {
      let target = 0;
      if (ptr && wide) {
        const fall = Math.exp(-Math.pow((ptr.x - (s.x0 + G.x) / 2) / (W * 0.25), 2));
        target = (ptr.y - s.y0) * 0.22 * fall;
      }
      s.b += (target - s.b) * Math.min(1, dt * 5);
    }
    for (const s of strands) if (Math.random() < dt * 0.55) spawn(s);
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k];
      p.t += p.v * dt;
      if (p.t >= 1) {
        parts.splice(k, 1);
        arrived.add(p.s.i);
        if (arrived.size === NAMES.length) { arrived.clear(); glow = 1; outs.push({ x: G.x }); }
      }
    }
    for (let k = outs.length - 1; k >= 0; k--) {
      outs[k].x += dt * W * 0.32;
      if (outs[k].x > W + 60) outs.splice(k, 1);
    }
    glow = Math.max(0, glow - dt * 0.9);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const fade = wide ? 1 : 0.55;
    const R = wide ? 22 : 15;

    // strands
    ctx.lineWidth = 1;
    for (const s of strands) {
      ctx.strokeStyle = `rgba(${LAV},${(arrived.has(s.i) ? 0.3 : 0.13) * fade})`;
      ctx.beginPath();
      for (let t = 0; t <= 1.0001; t += 0.025) { const [x, y] = pt(s, t); t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
      ctx.fillStyle = `rgba(${LAV},${0.55 * fade})`;
      ctx.beginPath(); ctx.arc(s.x0, s.y0, 2, 0, 6.283); ctx.fill();
      if (wide) {
        ctx.font = "400 11px 'JetBrains Mono', ui-monospace, monospace";
        ctx.textBaseline = "middle";
        ctx.fillStyle = arrived.has(s.i) ? `rgba(${LAV},.95)` : "rgba(164,167,186,.6)";
        ctx.fillText(s.n, s.lx, s.y0);
      }
    }

    // particles with short trails
    for (const p of parts) {
      for (let k = 6; k >= 0; k--) {
        const t = p.t - k * 0.011;
        if (t < 0) continue;
        const [x, y] = pt(p.s, t);
        const a = (k === 0 ? 0.95 : 0.4 * (1 - k / 7)) * fade;
        ctx.fillStyle = `rgba(${LAV},${a})`;
        ctx.beginPath(); ctx.arc(x, y, k === 0 ? 2.2 : 1.5, 0, 6.283); ctx.fill();
      }
    }

    // exit line and campaign pulses
    ctx.strokeStyle = `rgba(${GREEN},${0.16 * fade})`;
    ctx.beginPath(); ctx.moveTo(G.x + R, G.y); ctx.lineTo(W, G.y); ctx.stroke();
    for (const o of outs) {
      const g = ctx.createLinearGradient(o.x - 90, 0, o.x, 0);
      g.addColorStop(0, `rgba(${GREEN},0)`); g.addColorStop(1, `rgba(${GREEN},${0.9 * fade})`);
      ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(Math.max(G.x + R, o.x - 90), G.y); ctx.lineTo(o.x, G.y); ctx.stroke();
      ctx.fillStyle = `rgba(${GREEN},${fade})`;
      ctx.beginPath(); ctx.arc(o.x, G.y, 2.6, 0, 6.283); ctx.fill();
      ctx.lineWidth = 1;
    }

    // gate
    if (glow > 0) {
      const rg = ctx.createRadialGradient(G.x, G.y, 0, G.x, G.y, R * 4);
      rg.addColorStop(0, `rgba(${GREEN},${0.28 * glow * fade})`); rg.addColorStop(1, `rgba(${GREEN},0)`);
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(G.x, G.y, R * 4, 0, 6.283); ctx.fill();
    }
    ctx.fillStyle = "rgba(10,12,22,.9)";
    ctx.beginPath(); ctx.arc(G.x, G.y, R, 0, 6.283); ctx.fill();
    ctx.strokeStyle = `rgba(${INK},${0.22 * fade})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(G.x, G.y, R, 0, 6.283); ctx.stroke();
    // progress arc: how many agents have delivered this round
    const prog = glow > 0.5 ? 1 : arrived.size / NAMES.length;
    if (prog > 0) {
      ctx.strokeStyle = glow > 0.5 ? `rgba(${GREEN},${fade})` : `rgba(${LAV},${0.9 * fade})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(G.x, G.y, R, -Math.PI / 2, -Math.PI / 2 + prog * 6.283); ctx.stroke();
      ctx.lineWidth = 1;
    }
    // check mark
    ctx.strokeStyle = glow > 0 ? `rgba(${GREEN},${(0.35 + 0.65 * glow) * fade})` : `rgba(${INK},${0.35 * fade})`;
    ctx.lineWidth = 1.8; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const c = R * 0.42;
    ctx.beginPath(); ctx.moveTo(G.x - c, G.y + c * 0.05); ctx.lineTo(G.x - c * 0.25, G.y + c * 0.75); ctx.lineTo(G.x + c, G.y - c * 0.6); ctx.stroke();
    ctx.lineWidth = 1;
    if (wide) {
      ctx.font = "400 11px 'JetBrains Mono', ui-monospace, monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillStyle = glow > 0.2 ? `rgba(${GREEN},.95)` : "rgba(164,167,186,.7)";
      ctx.fillText(glow > 0.2 ? "signed off" : "human review", G.x, G.y + R + 12);
      ctx.textAlign = "left";
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    step(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  layout();
  // seed so the first frame is already alive
  strands.forEach((s, i) => { spawn(s, Math.random() * 0.9); if (i % 2) spawn(s, Math.random() * 0.5); });
  [0, 2, 3, 5].forEach(i => arrived.add(i));
  draw();

  new ResizeObserver(() => { layout(); draw(); }).observe(cv);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  if (reduce) return;

  const hero = cv.parentElement;
  hero.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  hero.addEventListener("pointerleave", () => { ptr = null; });
  let onScreen = true;
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; onScreen && !document.hidden ? start() : stop(); }).observe(cv);
  document.addEventListener("visibilitychange", () => { !document.hidden && onScreen ? start() : stop(); });
  start();
})();

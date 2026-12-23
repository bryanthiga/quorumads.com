/* Five ways an ad can be made: from a website, then a photo as pixels, clay or cartoon, then a typed idea.
   The businesses are examples. Photos, Unsplash License: burger David Foodphototasty, cactus Jamie Street,
   dog Michael G, chair Guven Gunes. Roofing footage, pixel, clay and cartoon versions are our own. */
(() => {
  const stage = document.querySelector('.mh-stage'); if (!stage) return;
  const cv = stage.querySelector('canvas'), g = cv.getContext('2d'); if (!g) return;
  const $ = s => stage.querySelector(s), tabs = [...document.querySelectorAll('.mh-tabs button')], DIR = stage.dataset.dir;
  const film = $('.mh-ad video'), still = $('.mh-ad img'), typed = $('.mh-idea i'), IDEA = $('.mh-idea u').textContent, photo = $('.mh-site .mh-slot img'), page = $('.mh-page-img');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const rnd = n => { const v = Math.sin(n * 91.937) * 43758.5453; return v - Math.floor(v); };
  /* n = grid on a wide screen, m = grid on a phone */
  const EX = [
    { kind: 'site', out: 'ad', bit: 'square', n: 64, m: 40, url: 'oakfield.example', name: 'Oakfield Roofs', hue: '#E4572E', ad: 'Free roof inspections.', cta: 'Book now' },
    { kind: 'photo', src: 'burger', out: 'pixel', bit: 'square', n: 64, m: 32, url: 'stackburger.example', name: 'Stack Burger', hue: '#4A30AD', site: 'Burgers, stacked to order', ad: 'Level up your lunch.', cta: 'Order now' },
    { kind: 'photo', src: 'cactus', out: 'clay', bit: 'ball', n: 40, m: 26, url: 'cornercactus.example', name: 'Corner Cactus', hue: '#B8472A', site: 'Desk plants that are hard to kill', ad: 'Not easily squashed.', cta: 'Shop now' },
    { kind: 'photo', src: 'dog', out: 'toon', bit: 'dot', n: 46, m: 30, url: 'bubblemutt.example', name: 'Bubble Mutt', hue: '#2B3FE0', site: 'Dog baths and nail trims', ad: 'Walks in muddy. Struts out.', cta: 'Book a bath' },
    { kind: 'idea', out: 'chair', bit: 'letter', n: 50, m: 34, url: 'your idea', name: 'Sit Studio', hue: '#8A7400', ad: 'Your new favorite seat.', cta: 'Shop now' }
  ];
  const pics = {}, need = n => pics[n] || (pics[n] = new Promise(ok => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = () => ok(i); i.src = DIR + n + '.jpg'; }));
  const source = e => e.kind === 'site' ? (innerWidth > 900 ? 'site-wide' : 'site-tall') : e.src || e.out;
  const load = e => Promise.all([need(source(e)), need(e.out)]).then(([a, b]) => { e.a = a; e.b = b; });
  const LET = IDEA.replace(/[^a-z]/gi, '');

  function read(img, n, crisp) {
    const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high'; x.imageSmoothingEnabled = !crisp; x.drawImage(img, 0, 0, n, n); return x.getImageData(0, 0, n, n).data;
  }
  const rgb = (r, a, b) => `rgb(${r | 0},${a | 0},${b | 0})`;
  function sample(e, n) {
    e.N = n; e.from = e.a; const a = read(e.a, n), b = read(e.b, n, e.out === 'pixel' && n === 64), out = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4, l = (b[i] * .3 + b[i + 1] * .59 + b[i + 2] * .11) / 255, lift = v => Math.min(255, v * 1.2 + 24);
      out.push({ x, y, s: rnd(x + y * n + 1), q: rnd(x * 7 + y * n * 3 + 5), l, from: rgb(a[i], a[i + 1], a[i + 2]), to: rgb(b[i], b[i + 1], b[i + 2]),
        hi: rgb(lift(b[i]), lift(b[i + 1]), lift(b[i + 2])), lo: rgb(b[i] * .66, b[i + 1] * .66, b[i + 2] * .66), ch: LET[(rnd(x * 3 + y * 17) * LET.length) | 0] });
    }
    e.bits = out;
  }

  let W = 0, H, D, A, B;                          // A where the pieces leave from, B the picture in the ad
  const layer = document.createElement('canvas'), lg = layer.getContext('2d');
  const box = el => { const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; D = Math.min(2, devicePixelRatio || 1);
    for (const c of [cv, layer]) { c.width = W * D; c.height = H * D; }
  }
  function place(e) {
    A = box($(e.kind === 'site' ? '.mh-page-img' : e.kind === 'idea' ? '.mh-idea u' : '.mh-site .mh-slot')); B = box($('.mh-ad .mh-slot'));
    const n = W < 480 ? e.m : e.n; if (e.N !== n || e.from !== e.a) sample(e, n);
  }
  function prep(c, s) { c.setTransform(D, 0, 0, D, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${s * 1.25}px ui-monospace, Menlo, Consolas, monospace`; }
  /* a landed piece */
  function tile(c, p, R, N, bit, src) {
    const s = R.w / N, v = R.h / N, x = R.x + p.x * s, y = R.y + p.y * v, cx = x + s / 2, cy = y + v / 2, col = src ? p.from : p.to;
    if (bit === 'letter') { c.fillStyle = p.lo; c.fillRect(x, y, s + .6, v + .6); c.fillStyle = p.hi; c.fillText(p.ch, cx, cy); return; }
    c.fillStyle = bit === 'ball' && !src ? p.lo : col; c.fillRect(x, y, s + .6, v + .6);
    if (bit === 'ball') { c.fillStyle = col; c.beginPath(); c.arc(cx, cy, s * .54, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.26)'; c.beginPath(); c.arc(cx - s * .15, cy - s * .17, s * .17, 0, 7); c.fill(); }
    if (bit === 'dot') { c.fillStyle = 'rgba(29,26,43,.42)'; c.beginPath(); c.arc(cx, cy, s * (.14 + (1 - p.l) * .3), 0, 7); c.fill(); }
  }
  /* a flying piece */
  function fly(c, p, x, y, s, bit, u) {
    c.fillStyle = bit === 'letter' ? (u < .35 ? '#15172B' : p.hi) : u < .45 ? p.from : p.to;
    if (bit === 'square') c.fillRect(x - s * .42, y - s * .42, s * .84, s * .84);
    else if (bit === 'letter') c.fillText(p.ch, x, y);
    else { c.beginPath(); c.arc(x, y, s * (bit === 'ball' ? .5 : .36), 0, 7); c.fill(); if (bit === 'ball') { c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x - s * .14, y - s * .16, s * .15, 0, 7); c.fill(); } }
  }

  const SWEEP = 1.25, FLY = 1.05;
  let k = 0, t0 = 0, mode = '', auto = true, raf = 0, seen = true, playing = false, rows = 0, done, gone, tm;
  const times = e => { const s = e.kind === 'idea' ? 2.1 : e.kind === 'site' ? 1.3 : .9; return { scan: s, land: s + SWEEP + FLY + .45, clear: s + SWEEP + FLY + .95, end: s + SWEEP + FLY + 1.65, hold: s + SWEEP + FLY + (e.kind === 'idea' ? 5.4 : e.kind === 'site' ? 6.7 : 6) }; };
  const start = p => tm.scan + .1 + p.y / EX[k].N * SWEEP + p.s * .28;
  function setMode(n) { if (mode === n) return; mode = n; for (let i = 1; i < 4; i++) stage.classList.toggle('s' + i, i <= n); }
  const play = () => { playing = true; if (EX[k].kind === 'idea') still.classList.add('drift'); else film.play().catch(() => {}); };
  const reveal = on => { const e = EX[k]; film.style.visibility = on && e.kind !== 'idea' ? 'visible' : 'hidden'; still.style.visibility = on && e.kind === 'idea' ? 'visible' : 'hidden'; };
  function clearAll() { for (const [c, el] of [[g, cv], [lg, layer]]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height); } }
  let ask = 0, pausedAt = 0;
  function show(i) {
    const id = ++ask; k = i; tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
    load(EX[i]).then(() => { if (id === ask) begin(i); need(source(EX[(i + 1) % EX.length])); need(EX[(i + 1) % EX.length].out); });
  }
  function begin(i) {
    const e = EX[i]; tm = times(e); playing = false; rows = 0;
    stage.dataset.kind = e.kind; stage.style.setProperty('--hue', e.hue); film.pause(); still.classList.remove('drift');
    $('.mh-bar span').textContent = e.url; $('.mh-who b').textContent = e.name; $('.mh-who i').textContent = e.name[0]; $('.mh-foot b').textContent = e.ad; $('.mh-foot span').textContent = e.cta; typed.textContent = '';
    if (e.kind === 'site') page.src = e.a.src; else if (e.kind === 'photo') { photo.src = e.a.src; $('.mh-txt b').textContent = e.site; }
    if (e.kind === 'idea') still.src = e.b.src; else { film.poster = e.b.src; film.src = DIR + e.out + '.mp4'; film.preload = 'auto'; }
    place(e); done = new Uint8Array(e.N * e.N); gone = new Uint8Array(e.N * e.N);
    reveal(false); clearAll(); setMode(0); pausedAt = 0; t0 = performance.now(); if (calm.matches) rest(); else { if (!seen) pause(); wake(); }
  }
  function rest() { clearAll(); typed.textContent = IDEA; reveal(true); setMode(3); if (!calm.matches) play(); }
  const wipe = (p, R, N) => { const s = R.w / N, v = R.h / N; lg.clearRect(R.x + p.x * s - .4, R.y + p.y * v - .4, s + 1.2, v + 1.2); };
  function frame(now) {
    raf = 0; if (!seen || document.hidden || calm.matches || !tm) return;
    const e = EX[k]; if (!e.bits || stage.dataset.kind !== e.kind || $('.mh-who b').textContent !== e.name) return; const N = e.N, bits = e.bits, t = (now - t0) / 1000;
    if (t > tm.hold && auto) return show((k + 1) % EX.length);
    if (t > tm.end + .2 && playing) { setMode(3); if (auto) raf = requestAnimationFrame(frame); return; }
    setMode(t < .08 ? 0 : t < tm.land ? 1 : t < tm.end ? 2 : 3);
    if (e.kind === 'idea') { const n = Math.min(IDEA.length, Math.max(0, Math.floor((t - .25) / 1.6 * IDEA.length))); if (typed.textContent.length !== n) typed.textContent = IDEA.slice(0, n); }
    if (t >= tm.scan) {
      const scan = (t - tm.scan) / SWEEP, sa = A.w / N, sb = B.w / N; prep(lg, sb);
      if (e.kind !== 'idea') { const upto = Math.min(N, Math.floor(scan * N)); for (let i = rows * N; i < upto * N; i++) tile(lg, bits[i], A, N, e.bit, true); rows = Math.max(rows, upto); }
      if (t < tm.land) { for (let i = 0; i < bits.length; i++) if (!done[i] && t >= start(bits[i]) + FLY) { done[i] = 1; tile(lg, bits[i], B, N, e.bit); } }
      else if (done[0] !== 2) { for (let i = 0; i < bits.length; i++) if (!done[i]) tile(lg, bits[i], B, N, e.bit); done.fill(2); reveal(true); }
      if (t >= tm.clear) {
        if (!playing) play();
        const c = (t - tm.clear) / (tm.end - tm.clear);
        for (let i = 0; i < bits.length; i++) { const p = bits[i]; if (!gone[i] && c > p.s * .55 + (1 - p.y / N) * .4) { gone[i] = 1; wipe(p, B, N); if (e.kind !== 'idea') wipe(p, A, N); } }
        if (c >= 1) lg.clearRect(0, 0, W, H);
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(layer, 0, 0);
      if (t < tm.land) {
        prep(g, sb); const R = A, idea = e.kind === 'idea';
        if (scan < 1) { g.fillStyle = idea ? '#2B3FE0' : '#fff'; g.fillRect(R.x - 5, R.y + scan * R.h, R.w + 10, 2); }
        for (let i = 0; i < bits.length; i++) {
          if (done[i]) continue; const p = bits[i]; let u = (t - start(p)) / FLY; if (u <= 0) continue; u = Math.min(1, u);
          u = u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
          const ax = idea ? A.x + p.q * A.w : A.x + (p.x + .5) * sa, ay = A.y + (p.y + .5) / N * A.h;
          const bx = B.x + (p.x + .5) * sb, by = B.y + (p.y + .5) * sb, arc = Math.sin(u * Math.PI);
          fly(g, p, ax + (bx - ax) * u + arc * (p.s - .35) * W * .13, ay + (by - ay) * u - arc * (.05 + p.q * .13) * H, idea ? sb : sa + (sb - sa) * u, e.bit, u);
        }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); }
  tabs.forEach((b, i) => b.addEventListener('click', () => { auto = false; show(i); }));
  const pause = () => { film.pause(); if (!pausedAt) pausedAt = performance.now(); };
  const resume = () => { if (!W) return; if (pausedAt) { t0 += performance.now() - pausedAt; pausedAt = 0; } if (playing) play(); wake(); };
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : seen && resume());
  let rz;
  measure(); show(0);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? resume() : pause(); }).observe(stage);
  new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (stage.clientWidth === W && stage.clientHeight === H) return; measure(); show(k); }, 120); }).observe(stage);
  calm.addEventListener('change', () => show(k));
})();

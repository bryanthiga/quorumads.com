{
  const panel = document.querySelector(".brand-panel");
  const canvas = panel.querySelector(".pixel-mark");
  const replay = panel.querySelector(".mark-replay");
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const size = canvas.width;
    const step = 9;
    const center = {x: 273, y: 266};
    const tail = {x: 389, y: 381};
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = {x: center.x, y: center.y, strength: 0, active: false};
    const position = {x: 0, y: 0};
    const characters = "·+×░▒▓";
    const pixels = [];
    const dust = [];
    let show = true;
    let started = performance.now();
    let raf = 0;
    let lastFrame = 0;
    let paletteShift = 0;
    let burstAt = -Infinity;

    // Index-based values preserve the grain across frames and animation replays.
    function grain(n) {
      const wave = Math.sin(n * 91.937) * 43758.5453;
      return wave - Math.floor(wave);
    }

    function distanceToTail(x, y) {
      const dx = tail.x - center.x;
      const dy = tail.y - center.y;
      const along = Math.max(.65, Math.min(1.41, ((x - center.x) * dx + (y - center.y) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(x - center.x - dx * along, y - center.y - dy * along);
    }

    for (let y = step / 2; y < size; y += step) {
      for (let x = step / 2; x < size; x += step) {
        const seed = grain(x + y * 192);
        const radius = Math.hypot(x - center.x, y - center.y);
        const band = Math.min(radius - 110, 170 - radius);
        const stroke = Math.max(band, 24 - distanceToTail(x, y));
        const fleck = {x, y, seed, drift: grain(y + x * 23), glyph: Math.floor(grain(x * 8 + y * 71) * characters.length)};
        if (stroke > (seed - .3) * 8) {
          pixels.push({...fleck, inside: Math.max(0, Math.min(1, stroke / 24))});
        } else if (seed > .978 || (radius < 223 && seed > .918)) {
          dust.push(fleck);
        }
      }
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    function render(now) {
      const still = motion.matches;
      const time = still ? 3 : (now - started) / 1000;
      const sweepX = ((time % 4.8) / 4.8) * (size + 160) - 80;
      pointer.strength += ((pointer.active && !still ? 1 : 0) - pointer.strength) * .19;
      const followX = (pointer.x - center.x) * .21 * pointer.strength;
      const followY = (pointer.y - center.y) * .19 * pointer.strength;
      const floatX = Math.sin(time * 1.02) * 39 + Math.sin(time * .48) * 13;
      const floatY = Math.cos(time * .82) * 25;
      position.x = still ? 0 : position.x + (floatX + followX - position.x) * .13;
      position.y = still ? 0 : position.y + (floatY + followY - position.y) * .13;
      const hue = still ? 229 : 220 + Math.sin(time * .75) * 67 + paletteShift +
        (pointer.x - center.x) * .14 * pointer.strength;
      const burstAge = (now - burstAt) / 1000;
      const burst = still ? 0 : Math.exp(-burstAge * 3.8) * Math.min(1, burstAge * 32);

      ctx.clearRect(0, 0, size, size);
      const glowX = center.x + position.x;
      const glowY = center.y + position.y;
      const halo = ctx.createRadialGradient(glowX, glowY, 12, glowX, glowY, 245);
      halo.addColorStop(0, `hsla(${hue}, 100%, 67%, .28)`);
      halo.addColorStop(.58, `hsla(${hue + 25}, 100%, 59%, .18)`);
      halo.addColorStop(1, `hsla(${hue + 25}, 100%, 55%, 0)`);
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);

      ctx.font = "8px ui-monospace, Menlo, monospace";
      ctx.fillStyle = `hsl(${hue}, 100%, 80%)`;
      for (const dot of dust) {
        const drift = Math.sin(time * 1.2 + dot.seed * 55) * 5;
        ctx.globalAlpha = .14 + dot.drift * .27 + Math.max(0, 1 - Math.abs(dot.x - sweepX) / 42) * .33;
        ctx.fillText(characters[dot.glyph % 3], dot.x + drift, dot.y - drift * .5);
      }

      ctx.font = "10px ui-monospace, Menlo, monospace";
      const edge = `hsl(${hue - 15}, 100%, 69%)`;
      const core = `hsl(${hue + 17}, 100%, 87%)`;
      const shade = `hsl(${hue - 12}, 95%, 76%)`;
      const highlight = `hsl(${hue + 25}, 100%, 96%)`;
      for (const point of pixels) {
        const ramp = Math.min(1, Math.max(0, (time - point.x / size * .46 - point.seed * .15) * 2.05));
        const settle = (1 - ramp) ** 3;
        const light = Math.max(0, 1 - Math.abs(point.x - sweepX) / 83);
        const outward = burst * (.05 + point.drift * .42);
        let x = point.x + position.x + (point.seed - .5) * 155 * settle + (point.x - center.x) * outward;
        let y = point.y + position.y + (point.drift - .5) * 120 * settle + (point.y - center.y) * outward;
        const fromX = x - pointer.x;
        const fromY = y - pointer.y;
        const distance = Math.hypot(fromX, fromY);
        if (distance > 0 && distance < 108) {
          const push = (1 - distance / 108) ** 2 * 52 * pointer.strength;
          x += fromX / distance * push;
          y += fromY / distance * push;
        }
        ctx.fillStyle = light > .50 ? highlight : point.inside < .22 ? edge : point.seed > .27 ? core : shade;
        ctx.globalAlpha = Math.min(1, (.46 + point.inside * .40 + point.seed * .25 + light * .30) * (.14 + ramp * .86));
        const glyph = point.inside > .52 && point.glyph < 2 ? characters[point.glyph + 3] : characters[point.glyph];
        ctx.fillText(glyph, x, y);
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      raf = 0;
      if (!show || document.hidden || motion.matches) return;
      if (now - lastFrame >= 31) {
        render(now);
        lastFrame = now;
      }
      raf = requestAnimationFrame(frame);
    }

    function sync() {
      replay.hidden = motion.matches;
      if (!show || document.hidden || motion.matches) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        if (motion.matches) {
          pointer.active = false;
          pointer.strength = 0;
          render(performance.now());
        }
      } else if (!raf) {
        raf = requestAnimationFrame(frame);
      }
    }

    function locatePointer(event) {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.max(rect.width, rect.height) / size;
      pointer.x = (event.clientX - rect.left + (size * scale - rect.width) / 2) / scale;
      pointer.y = (event.clientY - rect.top + (size * scale - rect.height) / 2) / scale;
    }

    function shiftColor() {
      paletteShift = (paletteShift + 81) % 360;
      burstAt = performance.now();
      sync();
    }

    canvas.addEventListener("pointermove", (event) => {
      if (motion.matches || event.pointerType === "touch") return;
      locatePointer(event);
      pointer.active = true;
    });
    canvas.addEventListener("pointerleave", () => { pointer.active = false; });
    canvas.addEventListener("click", (event) => {
      if (motion.matches) return;
      locatePointer(event);
      shiftColor();
    });
    replay.addEventListener("click", () => {
      pointer.active = false;
      shiftColor();
      started = performance.now();
    });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    const observer = new IntersectionObserver(([entry]) => {
      show = entry.isIntersecting;
      sync();
    });
    observer.observe(panel);
    render(performance.now());
    panel.classList.add("is-rendered");
    sync();
  }
}

/* Koding Tree — procedural 3D tree engine (no dependencies; canvas 2D + 3D maths)
   Styled after the Koding Tree logo: dark twisted trunk, flared roots, round canopy of broad green leaves.
   • Real 3D: drag to rotate (with inertia), perspective, depth-sorted branches + leaves
   • Labels hang from the canopy (skills) and below the roots (training pillars) and never overlap
   • Grows over time or with scroll · data pulses travel up the branches · falling leaves
   • themes: 'dark' (hero / sticky stage) and 'light' (page headers)
   Progressive enhancement. Honors prefers-reduced-motion. */
(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
  const mul = (a, s) => ({ x: a.x * s, y: a.y * s, z: a.z * s });
  const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
  const norm = a => { const l = Math.hypot(a.x, a.y, a.z) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) });

  // soft glow sprites (pulses, root tips)
  const sprites = {};
  function sprite(rgb) {
    if (sprites[rgb]) return sprites[rgb];
    const c = document.createElement('canvas'); c.width = c.height = 48;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.22, `rgba(${rgb},.75)`);
    gr.addColorStop(0.55, `rgba(${rgb},.18)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
    return (sprites[rgb] = c);
  }

  // palette taken from the logo: fresh greens, deep greens, a touch of lime
  const LEAF_PAL = [[92, 184, 92], [67, 160, 71], [46, 125, 50], [129, 199, 132], [139, 195, 74], [56, 142, 60], [102, 187, 106]];
  const ROOT_CHIP = '190,242,100';
  const LEAF_CHIP = '134,239,172';
  const PALETTE = {
    dark: { trunk: [52, 48, 44], twig: [118, 104, 88], root: [66, 60, 52], rim: '200,245,210', rimA: 0.2, boost: 1.08 },
    light: { trunk: [30, 29, 27], twig: [74, 63, 52], root: [44, 41, 37], rim: null, rimA: 0, boost: 1 }
  };


  // pre-rendered leaf bitmaps: colour x shade buckets (drawn once, reused for every leaf)
  const leafCache = {};
  function leafSprite(ci, shade) {
    const sb = clamp(Math.round((shade - 0.55) / 0.78 * 7), 0, 7), key = ci * 8 + sb;
    if (leafCache[key]) return leafCache[key];
    const sh = 0.55 + (sb / 7) * 0.78, rgb = LEAF_PAL[ci];
    const cv = document.createElement('canvas'); cv.width = 84; cv.height = 112;
    const g = cv.getContext('2d'); g.translate(42, 108);
    const L = 100, W = 50;
    g.fillStyle = `rgb(${Math.min(255, rgb[0] * sh) | 0},${Math.min(255, rgb[1] * sh) | 0},${Math.min(255, rgb[2] * sh) | 0})`;
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(W, -L * 0.18, W * 0.95, -L * 0.62, 0, -L);
    g.bezierCurveTo(-W * 0.95, -L * 0.62, -W, -L * 0.18, 0, 0);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.14)';
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(W, -L * 0.18, W * 0.95, -L * 0.62, 0, -L); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,45,12,.4)'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.88); g.stroke();
    return (leafCache[key] = cv);
  }

  class Tree3D {
    constructor(canvas, opts = {}) {
      this.c = canvas;
      this.ctx = canvas.getContext('2d');
      this.o = Object.assign({
        depth: window.innerWidth < 700 ? 5 : 6, seed: 11, labels: [], rootLabels: [],
        auto: 0.22, falling: 18, pulses: 6, theme: 'dark', interactive: true
      }, opts);
      this.pal = PALETTE[this.o.theme] || PALETTE.dark;
      this.g = 0; this.yaw = 0.7; this.vel = 0; this.pitch = 0.2; this.pitchT = 0.2;
      this.dragging = false; this.visible = true; this.time = 0; this.last = 0; this.dpr = 1;
      this.build();
      this.bind();
      this.resize();
      if (reduce) { this.g = 1; this.draw(); }
      else requestAnimationFrame(t => { this.last = t; this.loop(t); });
    }

    /* ---------- procedural geometry ---------- */
    build() {
      const rng = mulberry(this.o.seed), D = this.o.depth;
      const CANOPY = { x: 0, y: 2.7, z: 0 }, DOME = 2.15;
      this.br = []; this.leaves = [];
      const startOf = d => 0.06 + d * (0.66 / (D + 1));
      const randPerp = dir => {
        const r = norm({ x: rng() - 0.5, y: rng() - 0.5, z: rng() - 0.5 });
        return norm(cross(dir, r));
      };
      const tubeLen = pts => { let l = 0; for (let i = 1; i < pts.length; i++) l += dist(pts[i - 1], pts[i]); return l; };

      const addBranch = (pts, d, th, par, root, tEnd) => {
        const b = {
          pts, s: pts[0], e: pts[pts.length - 1], d, th, par, root, len: tubeLen(pts),
          t0: (root ? d * 0.07 : (tEnd || startOf(d))) + rng() * 0.016,
          dur: root ? 0.22 : (d === 0 ? 0.26 : 0.15 + (D - d) * 0.012)
        };
        return this.br.push(b) - 1;
      };

      // a curved bough growing from `s` along `dir`; children continue along its end tangent
      const bough = (s, dir, len, d, th, par, root) => {
        const curl = (0.1 + rng() * 0.22) * len, perp = randPerp(dir);
        const e0 = add(s, mul(dir, len));
        const c = add(mix(s, e0, 0.5), mul(perp, curl));
        const n = d <= 1 ? 9 : d <= 3 ? 6 : d <= 4 ? 4 : 2, pts = [];
        for (let i = 0; i <= n; i++) {
          const t = i / n, a = (1 - t) * (1 - t), b2 = 2 * (1 - t) * t, c2 = t * t;
          pts.push({ x: a * s.x + b2 * c.x + c2 * e0.x, y: a * s.y + b2 * c.y + c2 * e0.y, z: a * s.z + b2 * c.z + c2 * e0.z });
        }
        const idx = addBranch(pts, d, th, par, root);
        const e = pts[n], endDir = norm(sub(e, pts[n - 1]));
        const maxD = root ? 3 : D;

        if (d < maxD) {
          const kids = root ? 2 : (d <= 1 ? 3 : 2);
          const p1 = norm(cross(endDir, Math.abs(endDir.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 }));
          const p2 = cross(endDir, p1), phi0 = rng() * TAU;
          for (let i = 0; i < kids; i++) {
            const phi = phi0 + (i / kids) * TAU + (rng() - 0.5) * 0.7;
            const theta = root ? 0.5 + rng() * 0.4 : (d === 0 ? 0.85 + rng() * 0.3 : 0.4 + rng() * 0.45);
            let nd = add(mul(endDir, Math.cos(theta)), mul(add(mul(p1, Math.cos(phi)), mul(p2, Math.sin(phi))), Math.sin(theta)));
            if (!root) {
              nd.y += d <= 1 ? 0.18 : 0.06;
              const dc = dist(e, CANOPY);                       // pull wandering twigs back so the crown stays round
              if (d >= 2 && dc > DOME) nd = add(nd, mul(norm(sub(CANOPY, e)), (dc - DOME) * 0.55));
            } else { nd.y -= 0.12; }
            bough(e, norm(nd), len * (root ? 0.72 : d === 0 ? 0.72 : 0.74 + rng() * 0.05), d + 1, th * (root ? 0.66 : 0.64), idx, root);
          }
        } else if (!root) {
          // leaves at the very tips (broad, logo-like)
          const count = rng() < 0.85 ? 1 : 0;
          for (let i = 0; i < count; i++) this.addLeaf(rng, e, endDir, idx, 0.74 + rng() * 0.2, CANOPY);
        }
        if (!root && d === D - 1 && rng() < 0.72) this.addLeaf(rng, mix(pts[n - 1], e, 0.7), endDir, idx, 0.7 + rng() * 0.2, CANOPY);
        if (!root && d === D - 2 && rng() < 0.42) this.addLeaf(rng, e, endDir, idx, 0.68 + rng() * 0.18, CANOPY);
      };

      // trunk: three twisting strands (like the logo) that flare at the base and part into boughs
      for (let i = 0; i < 3; i++) {
        const a0 = (i / 3) * TAU + rng() * 0.35, N = 16, pts = [];
        for (let k = 0; k <= N; k++) {
          const t = k / N, r = 0.4 * Math.pow(1 - t, 1.6) + 0.08 * Math.sin(Math.PI * t) + 0.06, a = a0 + t * 2.5;
          pts.push({ x: Math.cos(a) * r, y: 0.04 + t * 1.5, z: Math.sin(a) * r });
        }
        const idx = addBranch(pts, 0, 0.3, -1, false, 0.06);
        const e = pts[N], tan = norm(sub(e, pts[N - 1])), out = norm({ x: e.x, y: 0, z: e.z });
        for (let j = 0; j < 3; j++) {
          const az = (j - 1) * 0.95 + (rng() - 0.5) * 0.5;
          const ca = Math.cos(az), sa = Math.sin(az);
          const outR = { x: out.x * ca - out.z * sa, y: 0, z: out.x * sa + out.z * ca };
          const nd = norm(add(add(mul(tan, 0.55), mul(outR, 0.9)), { x: 0, y: 0.5 + rng() * 0.3, z: 0 }));
          bough(e, nd, 1.1 + rng() * 0.15, 1, 0.2, idx, false);
        }
      }
      // roots: wide, flared and mostly horizontal, like the logo
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + rng() * 0.4;
        const dir = norm({ x: Math.cos(a) * 0.95, y: -0.2 - rng() * 0.18, z: Math.sin(a) * 0.95 });
        bough(add({ x: 0, y: 0.1, z: 0 }, { x: Math.cos(a) * 0.12, y: 0, z: Math.sin(a) * 0.12 }), dir, 0.95 + rng() * 0.3, 0, 0.17, -1, true);
      }

      // bounds for auto-fit
      let minY = 0, maxY = 0, maxR = 0;
      this.br.forEach(b => b.pts.forEach(p => { minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); maxR = Math.max(maxR, Math.hypot(p.x, p.z)); }));
      this.leaves.forEach(l => { maxY = Math.max(maxY, l.p.y + l.L); maxR = Math.max(maxR, Math.hypot(l.p.x, l.p.z) + l.L * 0.5); });
      this.minY = minY; this.maxY = maxY; this.maxR = Math.max(maxR, 1.8);

      // skill labels: one leaf per angular bin, preferring the outer crown
      const labels = this.o.labels;
      this.chips = [];
      if (labels.length) {
        const bins = labels.length, best = new Array(bins).fill(null);
        this.leaves.forEach(l => {
          const bi = Math.floor(((Math.atan2(l.p.z, l.p.x) + Math.PI) / TAU) * bins) % bins;
          const score = Math.hypot(l.p.x, l.p.z) * 0.9 + l.p.y * 0.25 + (rng() - 0.5) * 0.7;
          if (!best[bi] || score > best[bi].score) best[bi] = { l, score };
        });
        best.forEach((b, i) => { if (b) { b.l.lab = true; b.l.L *= 1.35; b.l.t0 = 0.86 + i * 0.01; this.chips.push({ label: labels[i], leaf: b.l, off: 0, key: i }); } });
      }
      // root labels: the lowest / widest root tip in each angular bin
      this.rootChips = [];
      const rl = this.o.rootLabels;
      if (rl.length) {
        const bins = rl.length, best = new Array(bins).fill(null);
        this.br.forEach(b => {
          if (!b.root || b.d !== 3) return;
          const bi = Math.floor(((Math.atan2(b.e.z, b.e.x) + Math.PI) / TAU) * bins) % bins;
          const sc = Math.hypot(b.e.x, b.e.z) - b.e.y * 0.4;
          if (!best[bi] || sc > best[bi].sc) best[bi] = { b, sc };
        });
        best.forEach((x, i) => { if (x) this.rootChips.push({ label: rl[i], p: x.b.e, t0: 0.3 + i * 0.025, ph: i * 1.7, off: 0, key: i }); });
      }

      // pulse paths (root -> tip) and falling leaves
      this.paths = [];
      const tips = this.br.map((b, i) => (b.d === D && !b.root ? i : -1)).filter(i => i >= 0);
      for (let i = 0; i < 40 && tips.length; i++) {
        const chain = []; let k = tips[(rng() * tips.length) | 0];
        while (k >= 0) { chain.unshift(k); k = this.br[k].par; }
        this.paths.push(chain);
      }
      this.pulses = Array.from({ length: this.o.theme === 'dark' ? this.o.pulses : 0 }, (_, i) => this.newPulse(i / this.o.pulses));
      this.fall = Array.from({ length: this.o.falling }, () => this.newFall(true));
      this.rng = rng;
    }
    addLeaf(rng, p, dir, par, t0Base, canopy) {
      const out = norm(sub(p, canopy));
      const u = norm(add(add(mul(dir, 0.45), mul(out, 0.7)), norm({ x: rng() - 0.5, y: rng() - 0.35, z: rng() - 0.5 })));
      const n = norm(cross(u, norm({ x: rng() - 0.5, y: rng() - 0.5, z: rng() - 0.5 })));
      this.leaves.push({ p, u, n, par, L: 0.46 + rng() * 0.28, t0: t0Base + rng() * 0.2, ph: rng() * TAU, ci: (rng() * LEAF_PAL.length) | 0, lab: false });
    }
    newPulse(t0 = 0) { return { path: this.paths[(Math.random() * this.paths.length) | 0] || [], t: t0 * -1.5, speed: 0.32 + Math.random() * 0.22, c: Math.random() < 0.5 ? '167,243,208' : '134,239,172' }; }
    newFall(initial) {
      const l = this.leaves[(Math.random() * this.leaves.length) | 0];
      const p = l ? l.p : { x: 0, y: 3, z: 0 };
      return { x: p.x, y: initial ? Math.random() * p.y : p.y, z: p.z, vy: 0.16 + Math.random() * 0.2, ph: Math.random() * TAU, sz: 0.1 + Math.random() * 0.08, ci: (Math.random() * LEAF_PAL.length) | 0, rot: Math.random() * TAU };
    }
    posOn(b, f) {
      const n = b.pts.length - 1, x = clamp(f, 0, 1) * n, i = Math.min(n - 1, Math.floor(x));
      return mix(b.pts[i], b.pts[i + 1], x - i);
    }

    /* ---------- events / sizing ---------- */
    bind() {
      const c = this.c;
      if (this.o.interactive) {
        c.style.touchAction = 'pan-y';
        let lx = 0;
        c.addEventListener('pointerdown', e => { this.dragging = true; lx = e.clientX; this.vel = 0; c.setPointerCapture(e.pointerId); c.classList.add('grabbing'); });
        c.addEventListener('pointermove', e => {
          const r = c.getBoundingClientRect();
          this.pitchT = 0.2 + ((e.clientY - r.top) / r.height - 0.5) * 0.22;
          if (!this.dragging) return;
          const dx = e.clientX - lx; lx = e.clientX;
          this.yaw += dx * 0.009; this.vel = dx * 0.55;
          if (reduce) this.draw();
        });
        const up = () => { this.dragging = false; c.classList.remove('grabbing'); };
        c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
        c.addEventListener('pointerleave', () => { this.pitchT = 0.2; });
      }
      if ('ResizeObserver' in window) new ResizeObserver(() => this.resize()).observe(c);
      else window.addEventListener('resize', () => this.resize());
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { this.visible = es[0].isIntersecting; }).observe(c);
    }
    resize() {
      const r = this.c.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      this.w = Math.max(10, r.width); this.h = Math.max(10, r.height);
      this.c.width = Math.round(this.w * this.dpr); this.c.height = Math.round(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const H = this.maxY - this.minY, rootPad = this.o.rootLabels.length > 0, labelPad = this.o.labels.length > 0;
      this.U = Math.min(this.h / (H * (rootPad ? 1.36 : labelPad ? 1.28 : 1.06)), this.w / (this.maxR * 2 * (labelPad ? 1.2 : 1.05))) * 0.9;
      this.cy0 = (this.maxY + this.minY) / 2 - H * (rootPad ? 0.08 : 0.02);
      if (reduce) this.draw();
    }

    /* ---------- animation ---------- */
    loop(t) {
      const el = (t - this.last) / 1000;
      const idle = this.g >= 0.999 && !this.dragging && Math.abs(this.vel) < 0.05;
      if (!idle || el >= 0.031) {                       // idle trees render at ~30fps, growing/dragging at full rate
        const dt = Math.min(0.05, el); this.last = t;
        if (this.visible) { this.step(dt); this.draw(); }
      }
      requestAnimationFrame(tt => this.loop(tt));
    }
    step(dt) {
      this.time += dt;
      if (this.onFrame) this.onFrame(dt);
      if (!this.dragging) { this.yaw += (this.o.auto + this.vel) * dt; this.vel *= 0.94; }
      this.pitch += (this.pitchT - this.pitch) * 0.06;
      if (this.g > 0.93) {
        this.pulses.forEach((p, i) => { p.t += dt * p.speed; if (p.t > 1.15) this.pulses[i] = this.newPulse(0); });
        this.fall.forEach((f, i) => {
          f.y -= f.vy * dt; f.x += Math.sin(this.time * 1.3 + f.ph) * 0.12 * dt; f.z += Math.cos(this.time * 1.1 + f.ph) * 0.1 * dt; f.rot += dt * 1.4;
          if (f.y < -0.05) this.fall[i] = this.newFall(false);
        });
      }
    }
    proj(p) {
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
      const x = p.x * cy - p.z * sy, z = p.x * sy + p.z * cy, y = p.y - this.cy0;
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const y2 = y * cp - z * sp, z2 = y * sp + z * cp;
      const f = 12 / (12 - z2);
      return { x: this.w / 2 + x * f * this.U, y: this.h / 2 - y2 * f * this.U, z: z2, f };
    }
    viewZ(v) { // z component of a direction vector in view space (for leaf facing)
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      return v.y * sp + (v.x * sy + v.z * cy) * cp;
    }

    /* a single broad, pointed leaf (pre-rendered sprites keep this fast): base at (x,y), tip along `ang` */
    leaf(x, y, L, wf, ang, ci, shade, alpha) {
      const ctx = this.ctx, d = this.dpr, c = Math.cos(ang), s = Math.sin(ang), k = L / 100;
      const spr = leafSprite(ci, shade);
      ctx.setTransform(c * d * k * wf, s * d * k * wf, -s * d * k, c * d * k, x * d, y * d);
      if (alpha !== 1) ctx.globalAlpha = alpha;
      ctx.drawImage(spr, -42, -108);
      ctx.setTransform(d, 0, 0, d, 0, 0);               // always return to the base transform
      if (alpha !== 1) ctx.globalAlpha = 1;
    }

    draw() {
      const ctx = this.ctx, g = this.g, R = this.maxR, dark = this.o.theme === 'dark', pal = this.pal;
      ctx.clearRect(0, 0, this.w, this.h);

      // aura + ground
      const base = this.proj({ x: 0, y: 0, z: 0 });
      if (dark) {
        const cc = this.proj({ x: 0, y: 2.6, z: 0 }), ar = this.U * 3.1;
        const ag = ctx.createRadialGradient(cc.x, cc.y, 0, cc.x, cc.y, ar);
        ag.addColorStop(0, 'rgba(220,252,231,.17)'); ag.addColorStop(0.6, 'rgba(167,243,208,.06)'); ag.addColorStop(1, 'rgba(167,243,208,0)');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cc.x, cc.y, ar, 0, TAU); ctx.fill();
      }
      const gg = ctx.createRadialGradient(base.x, base.y, 0, base.x, base.y, this.U * R * 0.95);
      gg.addColorStop(0, dark ? 'rgba(34,197,94,.24)' : 'rgba(22,163,74,.16)'); gg.addColorStop(1, 'rgba(34,197,94,0)');
      ctx.save(); ctx.translate(base.x, base.y); ctx.scale(1, 0.34); ctx.translate(-base.x, -base.y);
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(base.x, base.y, this.U * R * 0.95, 0, TAU); ctx.fill(); ctx.restore();
      const ringK = easeOut(clamp(g * 3.2, 0, 1)), ringRGB = dark ? '134,239,172' : '22,163,74';
      ctx.lineWidth = 1;
      [0.45, 0.8, 1.0].forEach((k, ri) => {
        ctx.strokeStyle = `rgba(${ringRGB},${(0.2 - ri * 0.05) * ringK * (dark ? 1 : 0.8)})`;
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * TAU, rr = R * k * ringK;
          const p = this.proj({ x: Math.cos(a) * rr, y: 0, z: Math.sin(a) * rr });
          i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
      });
      ctx.strokeStyle = `rgba(${ringRGB},${0.1 * ringK})`;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU, p0 = this.proj({ x: 0, y: 0, z: 0 }), p1 = this.proj({ x: Math.cos(a) * R * ringK, y: 0, z: Math.sin(a) * R * ringK });
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }

      // limbs + leaves in one depth-sorted pass (far -> near); tiny twigs are batched into a few strokes
      const items = [], twigs = {};
      for (const b of this.br) {
        const k = clamp((g - b.t0) / b.dur, 0, 1); if (k <= 0) continue;
        const n = b.pts.length - 1, upto = easeOut(k) * n, i = Math.floor(upto), pts = [];
        for (let j = 0; j <= i && j <= n; j++) pts.push(this.proj(b.pts[j]));
        if (i < n) pts.push(this.proj(mix(b.pts[i], b.pts[i + 1], upto - i)));
        if (pts.length < 2) continue;
        const z = (pts[0].z + pts[pts.length - 1].z) / 2;
        if (!b.root && b.d >= 4) { const key = b.d * 2 + (z > 0 ? 1 : 0); (twigs[key] || (twigs[key] = [])).push({ b, pts }); continue; }
        items.push({ z, b, pts });
      }
      for (const l of this.leaves) {
        const lp = clamp((g - l.t0) / 0.13, 0, 1); if (lp <= 0) continue;
        const sw = Math.sin(this.time * 1.4 + l.ph) * 0.03, grow = easeOut(lp);
        const p0 = this.proj({ x: l.p.x + sw, y: l.p.y, z: l.p.z + sw });
        items.push({ z: p0.z + 0.04, l, p0, grow });
      }
      items.sort((a, b) => a.z - b.z);

      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const key in twigs) {
        const arr = twigs[key], d = Math.floor(key / 2), sh = (key % 2 ? 1 : 0.78), t = clamp(d / this.o.depth, 0, 1);
        const col = [lerp(pal.trunk[0], pal.twig[0], t), lerp(pal.trunk[1], pal.twig[1], t), lerp(pal.trunk[2], pal.twig[2], t)];
        let fsum = 0; arr.forEach(o => { fsum += o.pts[0].f; });
        ctx.strokeStyle = `rgb(${(col[0] * sh) | 0},${(col[1] * sh) | 0},${(col[2] * sh) | 0})`;
        ctx.lineWidth = Math.max(0.7, arr[0].b.th * this.U * (fsum / arr.length));
        ctx.beginPath();
        for (const o of arr) o.pts.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
      }

      const anchors = new Map();
      for (const it of items) {
        if (it.b) {
          const { b, pts } = it, shade = 0.7 + 0.3 * clamp((it.z / R + 1) / 2, 0, 1), t = clamp(b.d / this.o.depth, 0, 1);
          const col = b.root ? pal.root : [lerp(pal.trunk[0], pal.twig[0], t), lerp(pal.trunk[1], pal.twig[1], t), lerp(pal.trunk[2], pal.twig[2], t)];
          const rgb = `rgb(${(col[0] * shade) | 0},${(col[1] * shade) | 0},${(col[2] * shade) | 0})`;
          if (b.d <= 1) { // thick limbs: 3 tapered chunks, rim light + bark highlight (trunk strands only)
            const w0 = b.th * this.U, nseg = pts.length - 1, step = Math.max(1, Math.ceil(nseg / 3));
            for (let j = 0; j < nseg; j += step) {
              const e = Math.min(nseg, j + step), w = w0 * pts[j].f * (1 - 0.35 * (j / nseg));
              const path = () => { ctx.beginPath(); ctx.moveTo(pts[j].x, pts[j].y); for (let q = j + 1; q <= e; q++) ctx.lineTo(pts[q].x, pts[q].y); };
              if (pal.rim) { ctx.strokeStyle = `rgba(${pal.rim},${pal.rimA})`; ctx.lineWidth = w + 2.6; path(); ctx.stroke(); }
              ctx.strokeStyle = rgb; ctx.lineWidth = Math.max(1, w); path(); ctx.stroke();
              if (b.d === 0) { ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = Math.max(0.6, w * 0.22); ctx.save(); ctx.translate(-w * 0.18, -w * 0.12); path(); ctx.stroke(); ctx.restore(); }
            }
          } else {
            const w = Math.max(0.7, b.th * this.U * (pts[0].f + pts[pts.length - 1].f) / 2);
            if (pal.rim && b.d <= 2) { ctx.strokeStyle = `rgba(${pal.rim},${pal.rimA * 0.8})`; ctx.lineWidth = w + 2; ctx.beginPath(); pts.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
            ctx.strokeStyle = rgb; ctx.lineWidth = w; ctx.beginPath();
            pts.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
          }
        } else {
          const { l, p0, grow } = it;
          const sw = Math.sin(this.time * 1.4 + l.ph) * 0.03;
          const tip = this.proj({ x: l.p.x + l.u.x * l.L * grow + sw, y: l.p.y + l.u.y * l.L * grow, z: l.p.z + l.u.z * l.L * grow + sw });
          const dx = tip.x - p0.x, dy = tip.y - p0.y, lenPx = Math.max(5, Math.hypot(dx, dy) * 1.05);
          const ang = Math.atan2(dy, dx) + Math.PI / 2, nz = Math.abs(this.viewZ(l.n)), wf = 0.4 + 0.6 * nz;
          const depth01 = clamp((it.z / R + 1) / 2, 0, 1);
          const shade = (0.66 + 0.34 * depth01) * (0.88 + 0.22 * nz) * pal.boost;
          this.leaf(p0.x, p0.y, lenPx, wf, ang, l.ci, shade, 1);
          if (l.lab) anchors.set(l, { p: p0, lp: grow, depthK: 0.55 + 0.45 * depth01 });
        }
      }

      // glow items: data pulses + root tips + falling leaves
      ctx.globalCompositeOperation = 'lighter';
      if (g > 0.93) {
        for (const pu of this.pulses) {
          const path = pu.path; if (!path.length || pu.t < 0) continue;
          let tot = 0; for (const i of path) tot += this.br[i].len;
          let d = clamp(pu.t, 0, 1) * tot, pos = null;
          for (const i of path) { const b = this.br[i]; if (d <= b.len) { pos = this.posOn(b, d / b.len); break; } d -= b.len; }
          if (!pos) continue;
          const p = this.proj(pos), sz = 15 * p.f, fade = Math.min(1, (1.15 - pu.t) * 4);
          ctx.globalAlpha = 0.9 * fade; ctx.drawImage(sprite(pu.c), p.x - sz / 2, p.y - sz / 2, sz, sz);
        }
      }
      const rootQ = [];
      for (const r of this.rootChips) {
        const rp = clamp((g - r.t0) / 0.14, 0, 1); if (rp <= 0) continue;
        const p = this.proj(r.p), depthK = 0.6 + 0.4 * clamp((p.z / R + 1) / 2, 0, 1);
        if (dark) { const sz = 24 * p.f * easeOut(rp) * (this.U / 90); ctx.globalAlpha = clamp(depthK * (0.8 + 0.2 * Math.sin(this.time * 2 + r.ph)), 0, 1); ctx.drawImage(sprite(ROOT_CHIP), p.x - sz / 2, p.y - sz / 2, sz, sz); }
        rootQ.push({ r, p, rp, depthK });
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (g > 0.93) {
        for (const f of this.fall) {
          const p = this.proj(f), L = f.sz * p.f * this.U;
          this.leaf(p.x, p.y, L, 0.55 + 0.45 * Math.abs(Math.sin(f.rot * 0.8)), f.rot, f.ci, 0.9 * pal.boost, dark ? 0.85 : 0.7);
        }
      }

      // labels (collision-free, smoothly re-spaced while the tree turns)
      const leafQ = [];
      for (const ch of this.chips) { const a = anchors.get(ch.leaf); if (a) leafQ.push({ ch, p: a.p, lp: a.lp, depthK: a.depthK }); }
      this.drawChips(leafQ.map(q => ({ obj: q.ch, label: q.ch.label, p: q.p, a: easeOut(q.lp) * q.depthK, mono: true, rgb: LEAF_CHIP, bg: 'rgba(5,32,20,.88)', fg: '#ECFDF5', dir: -1 })));
      this.drawChips(rootQ.map(q => ({ obj: q.r, label: q.r.label, p: q.p, a: easeOut(q.rp) * q.depthK, mono: false, rgb: ROOT_CHIP, bg: 'rgba(5,32,20,.92)', fg: '#F7FEE7', dir: 1 })));
      ctx.globalAlpha = 1;
    }

    drawChips(list) {
      if (!list.length) return;
      const ctx = this.ctx, placed = [];
      for (const it of list) {
        const fs = clamp((it.mono ? 11.5 : 11) * it.p.f * (this.U / 100), 9, it.mono ? 14 : 13.5);
        ctx.font = it.mono ? `600 ${fs}px "JetBrains Mono", ui-monospace, monospace` : `600 ${fs}px "Inter", system-ui, sans-serif`;
        it.fs = fs; it.hh = fs * 1.95; it.ww = ctx.measureText(it.label).width + (it.mono ? fs * 2.4 : fs * 1.7);
        it.x = it.p.x - it.ww / 2;
        const baseY = it.dir < 0 ? it.p.y - it.hh - fs * 0.55 : it.p.y + fs * 0.9;
        let off = 0;
        for (let guard = 0; guard < 9; guard++) {
          const y = baseY + off;
          if (!placed.some(o => o.x < it.x + it.ww + 5 && o.x + o.ww + 5 > it.x && o.y < y + it.hh + 3 && o.y + o.hh + 3 > y)) break;
          off += it.dir * it.hh * 0.62;
        }
        it.obj.off += (off - it.obj.off) * 0.18;           // smooth, so chips glide instead of jumping
        it.y = baseY + it.obj.off;
        placed.push({ x: it.x, y: it.y, ww: it.ww, hh: it.hh });
      }
      for (const it of list) {
        const { x, y, ww, hh, fs, p } = it;
        ctx.font = it.mono ? `600 ${fs}px "JetBrains Mono", ui-monospace, monospace` : `600 ${fs}px "Inter", system-ui, sans-serif`;
        ctx.globalAlpha = clamp(it.a, 0, 1);
        ctx.strokeStyle = `rgba(${it.rgb},.38)`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, it.dir < 0 ? y + hh : y); ctx.stroke();
        ctx.fillStyle = it.bg; ctx.strokeStyle = `rgba(${it.rgb},.6)`;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, ww, hh, hh / 2) : ctx.rect(x, y, ww, hh); ctx.fill(); ctx.stroke();
        ctx.textBaseline = 'middle'; ctx.fillStyle = it.fg;
        if (it.mono) { ctx.fillStyle = `rgba(${it.rgb},1)`; ctx.beginPath(); ctx.arc(x + fs * 0.85, y + hh / 2, fs * 0.17, 0, TAU); ctx.fill(); ctx.fillStyle = it.fg; ctx.fillText(it.label, x + fs * 1.45, y + hh / 2 + 0.5); }
        else ctx.fillText(it.label, x + fs * 0.85, y + hh / 2 + 0.5);
      }
    }
  }

  const ROOT_LABELS = ['Real-time Projects', 'Resume Building', 'Weekly Industry Experts', 'Training from Scratch', 'Daily Presentations', 'Mock Interviews', 'Code Reviews', 'Weekly Assessments'];
  const SKILL_LABELS = ['Java Full Stack', 'Python Full Stack', 'Data Science', 'Data Analytics', 'Automation Testing', 'DevOps', 'Spring Boot', 'React', 'Git', 'Playwright', 'Gen AI'];

  /* ---------- hero tree: grows on load, replay on double-click ---------- */
  function initHero() {
    const c = document.querySelector('canvas[data-tree="hero"]'); if (!c) return;
    const tree = new Tree3D(c, { seed: 21, labels: SKILL_LABELS, rootLabels: ROOT_LABELS });
    c._tree = tree;
    if (reduce) return;
    let t0 = performance.now() + 900, dur = 6400;
    tree.onFrame = () => { tree.g = easeInOut(clamp((performance.now() - t0) / dur, 0, 1)); };
    c.addEventListener('dblclick', () => { t0 = performance.now(); });
  }

  /* ---------- scroll-grown tree in the "Your path" section ---------- */
  function initGrow() {
    const c = document.querySelector('canvas[data-tree="grow"]'); if (!c) return;
    const steps = Array.from(document.querySelectorAll('.gstep'));
    const bar = document.querySelector('.grow-meter i');
    const stage = document.querySelector('.grow-meter b');
    const title = document.querySelector('.grow-meter span');
    const tree = new Tree3D(c, { seed: 5, auto: 0.18, pulses: 5, falling: 14, rootLabels: ROOT_LABELS });
    let target = 0;
    const compute = () => {
      const col = document.querySelector('.grow-steps');
      const r = col.getBoundingClientRect(), vh = window.innerHeight;
      target = clamp((vh * 0.62 - r.top) / (r.height - vh * 0.05), 0, 1);
      const n = steps.filter((s, i) => target >= (i + 0.15) / steps.length).length;
      steps.forEach((s, i) => s.classList.toggle('on', i < n));
      if (stage) stage.textContent = `Stage ${String(Math.max(n, 1)).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
      if (title && steps[Math.max(n, 1) - 1]) title.textContent = steps[Math.max(n, 1) - 1].dataset.title;
      if (bar) bar.style.transform = `scaleX(${target})`;
      if (reduce) { tree.g = 1; tree.draw(); }
    };
    window.addEventListener('scroll', compute, { passive: true });
    window.addEventListener('resize', compute);
    compute();
    if (!reduce) tree.onFrame = () => { tree.g += (target - tree.g) * 0.06; if (Math.abs(target - tree.g) < 0.0008) tree.g = target; };
  }

  /* ---------- the same logo-style tree in every sub-page header ---------- */
  function initPageTrees() {
    document.querySelectorAll('.page-hero').forEach((hero, hi) => {
      if (hero.querySelector('.hero-tree')) return;
      const c = document.createElement('canvas');
      c.className = 'hero-tree'; c.setAttribute('aria-hidden', 'true');
      hero.appendChild(c);
      const tree = new Tree3D(c, { theme: 'light', seed: 21 + hi * 0, depth: window.innerWidth < 700 ? 5 : 6, auto: 0.14, pulses: 0, falling: 10, interactive: false });
      if (reduce) return;
      const t0 = performance.now() + 450, dur = 4600;
      tree.onFrame = () => { tree.g = easeInOut(clamp((performance.now() - t0) / dur, 0, 1)); };
    });
  }

  document.addEventListener('DOMContentLoaded', () => { initHero(); initGrow(); initPageTrees(); });
})();

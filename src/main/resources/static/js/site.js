/* Koding Tree — interaction & motion engine
   Progressive enhancement: the site works fully without this file. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  document.addEventListener('DOMContentLoaded', () => {
    initPageTransitions();
    initHeader();
    initMobileNav();
    initProgressAndToTop();
    initSplitHeadings();
    initReveal();
    initCounters();
    initFilters();
    initSyllabus();
    initRotator();
    initJourney();
    initForms();
    initButtons();
    if (!reduceMotion) {
      initParticles();
      if (finePointer) {
        initCursor();
        initTilt();
        initHeroPointer();
      }
    }
    if (finePointer) initSpotlightOnly();
  });

  /* ---------- Page transitions ---------- */
  function initPageTransitions() {
    return; // page-transition curtain removed: links now open instantly
    if (reduceMotion) return;
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(() => { location.href = a.href; }, 340);
    });
    // bfcache: make sure the curtain is gone when coming back
    window.addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('leaving'); });
  }

  /* ---------- Header: shadow, hide-on-scroll, sliding nav pill, active link ---------- */
  function initHeader() {
    const topbar = $('.topbar');
    const nav = $('.nav');
    const path = location.pathname;

    $$('.nav a').forEach(link => {
      const href = link.getAttribute('href');
      if (href === path || (href !== '/' && path.startsWith(href))) link.classList.add('active');
    });

    if (topbar) {
      let lastY = window.scrollY, ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          topbar.classList.toggle('scrolled', y > 12);
          const menuOpen = nav && nav.classList.contains('show');
          topbar.classList.toggle('hide', y > lastY && y > 320 && !menuOpen);
          lastY = y;
          ticking = false;
        });
      }, { passive: true });
    }

    if (nav && finePointer && window.innerWidth > 768) {
      const pill = document.createElement('span');
      pill.className = 'nav-pill';
      nav.prepend(pill);
      const move = el => {
        pill.style.left = (el.offsetLeft - 14) + 'px';
        pill.style.width = (el.offsetWidth + 28) + 'px';
        pill.classList.add('on');
      };
      $$('a', nav).forEach(a => {
        a.addEventListener('mouseenter', () => move(a));
      });
      nav.addEventListener('mouseleave', () => {
        const act = $('a.active', nav);
        act ? move(act) : pill.classList.remove('on');
      });
      const act = $('a.active', nav);
      if (act) setTimeout(() => move(act), 700);
    }
  }

  /* ---------- Mobile nav ---------- */
  function initMobileNav() {
    const nav = $('.nav');
    const btn = $('.mobile-menu');
    if (!nav || !btn) return;
    btn.removeAttribute('onclick');
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('show');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? '✕' : '☰';
    });
    $$('a', nav).forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('show');
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = '☰';
    }));
  }

  /* ---------- Scroll progress + back to top ---------- */
  function initProgressAndToTop() {
    const bar = $('.scroll-progress');
    const top = $('.to-top');
    if (top) top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    if (!bar && !top) return;
    let ticking = false;
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? clamp(window.scrollY / h, 0, 1) : 0;
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (top) {
        top.style.setProperty('--p', (p * 100).toFixed(1));
        top.classList.toggle('show', window.scrollY > 600);
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Split headline into animated words (keeps <em> styling) ---------- */
  function initSplitHeadings() {
    const targets = $$('.hero-copy h1, .page-hero h1');
    targets.forEach(h => {
      let i = 0;
      const walk = node => {
        Array.from(node.childNodes).forEach(child => {
          if (child.nodeType === 3) {
            const frag = document.createDocumentFragment();
            child.textContent.split(/(\s+)/).forEach(part => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
              const w = document.createElement('span');
              w.className = 'w';
              const inner = document.createElement('span');
              inner.style.setProperty('--i', i++);
              inner.textContent = part;
              w.appendChild(inner);
              frag.appendChild(w);
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1) {
            walk(child);
          }
        });
      };
      h.setAttribute('aria-label', h.textContent.trim());
      walk(h);
      h.classList.add('split');
      requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('in')));
    });
  }

  /* ---------- Scroll reveal with staggered children ---------- */
  function initReveal() {
    // Auto-stagger common grids
    $$('.course-grid, .feature-grid, .placement-grid, .faculty-grid, .syllabus-modules, .journey-track').forEach(grid => {
      grid.classList.add('stagger');
      Array.from(grid.children).forEach((c, i) => c.style.setProperty('--i', i));
    });
    $$('.stats .stat-item').forEach((el, i) => el.style.setProperty('--i', i));

    const items = $$('.reveal, .stagger, .stats');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach(el => el.classList.add('visible', 'in'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible', 'in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  }

  /* ---------- Count-up numbers (parses e.g. "16,000+", "100%") ---------- */
  function initCounters() {
    const els = $$('.stat-item b, .admin-stats article b');
    if (!els.length) return;
    const run = el => {
      const raw = el.textContent.trim();
      const m = raw.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      const [, pre, numStr, suf] = m;
      const target = parseFloat(numStr.replace(/,/g, ''));
      if (!isFinite(target)) return;
      const decimals = (numStr.split('.')[1] || '').length;
      const useComma = numStr.includes(',');
      const fmt = v => {
        const s = v.toFixed(decimals);
        return pre + (useComma ? Number(s).toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : s) + suf;
      };
      if (reduceMotion) return;
      const dur = 1800 + Math.min(1200, target * 0.02);
      let start = null;
      const tick = ts => {
        if (start === null) start = ts;
        const t = clamp((ts - start) / dur, 0, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = fmt(target * eased);
        if (t < 1) requestAnimationFrame(tick); else el.textContent = raw;
      };
      el.textContent = fmt(0);
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
    }), { threshold: 0.6 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Course filter (animated) ---------- */
  function initFilters() {
    const pills = $$('.filter-pill');
    const cards = $$('.course-card[data-category]');
    if (!pills.length || !cards.length) return;
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const filter = pill.dataset.filter;
        let n = 0;
        cards.forEach(card => {
          const t = (card.dataset.category || '').toLowerCase();
          let show = true;
          if (filter === 'fullstack') show = t.includes('full stack') || t.includes('java') || t.includes('python');
          else if (filter === 'testing') show = t.includes('testing') || t.includes('selenium') || t.includes('playwright') || t.includes('rest assured');
          card.classList.remove('pop');
          if (show) {
            card.removeAttribute('data-hidden');
            card.style.display = 'flex';
            card.style.opacity = '1';
            card.style.transform = '';
            card.style.setProperty('--i', n++);
            void card.offsetWidth; // restart animation
            card.classList.add('pop');
          } else {
            card.setAttribute('data-hidden', 'true');
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ---------- Syllabus -> animated accordion (XSS-safe) ---------- */
  function initSyllabus() {
    const raw = document.getElementById('raw-syllabus');
    const box = document.getElementById('structured-syllabus');
    if (!raw || !box) return;
    const lines = raw.textContent.trim().split('\n').map(l => l.trim()).filter(Boolean);
    if (!(lines.some(l => l.includes(':')) && lines.length > 1)) return;
    raw.style.display = 'none';
    box.classList.add('roadmap');

    // glowing "trunk" that grows as you scroll
    const trunk = document.createElement('div');
    trunk.className = 'rm-line';
    trunk.appendChild(document.createElement('i'));
    box.appendChild(trunk);

    const items = [];
    let totalTopics = 0;
    lines.forEach((line, idx) => {
      const ci = line.indexOf(':');
      const item = document.createElement('div');
      item.className = 'module-item rm-item';
      const node = document.createElement('span');
      node.className = 'rm-node';
      node.setAttribute('aria-hidden', 'true');
      node.textContent = String(idx + 1).padStart(2, '0');
      const card = document.createElement('div');
      card.className = 'rm-card';
      item.append(node, card);

      if (ci > 0) {
        let modName = line.slice(0, ci).trim();
        let rest = line.slice(ci + 1);
        if (/^Module\s+\d+$/i.test(modName) && rest.includes(':')) {
          const ci2 = rest.indexOf(':');
          modName = rest.slice(0, ci2).trim();
          rest = rest.slice(ci2 + 1);
        }
        // topics separated by ";" become chips (textContent only, so it stays XSS-safe)
        const topics = rest.split(';').map(t => t.trim().replace(/\.$/, '').trim()).filter(Boolean);
        const asChips = topics.length > 1;
        if (asChips) totalTopics += topics.length;

        const head = document.createElement('div');
        head.className = 'module-header';
        head.setAttribute('role', 'button');
        head.setAttribute('tabindex', '0');
        const title = document.createElement('span');
        title.className = 'mod-title';
        const stage = document.createElement('span');
        stage.className = 'rm-stage';
        stage.textContent = 'Module ' + String(idx + 1).padStart(2, '0');
        const nm = document.createElement('span');
        nm.className = 'rm-name';
        nm.textContent = modName;
        title.append(stage, nm);
        head.appendChild(title);
        if (asChips) {
          const cnt = document.createElement('span');
          cnt.className = 'rm-count';
          cnt.textContent = topics.length + ' topics';
          head.appendChild(cnt);
        }
        const chev = document.createElement('span');
        chev.className = 'chev';
        chev.textContent = '▾';
        head.appendChild(chev);

        const wrap = document.createElement('div');
        wrap.className = 'module-collapse';
        const body = document.createElement('div');
        body.className = 'module-body';
        if (asChips) {
          const list = document.createElement('div');
          list.className = 'module-topics';
          topics.forEach((t, k) => {
            const chip = document.createElement('span');
            chip.className = 'topic';
            chip.style.setProperty('--k', k);
            chip.textContent = t;
            list.appendChild(chip);
          });
          body.appendChild(list);
        } else {
          body.textContent = line.slice(ci + 1).trim();
        }
        wrap.appendChild(body);
        card.append(head, wrap);

        const toggle = () => {
          const open = item.classList.toggle('open');
          head.setAttribute('aria-expanded', String(open));
          syncToggle();
          setTimeout(update, 480); // card height changes -> re-measure the trunk
        };
        head.addEventListener('click', toggle);
        head.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        if (idx === 0) { item.classList.add('open'); head.setAttribute('aria-expanded', 'true'); }
      } else {
        // a line without a ":" is a module with no listed topics: show it as a simple, non-expandable card
        const head = document.createElement('div');
        head.className = 'module-header rm-plain';
        const title = document.createElement('span');
        title.className = 'mod-title';
        const stage = document.createElement('span');
        stage.className = 'rm-stage';
        stage.textContent = 'Module ' + String(idx + 1).padStart(2, '0');
        const nm = document.createElement('span');
        nm.className = 'rm-name';
        nm.textContent = line.replace(/\.$/, '');
        title.append(stage, nm);
        head.appendChild(title);
        card.appendChild(head);
      }
      box.appendChild(item);
      items.push(item);
    });
    items.forEach((c, i) => c.style.setProperty('--i', i));
    box.classList.add('stagger');
    if (!('IntersectionObserver' in window)) box.classList.add('visible');

    // summary bar + expand/collapse all
    let toggleBtn = null;
    const collapsible = items.filter(it => it.querySelector('.module-header'));
    function syncToggle() {
      if (!toggleBtn) return;
      const allOpen = collapsible.every(it => it.classList.contains('open'));
      toggleBtn.textContent = allOpen ? 'Collapse all' : 'Expand all';
    }
    if (collapsible.length > 1 && box.parentNode) {
      const bar = document.createElement('div');
      bar.className = 'rm-bar';
      const stats = document.createElement('div');
      stats.className = 'rm-stats';
      const mk = (n, label) => {
        const sp = document.createElement('span');
        const b = document.createElement('b');
        b.textContent = String(n);
        sp.append(b, document.createTextNode(label));
        return sp;
      };
      stats.appendChild(mk(items.length, 'modules'));
      if (totalTopics) stats.appendChild(mk(totalTopics, 'topics'));
      toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'rm-toggle';
      toggleBtn.addEventListener('click', () => {
        const open = !collapsible.every(it => it.classList.contains('open'));
        collapsible.forEach(it => {
          it.classList.toggle('open', open);
          const h = it.querySelector('.module-header');
          if (h) h.setAttribute('aria-expanded', String(open));
        });
        syncToggle();
        setTimeout(update, 480);
      });
      bar.append(stats, toggleBtn);
      box.parentNode.insertBefore(bar, box);
      syncToggle();
    }

    // the trunk fills and each node lights up as the learner scrolls down the roadmap
    function update() {
      const r = box.getBoundingClientRect();
      const p = reduceMotion ? 1 : clamp((window.innerHeight * 0.8 - r.top) / Math.max(r.height, 1), 0, 1);
      box.style.setProperty('--p', p.toFixed(3));
      items.forEach(it => {
        const y = it.getBoundingClientRect().top - r.top + 28;
        it.classList.toggle('reached', y <= p * r.height + 2);
      });
    }
    let ticking = false;
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
    setTimeout(update, 900);
  }

  /* ---------- Rotating "trending now" line ---------- */
  function initRotator() {
    const rot = $('.rotator');
    if (!rot) return;
    const items = $$('span', rot);
    if (items.length < 2) return;
    let i = 0;
    items[0].classList.add('active');
    if (reduceMotion) return;
    setInterval(() => {
      const cur = items[i];
      i = (i + 1) % items.length;
      const next = items[i];
      cur.classList.remove('active'); cur.classList.add('out');
      next.classList.remove('out'); next.classList.add('active');
      setTimeout(() => { cur.classList.remove('out'); }, 650);
    }, 2400);
  }

  /* ---------- Journey: progress line that fills while scrolling ---------- */
  function initJourney() {
    const track = $('.journey-track');
    if (!track) return;
    const line = $('.journey-line', track);
    const steps = $$('.step', track);
    const vertical = () => window.innerWidth <= 768;
    const update = () => {
      const r = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh * 0.72 - r.top) / (r.height + vh * 0.1), 0, 1);
      if (line) line.style.setProperty('--p', p.toFixed(3));
      steps.forEach((s, i) => s.classList.toggle('on', p >= (i + 0.35) / steps.length || p >= 0.995));
    };
    let ticking = false;
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
    void vertical;
  }

  /* ---------- Forms: focus labels + loading state ---------- */
  function initForms() {
    $$('.form-card input, .form-card select, .form-card textarea').forEach(inp => {
      const label = inp.previousElementSibling && inp.previousElementSibling.tagName === 'LABEL' ? inp.previousElementSibling : null;
      if (!label) return;
      inp.addEventListener('focus', () => label.classList.add('focus'));
      inp.addEventListener('blur', () => label.classList.remove('focus'));
    });
    initNameField();
    $$('form').forEach(f => f.addEventListener('submit', () => {
      const b = $('button[type="submit"]', f);
      if (b && f.checkValidity()) setTimeout(() => b.classList.add('loading'), 0);
    }));
  }

  /* ---------- Booking form: the name accepts letters only ---------- */
  function initNameField() {
    const inp = $('#book input[name="name"]');
    if (!inp) return;
    const hint = $('#nameHint');
    const NOT_ALLOWED = /[^\p{L}\p{M} .'’\-]/gu;     // anything except letters, spaces . ' ’ -
    const VALID = /^[\p{L}\p{M}][\p{L}\p{M} .'’\-]+$/u;
    let timer = null;
    const warn = () => {
      if (hint) hint.classList.add('show');
      inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake');
      clearTimeout(timer);
      timer = setTimeout(() => { if (hint) hint.classList.remove('show'); inp.classList.remove('shake'); }, 2600);
    };
    const check = () => inp.setCustomValidity(VALID.test(inp.value.trim()) ? '' : 'Please enter your name using letters only (no numbers or symbols).');
    inp.addEventListener('input', () => {
      let v = inp.value;
      let c = v.replace(NOT_ALLOWED, '').replace(/^[^\p{L}\p{M}]+/u, '');
      if (c !== v) {
        const pos = Math.max(0, (inp.selectionStart || c.length) - (v.length - c.length));
        inp.value = c;
        try { inp.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
        warn();
      }
      check();
    });
    inp.addEventListener('blur', () => { inp.value = inp.value.trim().replace(/\s+/g, ' '); check(); });
    check();
  }

  /* ---------- Buttons: ripple + magnetic ---------- */
  function initButtons() {
    $$('.button, .filter-pill').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        const r = btn.getBoundingClientRect();
        const size = Math.max(r.width, r.height) * 1.2;
        const rip = document.createElement('span');
        rip.className = 'ripple';
        rip.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
        btn.appendChild(rip);
        setTimeout(() => rip.remove(), 700);
      });
    });
    if (reduceMotion || !finePointer) return;
    $$('.button:not(.full)').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Custom cursor ---------- */
  function initCursor() {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    const ring = document.createElement('div');
    ring.className = 'cursor-dot';
    document.body.append(glow, ring);
    let tx = 0, ty = 0, gx = 0, gy = 0, rx = 0, ry = 0, raf = null;
    const loop = () => {
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      rx += (tx - rx) * 0.22; ry += (ty - ry) * 0.22;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY;
      glow.classList.add('on'); ring.classList.add('on');
      if (!raf) { gx = rx = tx; gy = ry = ty; loop(); }
    }, { passive: true });
    document.addEventListener('mouseleave', () => { glow.classList.remove('on'); ring.classList.remove('on'); });
    document.addEventListener('pointerover', e => {
      ring.classList.toggle('hover', !!e.target.closest('a, button, .course-card, .filter-pill, input, select, textarea, .module-header'));
    });
  }

  /* ---------- 3D tilt + mouse spotlight on cards ---------- */
  function initTilt() {
    const sel = '.course-card, .feature-card, .placement-card, .faculty-card';
    const bind = el => {
      el.classList.add('tilt-live');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--cx', (px * 100) + '%');
        el.style.setProperty('--cy', (py * 100) + '%');
        const rx = (0.5 - py) * 9, ry = (px - 0.5) * 11;
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(1.012)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    };
    $$(sel).forEach(bind);
    // the hero code window gets its own, stronger tilt
    const ide = $('.ide-window');
    if (ide) {
      const stage = $('.hero-visual');
      stage.addEventListener('pointermove', e => {
        const r = stage.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        ide.style.transform = `perspective(1000px) rotateY(${px * 16 - 4}deg) rotateX(${-py * 12 + 2}deg) translateZ(10px)`;
      });
      stage.addEventListener('pointerleave', () => { ide.style.transform = 'perspective(1000px) rotateY(-4deg) rotateX(2deg)'; });
      ide.style.transform = 'perspective(1000px) rotateY(-4deg) rotateX(2deg)';
    }
  }
  // Touch-less spotlight only (used when tilt is disabled by reduced motion)
  function initSpotlightOnly() {
    if (!reduceMotion) return;
    $$('.course-card, .feature-card, .placement-card, .faculty-card').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--cx', ((e.clientX - r.left) / r.width * 100) + '%');
        el.style.setProperty('--cy', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  /* ---------- Hero: mouse-reactive grid + parallax ---------- */
  function initHeroPointer() {
    const wrap = $('.hero-wrapper');
    if (!wrap) return;
    const blobs = $$('.aurora span', wrap);
    wrap.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      wrap.style.setProperty('--mx', x + 'px');
      wrap.style.setProperty('--my', y + 'px');
      const nx = x / r.width - 0.5, ny = y / r.height - 0.5;
      blobs.forEach((b, i) => { b.style.translate = `${nx * (30 + i * 24)}px ${ny * (30 + i * 24)}px`; });
    });
  }

  /* ---------- Particle network (code glyphs + connecting lines) ---------- */
  function initParticles() {
    const canvas = $('#particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const glyphs = ['{ }', '</>', ';', '()', '[]', '=>', '01', '#', '&&'];
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [], running = true, mouse = { x: -999, y: -999 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = clamp(Math.round(w * h / 15000), 22, 70);
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.6,
        g: Math.random() < 0.16 ? glyphs[(Math.random() * glyphs.length) | 0] : null,
        a: Math.random() * 0.5 + 0.25
      }));
    };
    const frame = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        // gentle push away from the cursor
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = (1 - d2 / 14000) * 0.9; p.x += (dx / Math.sqrt(d2 + 1)) * f; p.y += (dy / Math.sqrt(d2 + 1)) * f; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
        if (p.g) {
          ctx.font = '600 13px "JetBrains Mono", monospace';
          ctx.fillStyle = `rgba(134,239,172,${p.a * 0.55})`;
          ctx.fillText(p.g, p.x, p.y);
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fillStyle = `rgba(167,243,208,${p.a})`; ctx.fill();
        }
        for (let j = i + 1; j < parts.length; j++) {
          const q = parts[j];
          if (q.g || p.g) continue;
          const ax = p.x - q.x, ay = p.y - q.y, dist = ax * ax + ay * ay;
          if (dist < 12000) {
            ctx.strokeStyle = `rgba(74,222,128,${(1 - dist / 12000) * 0.22})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      requestAnimationFrame(frame);
    };
    resize();
    window.addEventListener('resize', resize);
    canvas.parentElement.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    // only animate while the hero is on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        const vis = es[0].isIntersecting;
        if (vis && !running) { running = true; requestAnimationFrame(frame); }
        running = vis;
      }).observe(canvas.parentElement);
    }
    requestAnimationFrame(frame);
  }
})();

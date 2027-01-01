/* ==========================================================================
   Jose Arellano, portfolio
   Plain JavaScript, no libraries. Sections:
   1. helpers            5. work carousel (mobile)
   2. orbs (canvas)      6. skills accordion
   3. animation loop     7. case study modal
   4. nav + glass
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- 1. helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 900px)');

  /* ---------- 2. orbs ---------- */
  // A preset describes one orb: three colours plus the shape of the body.
  // sx/sy squash and stretch it, rot turns it, and the "lobe" is a second
  // soft bump (lx/ly offset and lr size, as fractions of the canvas) that
  // makes the shape less circular. la is the lobe's opacity.
  const BASE = { main: [255, 106, 19], hi: [255, 176, 84], deep: [236, 64, 18] };
  const PRESETS = {
    hero:        { ...BASE, sx: 1,    sy: 1,    rot: 0,    lx: 0,    ly: 0,    lr: .18, la: 0 },
    research:    { ...BASE, sx: 1,    sy: 1,    rot: 0,    lx: 0,    ly: 0,    lr: .18, la: 0 },
    'html-css':  { main: [255, 166, 30], hi: [255, 224, 122], deep: [244, 112, 20], sx: 1.16, sy: .86, rot: -.14, lx: -.12, ly: .03,  lr: .2,  la: .75 },
    figma:       { main: [255, 86, 86],  hi: [255, 162, 132], deep: [198, 34, 84],  sx: .88,  sy: 1.16, rot: .26,  lx: .06,  ly: .13,  lr: .19, la: .75 },
    illustrator: { main: [255, 138, 24], hi: [255, 232, 130], deep: [214, 84, 10],  sx: 1.05, sy: 1.05, rot: .55,  lx: .15,  ly: -.1,  lr: .15, la: .9 },
    photoshop:   { main: [238, 64, 38],  hi: [255, 150, 96],  deep: [150, 24, 86],  sx: .92,  sy: 1.06, rot: -.4,  lx: -.13, ly: -.12, lr: .19, la: .8 },
  };

  const clonePreset = (p) => JSON.parse(JSON.stringify(p));
  const mixColor = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const rgb = (c) => `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;

  function approach(cur, tgt, k) {
    for (const key of Object.keys(tgt)) {
      if (Array.isArray(tgt[key])) {
        for (let i = 0; i < tgt[key].length; i++) cur[key][i] += (tgt[key][i] - cur[key][i]) * k;
      } else {
        cur[key] += (tgt[key] - cur[key]) * k;
      }
    }
  }

  class Orb {
    constructor(el, preset, { size = 320, speed = 1, colorShift = 1, energy = 1, leanGain = .05 } = {}) {
      this.el = el;
      this.canvas = $('canvas', el);
      this.ctx = this.canvas.getContext('2d');
      this.S = size;
      this.canvas.width = this.canvas.height = size;
      this.p = clonePreset(preset);
      this.target = clonePreset(preset);
      this.speed = speed;
      this.colorShift = colorShift;
      this.energy = energy;     // 1 = calm; higher = bigger breathing, wandering and blob motion
      this.leanGain = leanGain; // how far the blobs chase the mouse (fraction of the canvas)
      this.seed = Math.random() * 100;
      this.visible = true;
      this.lean = { x: 0, y: 0 };
      new IntersectionObserver((entries) => { this.visible = entries[0].isIntersecting; }, { rootMargin: '200px' }).observe(el);
    }

    setTarget(preset) { this.target = clonePreset(preset); }
    snap() { this.p = clonePreset(this.target); }
    step(dt) { approach(this.p, this.target, 1 - Math.exp(-dt * 3.2)); }

    // soft-edged disc: bright core, solid middle, feathered rim
    body(x, y, r, main, hi, deep, a) {
      const { ctx } = this;
      const g = ctx.createRadialGradient(x - r * .1, y - r * .12, 0, x, y, r);
      const mid = mixColor(main, deep, .45);
      // long, gentle falloff so the edge dissolves into the page background
      g.addColorStop(0,   `rgba(${rgb(mixColor(main, hi, .55))},${a})`);
      g.addColorStop(.22, `rgba(${rgb(main)},${a * .98})`);
      g.addColorStop(.4,  `rgba(${rgb(main)},${a * .84})`);
      g.addColorStop(.55, `rgba(${rgb(mid)},${a * .58})`);
      g.addColorStop(.7,  `rgba(${rgb(mid)},${a * .32})`);
      g.addColorStop(.85, `rgba(${rgb(deep)},${a * .11})`);
      g.addColorStop(1,   `rgba(${rgb(deep)},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }

    draw(t) {
      const { ctx, S, p, seed, speed } = this;
      ctx.clearRect(0, 0, S, S);

      // colours drift slowly inside the preset's own range ("lava lamp" tint)
      const d = .5 + .5 * Math.sin(t * .00022 * speed + seed);
      const e = .5 + .5 * Math.sin(t * .00031 * speed + seed * 1.7);
      const cs = this.colorShift;
      const main = mixColor(mixColor(p.main, p.hi, .25 * d * cs), p.deep, .22 * e * cs);
      const hi = mixColor(p.hi, p.main, .3 * e);
      const deep = mixColor(p.deep, p.main, .25 * d);

      ctx.save();
      ctx.translate(S / 2, S / 2);
      ctx.rotate(p.rot + Math.sin(t * .00018 * speed + seed) * .06);
      ctx.scale(p.sx, p.sy);

      const E = this.energy;
      // two overlapping "breaths" so the pulse never feels like a metronome
      const breathe = 1 + .018 * E * Math.sin(t * .0011 * speed + seed) + .012 * E * Math.sin(t * .0018 * speed + seed * 2.3);
      const R = S * .44 * breathe;
      const lx = this.lean.x, ly = this.lean.y, LG = this.leanGain;
      this.body(lx * S * LG * .45, ly * S * LG * .45, R, main, hi, deep, 1);

      // wandering secondary bulge so the edge keeps changing shape
      const bx = Math.cos(t * .00037 * speed + seed) * S * .05 * E + lx * S * LG * .8;
      const by = Math.sin(t * .00029 * speed + seed * 2) * S * .05 * E + ly * S * LG * .8;
      this.body(bx, by, R * (.84 + .05 * (E - 1) * Math.sin(t * .0014 * speed + seed)), main, hi, deep, .55);

      // the preset's lobe (skills use this to change shape)
      if (p.la > .01) this.body(p.lx * S, p.ly * S, p.lr * S * 1.5, main, hi, deep, p.la);

      // drifting blobs inside the disc. Each one follows the mouse by a different
      // amount (g) and swells and fades on its own beat, which gives the parallax / lava feel.
      const blobs = [
        { a: .13, b: .10, w: .00041, ph: 0,   r: .20, c: hi,   al: .7,  g: 1.0 },
        { a: .10, b: .14, w: .00033, ph: 2.1, r: .17, c: deep, al: .62, g: 1.5 },
        { a: .15, b: .09, w: .00047, ph: 4.0, r: .15, c: hi,   al: .6,  g: .6 },
        { a: .08, b: .12, w: .00029, ph: 5.2, r: .22, c: deep, al: .55, g: 1.2 },
      ];
      const orbit = 1 + (E - 1) * .32;
      for (const b of blobs) {
        const x = S * b.a * orbit * Math.cos(t * b.w * speed + b.ph + seed) + lx * S * LG * b.g;
        const y = S * b.b * orbit * Math.sin(t * b.w * 1.3 * speed + b.ph * 1.4 + seed) + ly * S * LG * b.g;
        const swell = 1 + .16 * (E - 1) * Math.sin(t * b.w * 2.6 * speed + b.ph * 3 + seed);
        const r = b.r * S * swell;
        const al = Math.min(1, b.al * (1 + .22 * (E - 1) * Math.sin(t * b.w * 2.1 * speed + b.ph + seed * 1.3)));
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${rgb(b.c)},${al})`);
        g.addColorStop(1, `rgba(${rgb(b.c)},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.restore();
    }
  }

  const heroEl = $('#hero-orb');
  const skillsEl = $('#skills-orb');
  const heroOrb = heroEl && new Orb(heroEl, PRESETS.hero, { size: 340, speed: 1.3, colorShift: 2.6, energy: 2.4, leanGain: .085 });
  const skillsOrb = skillsEl && new Orb(skillsEl, PRESETS.research, { size: 300, speed: .9, colorShift: 1 });
  const orbs = [heroOrb, skillsOrb].filter(Boolean);
  orbs.forEach((o) => o.draw(0));

  /* ---------- 3. animation loop ---------- */
  const sm = { scroll: window.scrollY, px: 0, py: 0 };   // smoothed values
  const ptr = { x: 0, y: 0 };                            // raw pointer, -1..1
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
    ptr.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  // Hero orb gets "pulled" out of the frame as you scroll, and leans toward the mouse
  function updateHeroOrb() {
    if (!heroEl) return;
    const y = sm.scroll;
    const stretch = clamp(y / 700, 0, 1);
    const tx = y * .62 + sm.px * 90;
    const ty = -y * .1 + sm.py * 70;
    const fade = 1 - clamp(y / (window.innerHeight * 1.5), 0, 1) * .55;
    heroEl.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${(1 + stretch * .55).toFixed(3)},${(1 - stretch * .22).toFixed(3)})`;
    heroEl.style.opacity = fade.toFixed(3);
    heroOrb.lean.x = sm.px;
    heroOrb.lean.y = sm.py;
  }

  // Skills orb floats gently even when nothing is happening
  function updateSkillsOrb(t) {
    if (!skillsEl) return;
    const x = Math.sin(t * .00031) * 14;
    const y = Math.cos(t * .00027) * 12;
    skillsEl.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  }

  let last = performance.now();
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    sm.scroll += (window.scrollY - sm.scroll) * (1 - Math.exp(-dt * 8));
    sm.px += (ptr.x - sm.px) * (1 - Math.exp(-dt * 4.5));
    sm.py += (ptr.y - sm.py) * (1 - Math.exp(-dt * 4.5));

    for (const o of orbs) {
      if (!o.visible) continue;
      o.step(dt);
      o.draw(now);
    }
    updateHeroOrb();
    updateSkillsOrb(now);
    requestAnimationFrame(tick);
  }

  if (reduceMotion.matches) {
    // Static versions for people who ask their device for less motion
    if (heroEl) heroEl.style.opacity = 1;
  } else {
    requestAnimationFrame(tick);
  }

  /* ---------- 4. nav + glass ---------- */
  const nav = $('.nav');
  const toggle = $('.nav__toggle');
  const navLinks = $('.nav__links-inner');

  function setNav(open) {
    nav.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    syncNavFocus();
  }
  function syncNavFocus() {
    // keep the hidden links out of the tab order while the mobile menu is closed
    navLinks.inert = !desktop.matches && nav.dataset.open !== 'true';
  }
  toggle.addEventListener('click', () => setNav(nav.dataset.open !== 'true'));
  navLinks.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('click', (e) => { if (nav.dataset.open === 'true' && !nav.contains(e.target)) setNav(false); });
  desktop.addEventListener('change', syncNavFocus);
  syncNavFocus();

  // glass highlight follows the pointer
  document.addEventListener('pointermove', (e) => {
    for (let el = e.target.closest?.('[data-glass]'); el; el = el.parentElement?.closest('[data-glass]')) {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
  }, { passive: true });

  /* ---------- 5. work carousel (mobile) ---------- */
  const list = $('#work-list');
  const cards = $$('.work-card', list);
  const dots = $$('.dot');
  const prev = $('[data-work-prev]');
  const next = $('[data-work-next]');

  const step = () => cards[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(list).columnGap) || 24);
  function currentIndex() {
    const max = list.scrollWidth - list.clientWidth;
    if (list.scrollLeft >= max - 3) return cards.length - 1;
    return clamp(Math.round(list.scrollLeft / step()), 0, cards.length - 1);
  }
  let ticking = false;
  function syncCarousel() {
    ticking = false;
    const i = currentIndex();
    dots.forEach((d, n) => d.classList.toggle('is-active', n === i));
    prev.disabled = i === 0;
    next.disabled = i === cards.length - 1;
    prev.style.opacity = prev.disabled ? .4 : 1;
    next.style.opacity = next.disabled ? .4 : 1;
  }
  list.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(syncCarousel); } }, { passive: true });
  prev.addEventListener('click', () => list.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => list.scrollBy({ left: step(), behavior: 'smooth' }));
  dots.forEach((d, n) => d.addEventListener('click', () => list.scrollTo({ left: n * step(), behavior: 'smooth' })));
  window.addEventListener('resize', syncCarousel);
  syncCarousel();

  /* ---------- 6. skills accordion (one open at a time) ---------- */
  const skills = $$('.skill');
  function setSkill(active) {
    skills.forEach((s) => {
      const open = s === active;
      s.classList.toggle('is-open', open);
      $('.skill__btn', s).setAttribute('aria-expanded', String(open));
      $('.skill__panel', s).inert = !open;
    });
    const key = active ? active.dataset.skill : 'research';
    if (skillsOrb) {
      skillsOrb.setTarget(PRESETS[key] || PRESETS.research);
      if (reduceMotion.matches) { skillsOrb.snap(); skillsOrb.draw(0); }
    }
  }
  skills.forEach((s) => {
    $('.skill__btn', s).addEventListener('click', () => setSkill(s.classList.contains('is-open') ? null : s));
  });
  setSkill($('.skill.is-open'));

  /* ---------- 7. case study modal ---------- */
  const modal = $('#modal');
  const sheet = $('.modal__sheet', modal);
  const backdrop = $('.modal__backdrop', modal);
  const grab = $('#modal-grab');
  const scroller = $('#modal-scroll');
  const pageEl = $('#page');
  const headerEl = $('.site-header');

  let lastFocus = null;
  let currentCard = null;
  let closeTimer = 0;
  let revealObserver = null;

  function fillCase(card) {
    const id = card.dataset.case;
    const tpl = document.getElementById(`case-${id}`) || document.getElementById('case-coming-soon');
    const frag = tpl.content.cloneNode(true);

    // the generic "coming soon" template borrows the card's title and summary
    const title = $('[data-cs-title]', frag);
    if (title) title.textContent = $('h3', card).textContent;
    const summary = $('[data-cs-summary]', frag);
    if (summary) summary.textContent = $('[data-summary]', card).textContent;

    scroller.replaceChildren(frag);
    scroller.scrollTop = 0;
    currentCard = card;

    if (revealObserver) revealObserver.disconnect();
    if (!reduceMotion.matches) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); }
        });
      }, { root: scroller, rootMargin: '0px 0px -6% 0px', threshold: .08 });
      $$('.cs > *', scroller).forEach((el) => { el.classList.add('reveal'); revealObserver.observe(el); });
    }
  }

  function openCase(card) {
    clearTimeout(closeTimer);
    lastFocus = $('.work-card__head button', card);
    fillCase(card);

    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--sbw', `${sbw}px`);
    document.body.classList.add('is-locked');
    pageEl.inert = true;
    headerEl.inert = true;

    modal.hidden = false;
    sheet.style.transform = '';
    backdrop.style.opacity = '';
    void modal.offsetWidth; // make sure the closed position is painted first
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
      sheet.focus({ preventScroll: true });
    });
  }

  function closeCase() {
    if (modal.hidden || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    sheet.style.transform = '';
    backdrop.style.opacity = '';
    closeTimer = setTimeout(() => {
      modal.hidden = true;
      scroller.replaceChildren();
      document.body.classList.remove('is-locked');
      document.documentElement.style.removeProperty('--sbw');
      pageEl.inert = false;
      headerEl.inert = false;
      if (revealObserver) revealObserver.disconnect();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }, reduceMotion.matches ? 20 : 650);
  }

  // open from a card (the "+" button or anywhere on the card)
  cards.forEach((card) => card.addEventListener('click', () => openCase(card)));

  // close from the Exit button, backdrop, or Escape
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeCase(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!modal.hidden) closeCase();
    else if (nav.dataset.open === 'true') setNav(false);
  });

  // buttons that live inside the template content
  scroller.addEventListener('click', (e) => {
    const nextBtn = e.target.closest('[data-next]');
    if (nextBtn) {
      const nextCard = cards[(cards.indexOf(currentCard) + 1) % cards.length];
      fillCase(nextCard);
      return;
    }
    const galBtn = e.target.closest('[data-gal-prev], [data-gal-next]');
    if (galBtn) {
      const track = $('.cs-gallery__track', galBtn.closest('.cs-gallery'));
      const slide = $('.cs-gallery__slide', track);
      const dist = slide.getBoundingClientRect().width + 16;
      track.scrollBy({ left: galBtn.hasAttribute('data-gal-next') ? dist : -dist, behavior: 'smooth' });
    }
  });

  // swipe down on the top of the sheet to dismiss, like an iOS sheet
  let drag = null;
  grab.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    drag = { y: e.clientY, t: performance.now(), dy: 0 };
    grab.setPointerCapture(e.pointerId);
    sheet.style.transition = 'none';
  });
  grab.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.dy = Math.max(0, e.clientY - drag.y);
    sheet.style.transform = `translate(-50%, ${drag.dy}px)`;
    backdrop.style.opacity = String(1 - clamp(drag.dy / (window.innerHeight * .7), 0, 1));
  });
  const endDrag = () => {
    if (!drag) return;
    const velocity = drag.dy / Math.max(1, performance.now() - drag.t);
    const shouldClose = drag.dy > 140 || velocity > .9;
    drag = null;
    sheet.style.transition = '';
    if (shouldClose) closeCase();
    else { sheet.style.transform = ''; backdrop.style.opacity = ''; }
  };
  grab.addEventListener('pointerup', endDrag);
  grab.addEventListener('pointercancel', endDrag);
  grab.addEventListener('wheel', (e) => { scroller.scrollBy({ top: e.deltaY }); }, { passive: true });
})();

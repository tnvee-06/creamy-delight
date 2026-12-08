/* =========================================================
   CREAMY DELIGHT — Our Story page (story.js)
   Reveals, the grain's journey on scroll, evening/morning,
   recipe card entries, tasting table, final fireworks.
   ========================================================= */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- header frosts on scroll (same as homepage) ---------- */
  var nav = $('.nav');
  function navState() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 20); }

  /* ---------- reveal once in view ---------- */
  var revealTargets = $$('.os-hero, .book, .rc, .os-table, .os-team, .os-end, .os-why .pg-wheat');
  function onReveal(el) {
    el.classList.add('in');
    if (el.classList.contains('os-table')) tastingIn();
    if (el.classList.contains('os-end')) fireworks();
  }
  if (reduce || !('IntersectionObserver' in window)) {
    revealTargets.forEach(onReveal);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { onReveal(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.18 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }
  // the hero should open straight away
  requestAnimationFrame(function () { var h = $('.os-hero'); if (h) h.classList.add('in'); });
  $$('.os-why .pg-wheat').forEach(function (s) { s.classList.add('in'); });

  /* ---------- 3. one grain of wheat ---------- */
  var gr = $('#gr'), stages = $$('.gr-stage'), dots = $$('.gr-dot'), grain = $('.gr-grain');
  var userPicked = false, openIdx = 0;
  function isVertical() { return window.matchMedia('(max-width:760px)').matches; }
  function openStage(i) {
    openIdx = i;
    stages.forEach(function (s, k) {
      s.classList.toggle('open', k === i);
      $('.gr-node', s).setAttribute('aria-expanded', String(k === i || isVertical()));
    });
  }
  stages.forEach(function (s, i) {
    $('.gr-node', s).addEventListener('click', function () { if (isVertical()) return; userPicked = true; openStage(i); });
  });
  function centre(el, box) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }; }
  function grainUpdate() {
    if (!gr) return;
    var box = gr.getBoundingClientRect(), vh = window.innerHeight, p;
    var a = centre(dots[0], box), b = centre(dots[dots.length - 1], box);
    if (isVertical()) {
      // the grain follows a reading line 55% down the screen
      p = (vh * 0.55 - (box.top + a.y)) / (b.y - a.y);
      gr.style.setProperty('--y0', a.y + 'px');
      gr.style.setProperty('--yh', (b.y - a.y) + 'px');
    } else {
      p = (vh * 0.85 - box.top) / (vh * 0.55);
    }
    if (reduce) p = 1;
    p = Math.max(0, Math.min(1, p));
    gr.style.setProperty('--p', p.toFixed(4));
    if (isVertical()) {
      grain.style.left = ''; gr.style.setProperty('--gy', (a.y + (b.y - a.y) * p) + 'px');
    } else {
      grain.style.left = (a.x + (b.x - a.x) * p) + 'px';
    }
    var n = dots.length, reached = -1;
    for (var i = 0; i < n; i++) { var on = p >= i / (n - 1) - 0.02; stages[i].classList.toggle('reached', on); if (on) reached = i; }
    if (!userPicked && !isVertical() && reached >= 0 && reached !== openIdx) openStage(reached);
  }
  openStage(0);

  /* ---------- 4. evening / morning ---------- */
  var em = $('#em'), live = $('#emLive');
  $$('.em-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var to = btn.getAttribute('data-to');
      em.setAttribute('data-state', to);
      $$('.em-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      live.textContent = to === 'evening' ? 'Evening: the wheat is ground.' : 'Morning: the bread begins fresh.';
    });
  });

  /* ---------- 5. recipe card entries (accordion on larger screens; swipe on phones) ---------- */
  var entries = $$('.rc-entry');
  entries.forEach(function (en) {
    $('.rc-head', en).addEventListener('click', function () {
      if (isVertical()) return;
      entries.forEach(function (o) {
        var open = o === en;
        o.classList.toggle('is-open', open);
        $('.rc-head', o).setAttribute('aria-expanded', String(open));
      });
    });
  });

  /* ---------- 6. tasting table: stages appear one by one; tap to highlight ---------- */
  var steps = $$('.tt-step'), plates = $$('.plate');
  function light(i) {
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    plates.forEach(function (p, k) { p.classList.toggle('lit', k === i); });
  }
  function tastingIn() {
    steps.forEach(function (s, i) {
      setTimeout(function () { s.classList.add('shown'); if (!reduce) light(i); }, reduce ? 0 : 500 + i * 650);
    });
  }
  steps.forEach(function (s, i) { s.addEventListener('click', function () { s.classList.add('shown'); light(i); }); });

  /* ---------- 8. soft fireworks (same as the intro) ---------- */
  var fwStarted = false;
  function fireworks() {
    var cv = $('.end-fw');
    if (fwStarted || reduce || !cv || !cv.getContext) return;
    fwStarted = true;
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, visible = true;
    var cols = ['#F4AEB6', '#D5A6CB', '#F3A0B1', '#BFE2F5', '#FFFFFF', '#FFD3B0'];
    var rockets = [], sparks = [], next = 0;
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function pick() { return cols[Math.floor(Math.random() * cols.length)]; }
    function launch() { rockets.push({ x: W * (0.1 + Math.random() * 0.8), y: H, ty: H * (0.08 + Math.random() * 0.34), c: pick() }); }
    function burst(x, y, c) {
      var c2 = pick(), n = 40 + Math.floor(Math.random() * 24);
      for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2, sp = 1.4 + Math.random() * 2.2; sparks.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: i % 3 ? c : c2 }); }
    }
    size(); window.addEventListener('resize', size);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
    (function frame(t) {
      requestAnimationFrame(frame);
      if (!visible) return;
      if (t > next) { launch(); next = t + 500 + Math.random() * 700; }
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      for (var r = rockets.length - 1; r >= 0; r--) {
        var k = rockets[r]; k.y -= Math.max(3, (k.y - k.ty) * 0.06);
        ctx.globalAlpha = 0.5; ctx.fillStyle = k.c; ctx.beginPath(); ctx.arc(k.x, k.y, 1.4, 0, 6.283); ctx.fill();
        if (k.y - k.ty < 4) { burst(k.x, k.y, k.c); rockets.splice(r, 1); }
      }
      for (var i = sparks.length - 1; i >= 0; i--) {
        var p = sparks[i]; p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.03; p.x += p.vx; p.y += p.vy; p.life -= 0.011;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = p.life * 0.55; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 1.7, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    })(0);
  }

  /* ---------- scroll loop ---------- */
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; navState(); grainUpdate(); }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { openStage(openIdx); onScroll(); });
  window.addEventListener('load', onScroll);
  navState(); grainUpdate();
})();

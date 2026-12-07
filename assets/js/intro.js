/* =========================================================
   CREAMY DELIGHT — Opening experience (intro.js)
   Real candle footage → breath → flame goes out, smoke → through the flame (light) → straight to the
   original logo → "Explore the bakery →"
   • Skip is visible the whole time (and Esc skips too).
   • Plays on the first visit only; remembered in localStorage. Add ?intro=1 to the URL to see it again,
     or use "Replay the intro" in the footer.
   • Reduced-motion visitors get a calm, still welcome instead of the film.
   • If anything fails, the head script hides the intro after 5 s, so the homepage is never blocked.
   ========================================================= */
(function () {
  'use strict';
  var KEY = 'cdIntroSeen';
  var root = document.documentElement;
  var intro = document.getElementById('cdIntro');
  if (!intro) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var skipBtn = intro.querySelector('[data-cd-skip]');
  var enterBtn = intro.querySelector('[data-cd-enter]');
  var greetEl = intro.querySelector('.cd-greet');
  var candle = intro.querySelector('.cd-candle');
  var sparks = intro.querySelector('.cd-sparks');
  var FLAME = { x: 0.505, y: 0.28, w: 0.05 };   // where the flame sits inside candle.mp4 (1290 × 726)
  var timers = [];
  var running = false;

  /* ---------- tiny helpers ---------- */
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function act(name) { intro.classList.add(name); }
  function remember() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  // A small greeting that changes with the time of day (never promises a product is being made right now)
  function greeting() {
    var h = new Date().getHours();
    if (h >= 5 && h < 12) return 'Good morning. Something lovely is baking today.';
    if (h >= 12 && h < 17) return 'Good afternoon. A sweet little pause is waiting.';
    if (h >= 17 && h < 22) return 'Good evening. Come in, treat yourself.';
    return 'Late-night cravings? We’re glad you’re here.';
  }

  // Wait for the intro's own images (and fonts) — but never longer than 1.8 s
  function ready() {
    var imgs = Array.prototype.slice.call(intro.querySelectorAll('img'));
    [candle, sparks].forEach(function (v) {
      if (v && v.readyState < 2) imgs.push(v);
    });
    var loads = imgs.map(function (img) {
      if (img.tagName === 'VIDEO') return new Promise(function (r) { img.addEventListener('loadeddata', r, { once: true }); img.addEventListener('error', r, { once: true }); });
      return img.complete ? Promise.resolve() : new Promise(function (r) { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
    });
    if (document.fonts && document.fonts.ready) loads.push(document.fonts.ready);
    var min = new Promise(function (r) { setTimeout(r, 700); });
    var max = new Promise(function (r) { setTimeout(r, 1800); });
    return Promise.race([Promise.all(loads.concat(min)), max]);
  }

  // Where the flame is on screen (the video is object-fit: cover) → the camera, breath, smoke and new world all aim there
  function aimAtFlame() {
    var W = intro.clientWidth, H = intro.clientHeight, vw = 1290, vh = 726;
    var s = Math.max(W / vw, H / vh), dw = vw * s, dh = vh * s;
    intro.style.setProperty('--fx', ((W - dw) / 2 + FLAME.x * dw).toFixed(1) + 'px');
    intro.style.setProperty('--fy', ((H - dh) / 2 + FLAME.y * dh).toFixed(1) + 'px');
    intro.style.setProperty('--fw', (FLAME.w * dw).toFixed(1) + 'px');
  }
  function playVideo(v) { if (!v) return; try { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function stopVideos() { [candle, sparks].forEach(function (v) { if (v) try { v.pause(); } catch (e) {} }); }

  // Fireworks over the night sky behind the logo: rockets rise and burst in the brand's pastels
  var fwCanvas = intro.querySelector('.cd-fireworks'), fwOn = false;
  function fireworks() {
    if (!fwCanvas || reduce || !fwCanvas.getContext) return;
    var ctx = fwCanvas.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0;
    var cols = ['#F4AEB6', '#D5A6CB', '#F3A0B1', '#BFE2F5', '#FFFFFF', '#FFD3B0'];
    var rockets = [], sparks = [], next = 0;
    function size() { W = fwCanvas.clientWidth; H = fwCanvas.clientHeight; fwCanvas.width = W * dpr; fwCanvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function pick() { return cols[Math.floor(Math.random() * cols.length)]; }
    function launch() { rockets.push({ x: W * (0.12 + Math.random() * 0.76), y: H, ty: H * (0.08 + Math.random() * 0.34), c: pick() }); }
    function burst(x, y, c) {
      var c2 = pick(), n = 40 + Math.floor(Math.random() * 24);
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2, sp = 1.4 + Math.random() * 2.2;
        sparks.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: i % 3 ? c : c2 });
      }
    }
    size(); window.addEventListener('resize', size);
    fwOn = true;
    (function frame(t) {
      if (!fwOn) { ctx.clearRect(0, 0, W, H); return; }
      if (t > next) { launch(); next = t + 450 + Math.random() * 650; }
      ctx.globalCompositeOperation = 'destination-out';            // fade old trails
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, 0, W, H);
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
      requestAnimationFrame(frame);
    })(0);
  }

  /* ---------- the film ---------- */
  function play() {
    if (!running) return;
    intro.classList.remove('is-loading'); act('is-go');
    aimAtFlame();
    playVideo(candle);
    at(60, function () { act('act-cake'); });                       // the candle fades up, camera drifts towards the flame
    at(2700, function () { act('act-breath'); });                   // a gentle breath from off-screen
    at(3150, function () { act('act-out'); });                      // flame snuffed, its light leaves, smoke rises
    at(4300, function () { act('act-dive'); playVideo(sparks); });  // travel through the flame: light fills the screen
    at(5900, function () { act('act-logo'); candle.pause(); fireworks(); });  // …it becomes Creamy Delight: logo, bakery friends, fireworks
    at(6600, function () { act('act-text'); });                     // Welcome / Naturally Delicious / greeting
    at(7100, function () { act('act-cta'); enterBtn.focus({ preventScroll: true }); });
  }

  function start() {
    running = true;
    timers.forEach(clearTimeout); timers = [];
    root.classList.add('cd-intro', 'cd-intro-ready');
    greetEl.textContent = greeting();

    if (reduce) {                                                    // calm, still welcome
      intro.className = 'is-static is-go act-logo act-text act-cta';
      enterBtn.focus({ preventScroll: true });
      return;
    }
    intro.className = 'is-loading';
    skipBtn.focus({ preventScroll: true });
    ready().then(play);
  }

  // Skip and "Explore the bakery" both land on the homepage
  function finish() {
    if (!running) return;
    running = false;
    timers.forEach(clearTimeout); timers = [];
    remember();
    stopVideos();
    fwOn = false;
    intro.classList.add('is-leaving');
    setTimeout(function () {
      root.classList.remove('cd-intro');
      intro.className = '';
      if (document.activeElement && intro.contains(document.activeElement)) document.activeElement.blur();
    }, reduce ? 150 : 700);
  }

  window.addEventListener('resize', function () { if (running) aimAtFlame(); });
  skipBtn.addEventListener('click', finish);
  enterBtn.addEventListener('click', finish);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && running) finish(); });

  // "Replay the intro" link in the footer (if present)
  var replay = document.getElementById('replayIntro');
  if (replay) replay.addEventListener('click', function () { window.scrollTo(0, 0); start(); });

  // First visit (or ?intro=1): the head script has already added .cd-intro
  if (root.classList.contains('cd-intro')) start();
})();

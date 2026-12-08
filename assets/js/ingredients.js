/* =========================================================
   CREAMY DELIGHT — Chapter 03: The ingredients
   Ingredient reveal shop · mishri transformation · real label
   ========================================================= */
(function () {
  'use strict';
  var root = document.getElementById('label');
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ingredient reveal shop ---------- */
  var INFO = {
    wheat:     ['Organic whole wheat', 'Used as the base flour in this bread.'],
    raagi:     ['Organic raagi flour', 'One of the flours used in our Multigrain Raagi Bread.'],
    coconut:   ['Cold-pressed coconut oil', 'An ingredient listed on the product label.'],
    flax:      ['Flax seed powder', 'Another ingredient in the bread’s recipe.'],
    yeast:     ['Yeast', 'Used in the bread-making process.'],
    saltwater: ['Salt and water', 'The remaining ingredients listed on the product label.']
  };
  var shop = document.getElementById('shop');
  var btns = Array.prototype.slice.call(shop.querySelectorAll('.ing'));
  var idle = shop.querySelector('.sp-idle'), on = shop.querySelector('.sp-on');
  var nameEl = document.getElementById('spName'), textEl = document.getElementById('spText'), idxEl = document.getElementById('spIdx');
  var current = -1;

  function select(i) {
    current = i;
    btns.forEach(function (b, k) {
      var sel = k === i;
      b.setAttribute('aria-pressed', String(sel));
      if (sel) {   // pop forward, a little towards the bread
        var a = parseFloat(b.parentNode.style.getPropertyValue('--a')) * Math.PI / 180;
        b.style.setProperty('--px', (-Math.cos(a) * 34).toFixed(1) + 'px');
        b.style.setProperty('--py', (-Math.sin(a) * 34).toFixed(1) + 'px');
      }
    });
    shop.classList.toggle('has-sel', i >= 0);
    if (i < 0) { on.hidden = true; idle.hidden = false; return; }
    var d = INFO[btns[i].getAttribute('data-k')];
    nameEl.textContent = d[0]; textEl.textContent = d[1]; idxEl.textContent = String(i + 1);
    idle.hidden = true; on.hidden = false;
    on.style.animation = 'none'; void on.offsetWidth; on.style.animation = '';
  }
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      select(current === i ? -1 : i);
      if (current >= 0 && window.matchMedia('(max-width:980px)').matches) {
        var r = shop.querySelector('.shop-panel').getBoundingClientRect();
        if (r.top > window.innerHeight * 0.8) shop.querySelector('.shop-panel').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });
  document.getElementById('spPrev').addEventListener('click', function () { select((current - 1 + btns.length) % btns.length); });
  document.getElementById('spNext').addEventListener('click', function () { select((current + 1) % btns.length); });
  document.getElementById('spAll').addEventListener('click', function () { var b = btns[current]; select(-1); if (b) b.focus(); });

  /* ---------- mishri: crystals → grinder → powder → bowl ---------- */
  var scene = document.getElementById('miScene'), timers = [];
  function playMishri() {
    timers.forEach(clearTimeout); timers = [];
    scene.className = 'mi-scene';
    if (reduce) { scene.classList.add('s1', 's4'); return; }
    void scene.offsetWidth;
    var steps = [[50, 's1'], [1100, 's2'], [2100, 's3'], [3200, 's4']];
    steps.forEach(function (st) { timers.push(setTimeout(function () { scene.classList.add(st[1]); if (st[1] === 's4') scene.classList.remove('s2'); }, st[0])); });
    timers.push(setTimeout(function () { scene.classList.add('s5'); }, 4400));
  }
  document.getElementById('miPlay').addEventListener('click', playMishri);
  scene.addEventListener('click', playMishri);

  /* ---------- the label: opens like a book, lens on desktop, enlarge to read ---------- */
  var book = document.getElementById('lbBook'), openBtn = document.getElementById('lbOpen');
  var lens = book.querySelector('.lb-lens'), pageImg = book.querySelector('.lb-page img');
  var lbx = document.getElementById('lbx'), zoomBtn = document.getElementById('lbxZoom'), lastFocus = null;
  function openViewer() {
    lastFocus = document.activeElement;
    lbx.hidden = false; lbx.classList.remove('zoomed'); zoomBtn.setAttribute('aria-pressed', 'false'); zoomBtn.textContent = 'Zoom in';
    document.documentElement.style.overflow = 'hidden';
    document.getElementById('lbxClose').focus();
  }
  function closeViewer() {
    lbx.hidden = true; document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  openBtn.addEventListener('click', function () {
    if (!book.classList.contains('open')) { book.classList.add('open'); openBtn.setAttribute('aria-label', 'Enlarge the real label photograph to read it'); return; }
    openViewer();
  });
  document.getElementById('lbxClose').addEventListener('click', closeViewer);
  lbx.addEventListener('click', function (e) { if (e.target === lbx) closeViewer(); });
  document.addEventListener('keydown', function (e) { if (!lbx.hidden && e.key === 'Escape') closeViewer(); });
  zoomBtn.addEventListener('click', function () {
    var z = lbx.classList.toggle('zoomed');
    zoomBtn.setAttribute('aria-pressed', String(z)); zoomBtn.textContent = z ? 'Fit to screen' : 'Zoom in';
    if (z) { var sc = document.getElementById('lbxScroll'); sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) * 0.1; sc.scrollTop = 0; }
  });
  // magnifying lens (mouse only)
  var page = book.querySelector('.lb-page');
  page.addEventListener('mousemove', function (e) {
    if (!book.classList.contains('open')) return;
    var r = pageImg.getBoundingClientRect(), pr = page.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top, Z = 2.4;
    if (x < 0 || y < 0 || x > r.width || y > r.height) { lens.style.opacity = 0; return; }
    lens.style.opacity = 1;
    lens.style.left = (e.clientX - pr.left) + 'px'; lens.style.top = (e.clientY - pr.top) + 'px';
    lens.style.backgroundImage = 'url(' + pageImg.currentSrc + ')';
    lens.style.backgroundSize = (r.width * Z) + 'px ' + (r.height * Z) + 'px';
    lens.style.backgroundPosition = (-(x * Z - 85)) + 'px ' + (-(y * Z - 85)) + 'px';
  });
  page.addEventListener('mouseleave', function () { lens.style.opacity = 0; });

  /* ---------- reveals + autoplay when in view ---------- */
  var reveal = Array.prototype.slice.call(root.querySelectorAll('.ig-open, .shop, .mi, .lb, .tr'));
  reveal.forEach(function (el) { el.classList.add('rvl'); });
  if (!('IntersectionObserver' in window) || reduce) {
    reveal.forEach(function (el) { el.classList.add('in'); });
    playMishri();
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); io.unobserve(e.target);
        if (e.target.classList.contains('mi')) setTimeout(playMishri, 300);
        if (e.target.classList.contains('lb')) setTimeout(function () { book.classList.add('open'); openBtn.setAttribute('aria-label', 'Enlarge the real label photograph to read it'); }, 900);
      });
    }, { threshold: 0.25 });
    reveal.forEach(function (el) { io.observe(el); });
  }
})();

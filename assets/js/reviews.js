/* =========================================================
   CREAMY DELIGHT — Chapter 06: review reveal studio
   ========================================================= */
(function () {
  'use strict';
  var root = document.getElementById('reviews'); if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var R = [   // real Google reviews — exact wording, first names only
    { n: 'Message 01', who: 'Mithun', t: 'The gelatos were exceptional especially the pistachio. Tried the hazelnut as well and loved it!', c: '#9BC46F', c2: '#C9A27A' },
    { n: 'Message 02', who: 'Madhavi', t: 'Absolutely loved the gelato and coffee! Everything was delicious and fresh, and the ambiance was cozy, relaxing… definitely worth visiting!!', c: '#F4AEB6', c2: '#8E664A' },
    { n: 'Message 03', who: 'Rajesh', t: 'Mango gelato tasted just like biting in to a fresh fruit, not very sweet but very flavourful. Texture of the gelato was creamy, smooth and dense.', c: '#F2A33A', c2: '#F6B94A' }
  ];
  var studio = document.getElementById('rvStudio'), objs = [].slice.call(root.querySelectorAll('.rv-obj'));
  var letter = document.getElementById('rvLetter'), body = letter.querySelector('.rv-body'), hint = letter.querySelector('.rv-hint');
  var cur = -1;
  function open(i) {
    if (i === cur) return; cur = i;
    var r = R[i];
    objs.forEach(function (o, k) { o.setAttribute('aria-pressed', String(k === i)); o.classList.toggle('on', k === i); o.classList.toggle('back', k !== i); });
    studio.style.setProperty('--acc', r.c); studio.style.setProperty('--acc2', r.c2);
    hint.hidden = true; body.hidden = false;
    document.getElementById('rvNum').textContent = r.n;
    document.getElementById('rvQuote').textContent = '“' + r.t + '”';
    document.getElementById('rvFrom').innerHTML = '<b>' + r.who + '</b> · Google review';
    letter.classList.remove('unfold'); void letter.offsetWidth; letter.classList.add('unfold');
  }
  objs.forEach(function (o, i) { o.addEventListener('click', function () { open(i); if (window.matchMedia('(max-width:760px)').matches) { var t = letter.getBoundingClientRect().top; if (t > window.innerHeight * .75) letter.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); } }); });

  /* arrive: panels slide, ribbon draws, objects drop in, first message opens */
  function arrive(el, cb) {
    if (reduce || !('IntersectionObserver' in window)) { el.classList.add('in'); cb && cb(); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { el.classList.add('in'); io.disconnect(); cb && cb(); } }, { threshold: .3 });
    io.observe(el);
  }
  arrive(studio, function () { setTimeout(function () { if (cur < 0) open(0); }, reduce ? 0 : 900); });
  /* 250 repeat customers: count up once when it first comes into view */
  var cnt = document.getElementById('rvCnt'), TARGET = 250;
  var canAnimate = !reduce && ('IntersectionObserver' in window) && ('requestAnimationFrame' in window);
  if (canAnimate) cnt.textContent = '0';
  arrive(document.getElementById('rvCount'), function () {
    if (!canAnimate) { cnt.textContent = String(TARGET); return; }
    var t0 = null, D = 1600;
    (function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      cnt.textContent = String(Math.round(TARGET * e));
      if (k < 1) requestAnimationFrame(step); else cnt.textContent = String(TARGET);
    })(performance.now());
  });
  arrive(root.querySelector('.rv-open'));

  /* suggestion card */
  var card = document.getElementById('sgCard'), inner = document.getElementById('sgIn');
  card.addEventListener('click', function () {
    var openNow = card.getAttribute('aria-expanded') !== 'true';
    card.setAttribute('aria-expanded', String(openNow)); inner.hidden = !openNow;
    root.querySelector('.sg').classList.toggle('open', openNow);
  });
})();

/* CREAMY DELIGHT — Chapter 08: Instagram stories play on tap (one at a time) */
(function () {
  'use strict';
  var stories = [].slice.call(document.querySelectorAll('.ix-play'));
  function stop(b) { var v = b.querySelector('video'); v.pause(); b.classList.remove('playing'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^Pause/, 'Play')); }
  stories.forEach(function (b) {
    var v = b.querySelector('video'), bar = b.querySelector('.ix-bar i');
    v.addEventListener('timeupdate', function () { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
    b.addEventListener('click', function () {
      if (b.classList.contains('playing')) { stop(b); return; }
      stories.forEach(function (o) { if (o !== b && o.classList.contains('playing')) stop(o); });
      v.preload = 'auto';
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      b.classList.add('playing'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^Play/, 'Pause'));
    });
  });
  // pause stories that scroll out of view
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && e.target.classList.contains('playing')) stop(e.target); }); }, { threshold: 0 });
    stories.forEach(function (b) { io.observe(b); });
    var sec = document.getElementById('insta');
    var io2 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sec.classList.add('in'); io2.disconnect(); } }, { threshold: .15 });
    if (sec) io2.observe(sec);
  } else { var s = document.getElementById('insta'); if (s) s.classList.add('in'); }
})();

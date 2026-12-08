/* =========================================================
   Creamy Delight — hero motion (hero.js)
   • As you scroll, the plates in the band glide apart and the centre one shrinks,
     so the next section slides in — nothing vanishes abruptly.
   • The header frosts over once you scroll.
   ========================================================= */
(function () {
  'use strict';
  var hero = document.getElementById('hero');
  var nav = document.querySelector('.nav');
  if (!hero) return;
  var band = document.getElementById('plumy');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('scrolled', y > 20);
    if (still) return;
    var p = Math.min(1, Math.max(0, y / (hero.offsetHeight * 0.75)));   // 0 at the top → 1 as the hero leaves
    var e = p * p * (3 - 2 * p);                                         // smooth ease
    if (band) band.style.setProperty('--spread', (e * 1.4).toFixed(3));   // side plates glide outward, centre shrinks
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

/* =========================================================
   Creamy Delight — hero motion (hero.js)
   • As you scroll, the hero's products glide out of the way (left one left, right one right,
     the centre one sinks and shrinks) so the next section slides in — nothing vanishes abruptly.
   • The header frosts over once you scroll.
   ========================================================= */
(function () {
  'use strict';
  var hero = document.getElementById('hero');
  var nav = document.querySelector('.nav');
  if (!hero) return;
  var left = hero.querySelector('.hp-left'), right = hero.querySelector('.hp-right'), centre = hero.querySelector('.hp-center');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('scrolled', y > 20);
    if (still) return;
    var p = Math.min(1, Math.max(0, y / (hero.offsetHeight * 0.75)));   // 0 at the top → 1 as the hero leaves
    var e = p * p * (3 - 2 * p);                                         // smooth ease
    if (left) left.style.transform = 'translate(' + (-70 * e) + 'vw,' + (10 * e) + 'vh) rotate(' + (-18 * e) + 'deg)';
    if (right) right.style.transform = 'translate(' + (70 * e) + 'vw,' + (-6 * e) + 'vh) rotate(' + (18 * e) + 'deg)';
    if (centre) { centre.style.transform = 'translateY(' + (-8 * e) + 'vh) scale(' + (1 - 0.4 * e) + ')'; centre.style.opacity = String(1 - 0.7 * e); }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

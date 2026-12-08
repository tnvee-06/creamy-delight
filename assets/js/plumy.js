/* =========================================================
   Creamy Delight — Plumy-style band under "Freshness is a journey." (plumy.js)
   Every 2 s: the plates slide one place to the left (a new one comes in from the right),
   the phrase changes to the next one, and the band's colour changes. Loops forever.
   Laptop/tablet: three plates in a row. Phone: one plate at a time.
   Pauses when the band is off screen; holds still for reduced-motion visitors.
   ========================================================= */
(function () {
  'use strict';
  var band = document.getElementById('plumy');
  if (!band) return;
  var track = band.querySelector('.pl-track');
  var wordBox = band.querySelector('.pl-word');

  var ITEMS = [   // only Tanvee's three plates, in this order, looping
    { img: 'plumy-cheesecake.png', alt: 'Blueberry cheesecake slice on a striped plate' },
    { img: 'plumy-layer-cake.png', alt: 'Layered cake slice with a strawberry' },
    { img: 'plumy-rolls.png',      alt: 'Baked rolls on a dotted plate' }
  ];
  var WORDS = [   // Creamy Delight's philosophy, one phrase at a time
    { t: 'Freshly ground',       bg: '#BFE2F5' },   // natural blue
    { t: 'Wholesome by choice',  bg: '#F8DCE1' },   // tea rose, softened
    { t: 'Crafted with purpose', bg: '#E9D9EC' }    // dahlia mauve, softened
  ];

  // five plates: offsets -2 (hidden left), -1, 0 (centre), 1, 2 (hidden right)
  var plates = [], next = 0;
  function fill(el) {
    var it = ITEMS[next % ITEMS.length]; next++;
    var f = el.querySelector('img'); f.src = 'assets/img/' + it.img; f.alt = it.alt;
  }
  [-2, -1, 0, 1, 2].forEach(function (o) {
    var el = document.createElement('figure');
    el.className = 'pl-plate'; el.dataset.o = o;
    el.innerHTML = '<img alt="">';
    fill(el); track.appendChild(el); plates.push(el);
  });

  var w = 0;
  function step() {
    // plates: everyone moves one place left; the one that leaves jumps to the far right with a new treat
    plates.forEach(function (el) {
      var o = +el.dataset.o - 1;
      if (o < -2) {
        el.classList.add('jump'); el.dataset.o = 2; fill(el);
        void el.offsetWidth; el.classList.remove('jump');
      } else el.dataset.o = o;
    });
    // word rolls up, colour changes
    w = (w + 1) % WORDS.length;
    var old = wordBox.querySelector('.cur'), nu = document.createElement('span');
    nu.textContent = WORDS[w].t; nu.className = 'in'; wordBox.appendChild(nu);
    void nu.offsetWidth; nu.className = 'cur';
    if (old) { old.className = 'out'; setTimeout(function () { old.remove(); }, 800); }
    band.style.backgroundColor = WORDS[w].bg;
  }

  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timer = null;
  function play() { if (!timer && !still) timer = setInterval(step, 2000); }
  function pause() { clearInterval(timer); timer = null; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { en[0].isIntersecting ? play() : pause(); }).observe(band);
  } else play();
})();

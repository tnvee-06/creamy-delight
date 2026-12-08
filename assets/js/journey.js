/* =========================================================
   Creamy Delight — the journey flight (journey.js)
   When the chapter comes into view (once), a little vintage plane tells the story:
   UK: drawings appear, plane rolls down the runway and takes off →
   US: the skyline draws in, the plane lands, a short pause (Chapter 02) →
   India: takes off again, Hyderabad and the wheat appear, it lands; wheat sways, flour drifts →
   the drawing gives way to a real photo of Creamy Delight's bread.
   It runs on its own clock, so it never depends on how fast someone scrolls.
   Desktop flies a horizontal route; phones fly a vertical one (two SVGs, the visible one is used).
   ========================================================= */
(function () {
  'use strict';
  var sec = document.getElementById('journey');
  if (!sec || !sec.classList.contains('jny')) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function visibleSvg() {
    var wide = sec.querySelector('.j-wide');
    return (wide && getComputedStyle(wide).display !== 'none') ? wide : sec.querySelector('.j-tall');
  }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }   // gentle start (take-off roll) and gentle end (landing roll)

  // place the plane at fraction t of a path, nose following the path (clamped for a believable climb/descent)
  function place(svg, plane, path, t) {
    var L = path.getTotalLength(), p = path.getPointAtLength(L * t), q = path.getPointAtLength(Math.min(L, L * t + 2));
    var r = path.getPointAtLength(Math.max(0, L * t - 2));
    var dx = q.x - r.x, dy = q.y - r.y, left = dx < -0.01;
    var a = Math.atan2(dy, left ? -dx : dx) * 180 / Math.PI;
    a = Math.max(-20, Math.min(20, a));
    var s = svg.classList.contains('j-tall') ? 0.85 : 1.3;
    plane.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') scale(' + (left ? -s : s) + ' ' + s + ') rotate(' + a.toFixed(1) + ')');
  }

  function fly(svg, legId, maskSel, dur, onProgress) {
    var path = svg.querySelector(legId), plane = svg.querySelector('.plane'), mask = svg.querySelector(maskSel);
    return new Promise(function (done) {
      var t0 = null;
      function frame(now) {
        if (t0 === null) t0 = now;
        var u = Math.min(1, (now - t0) / dur), t = ease(u);
        place(svg, plane, path, t);
        if (mask) mask.style.strokeDashoffset = String(1 - t);
        if (onProgress) onProgress(u);
        if (u < 1) requestAnimationFrame(frame); else done();
      }
      requestAnimationFrame(frame);
    });
  }
  // phones: before flying to the next country, wait until that part of the drawing has scrolled into view
  function waitInView(svg, vbY) {
    if (!svg.classList.contains('j-tall')) return Promise.resolve();
    return new Promise(function (done) {
      (function check() {
        var r = svg.getBoundingClientRect(), y = r.top + vbY * (r.height / 1300);
        if (y < window.innerHeight * 0.9) done(); else requestAnimationFrame(check);
      })();
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function on(c) { sec.classList.add(c); }

  function parkAll(svg) {   // static ending (reduced motion)
    on('s-uk'); on('s-us'); on('s-in'); on('s-landed'); on('s-photo'); on('s-done');
    place(svg, svg.querySelector('.plane'), svg.querySelector('[id$="2"].leg'), 1);
  }

  function run() {
    var svg = visibleSvg();
    if (still) { parkAll(svg); return; }
    var id = svg.classList.contains('j-tall') ? 'T' : 'W';
    place(svg, svg.querySelector('.plane'), svg.querySelector('#leg' + id + '1'), 0);
    on('s-uk');                                                       // Scene 1: the UK draws in, plane on the runway
    wait(1600)
      .then(function () { return waitInView(svg, 560); })             // (phones) the US is coming into view
      .then(function () {                                             // take-off from the UK…
        var usShown = false;
        return fly(svg, '#leg' + id + '1', '.tm1', 4400, function (u) { if (!usShown && u > .42) { usShown = true; on('s-us'); } });
      })
      .then(function () { return wait(1300); })                       // …landed in the US: Chapter 02, a short pause
      .then(function () { return waitInView(svg, 980); })             // (phones) India is coming into view
      .then(function () {
        var inShown = false;
        return fly(svg, '#leg' + id + '2', '.tm2', 4600, function (u) { if (!inShown && u > .4) { inShown = true; on('s-in'); } });
      })
      .then(function () { on('s-landed'); return wait(1400); })      // landed in India: Freshly churned in India.
      .then(function () { on('s-photo'); on('s-done'); });           // the drawing arrives in the real kitchen
  }

  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); run(); }
    }, { threshold: 0.3 });
    io.observe(sec.querySelector('.jny-stage'));
  } else run();
})();

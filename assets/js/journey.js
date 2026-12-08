/* =========================================================
   Creamy Delight — the journey flight (journey.js)
   When the chapter comes into view (once), a little sticker-plane tells the story in about 6 seconds:
   UK stickers pop on, the plane rolls and takes off → US stickers pop on, it lands (brief stop) →
   takes off again → India stickers pop on, it lands → the owner's kitchen video melts in.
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
    var s = svg.classList.contains('j-tall') ? 1.15 : 1.6;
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
        var r = svg.getBoundingClientRect(), y = r.top + vbY * (r.height / 1210);
        if (y < window.innerHeight * 0.9) done(); else requestAnimationFrame(check);
      })();
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function on(c) { sec.classList.add(c); }

  function parkAll(svg) {   // static ending (reduced motion)
    on('s-uk'); on('s-us'); on('s-in'); on('s-landed'); on('s-done');
    place(svg, svg.querySelector('.plane'), svg.querySelector('[id$="2"].leg'), 1);
  }

  function playVideo() {
    var v = sec.querySelector('.jny-video video'); if (!v) return;
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  function run() {
    var svg = visibleSvg();
    if (still) { parkAll(svg); playVideo(); return; }
    var id = svg.classList.contains('j-tall') ? 'T' : 'W';
    place(svg, svg.querySelector('.plane'), svg.querySelector('#leg' + id + '1'), 0);
    on('s-uk');                                                       // UK stickers pop on, plane on the runway
    wait(500)
      .then(function () { return waitInView(svg, 520); })             // (phones) the US is coming into view
      .then(function () {                                             // take off from the UK, quick flight to the US
        var shown = false;
        return fly(svg, '#leg' + id + '1', '.tm1', 2100, function (u) { if (!shown && u > .5) { shown = true; on('s-us'); } });
      })
      .then(function () { return wait(450); })                        // brief stop in the US
      .then(function () { return waitInView(svg, 920); })             // (phones) India is coming into view
      .then(function () {
        var shown = false;
        return fly(svg, '#leg' + id + '2', '.tm2', 2300, function (u) { if (!shown && u > .5) { shown = true; on('s-in'); } });
      })
      .then(function () { on('s-landed'); on('s-done'); playVideo(); });   // landed in India → the kitchen video melts in
  }

  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); run(); }
    }, { threshold: 0.3 });
    io.observe(sec.querySelector('.jny-stage'));
  } else run();
})();

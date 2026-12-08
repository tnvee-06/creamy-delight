/* =========================================================
   CREAMY DELIGHT — Chapter 07: Visit us
   live café status (Hyderabad time, 8 AM – 1 AM) · copy address · reveals
   ========================================================= */
(function () {
  'use strict';
  var root = document.getElementById('visit'); if (!root) return;
  var OPEN = 8 * 60, CLOSE = 25 * 60;           // 8:00 AM to 1:00 AM the next day, in minutes
  function istNow() { var d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 330) * 60000); }
  function fmt(mins) { var h = Math.floor(mins / 60), m = mins % 60; return (h ? h + ' h ' : '') + m + ' min'; }
  function tick() {
    var t = istNow(), m = t.getHours() * 60 + t.getMinutes();
    var mm = m < 60 ? m + 1440 : m;              // 00:00–00:59 still belongs to the previous day's opening
    var open = mm >= OPEN && mm < CLOSE;
    var st = document.getElementById('vzStatus');
    st.classList.toggle('open', open); st.classList.toggle('closed', !open);
    document.getElementById('vzState').textContent = open ? 'Open now' : 'Closed now';
    document.getElementById('vzNext').textContent = open
      ? 'Closes at 1:00 AM · in ' + fmt(CLOSE - mm)
      : 'Opens at 8:00 AM · in ' + fmt(OPEN - m);
    // the little café clock shows Hyderabad time
    var hr = (t.getHours() % 12) * 30 + t.getMinutes() * 0.5, mi = t.getMinutes() * 6;
    document.getElementById('vzH').setAttribute('transform', 'rotate(' + hr + ' 32 32)');
    document.getElementById('vzM').setAttribute('transform', 'rotate(' + mi + ' 32 32)');
  }
  tick(); setInterval(tick, 30000);

  /* copy address (works even where the clipboard API is blocked) */
  var addr = document.getElementById('vzAddr').textContent.trim(), note = document.getElementById('vzCopied');
  document.getElementById('vzCopy').addEventListener('click', function () {
    function done() { note.textContent = 'Address copied ✓'; setTimeout(function () { note.textContent = ''; }, 2500); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = addr; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, addr.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove(); if (ok) done(); else note.textContent = 'Press and hold the address above to copy it.';
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(addr).then(done, fallback); else fallback();
  });

  /* reveals */
  var els = root.querySelectorAll('.vz-open, .vz-art, .vz-info');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .2 });
  els.forEach(function (e) { io.observe(e); });
})();

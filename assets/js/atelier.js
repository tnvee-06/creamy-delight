/* =========================================================
   CREAMY DELIGHT — Chapter 05: The cake atelier
   reveals · process line · live commission card · WhatsApp enquiry
   ========================================================= */
(function () {
  'use strict';
  var root = document.getElementById('cakes'); if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return root.querySelector(s); };

  /* reveal pieces as they arrive */
  var els = root.querySelectorAll('.at-open, .mk-s, .at-note, .fl-steps li, .cm, .at-close');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.2 });
    els.forEach(function (e) { io.observe(e); });
  }
  /* the line connecting the four stages draws as you scroll */
  var mk = $('.mk');
  function line() {
    if (!mk) return;
    var r = mk.getBoundingClientRect(), vh = window.innerHeight;
    var p = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
    mk.style.setProperty('--p', p.toFixed(3));
  }
  window.addEventListener('scroll', line, { passive: true }); window.addEventListener('resize', line); line();

  /* commission card follows the form */
  var form = document.getElementById('cakeForm'), err = document.getElementById('formError');
  var cc = { occ: $('#ccOcc'), date: $('#ccDate'), size: $('#ccSize'), idea: $('#ccIdea'), name: $('#ccName') };
  var dateIn = form.querySelector('[name=date]');
  var flSel = form.querySelector('[name=flavour]');
  try {
    var cakes = (typeof MENU !== 'undefined' ? MENU[0].items : []).map(function (c) { return c.n; });
    flSel.insertAdjacentHTML('beforeend', cakes.map(function (n) { return '<option>' + n + '</option>'; }).join('') + '<option>Something else — I’ll describe it</option>');
  } catch (e) {}
  cc.flav = $('#ccFlav');
  function ist() { return new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var minDate = ymd(new Date(ist().getTime() + 86400000));   // at least 24 hours' notice
  dateIn.min = minDate;
  function nice(v) { if (!v) return ''; var d = new Date(v + 'T00:00:00'); return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }); }
  function set(el, v, fallback) { el.textContent = v || fallback; el.classList.toggle('empty', !v); if (v) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }
  function sync() {
    var f = new FormData(form);
    set(cc.occ, f.get('occasion'), '—');
    set(cc.date, nice(f.get('date')), '—');
    set(cc.size, f.get('size'), '—');
    set(cc.flav, f.get('flavour'), '—');
    var idea = (f.get('idea') || '').trim();
    set(cc.idea, idea ? (idea.length > 120 ? idea.slice(0, 117) + '…' : idea) : '', 'Your idea will appear here…');
    cc.name.textContent = (f.get('name') || '').trim() || 'you';
    err.textContent = '';
  }
  form.addEventListener('input', sync); form.addEventListener('change', sync);

  var _err = err; new MutationObserver(function(){ if (_err.textContent) _err.scrollIntoView({ behavior: 'smooth', block: 'center' }); }).observe(err, { childList: true, characterData: true, subtree: true });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), idea = (f.get('idea') || '').trim(), name = (f.get('name') || '').trim();
    if (!f.get('occasion')) { err.textContent = 'Tell us what we’re celebrating first.'; return; }
    if (!f.get('date')) { err.textContent = 'Pick the date you need the cake.'; dateIn.focus(); return; }
    if (f.get('date') < minDate) { err.textContent = 'Please choose a date at least 24 hours away — every sponge is baked after your order.'; dateIn.focus(); return; }
    if (!f.get('size')) { err.textContent = 'Choose a size.'; return; }
    if (!f.get('flavour')) { err.textContent = 'Pick a flavour from our menu.'; flSel.focus(); return; }
    if (!idea) { err.textContent = 'Tell us a little about your cake idea.'; form.querySelector('[name=idea]').focus(); return; }
    var msg = 'Hello Creamy Delight! I would love to enquire about a custom cake.\n\n' +
      'Occasion: ' + f.get('occasion') + '\n' +
      'Date required: ' + nice(f.get('date')) + '\n' +
      'Size: ' + f.get('size') + '\n' +
      'Flavour: ' + f.get('flavour') + '\n' +
      'Design/flavour idea: ' + idea + '\n' +
      (name ? 'Name: ' + name + '\n' : '') +
      '\nThis is an enquiry, not a confirmed order. Could you please let me know if this can be arranged and confirm the details?';
    var url = 'https://wa.me/919550706888?text=' + encodeURIComponent(msg);
    var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    var sent = form.querySelector('.cm-sent'); if (sent) { sent.hidden = false; sent.querySelector('a').href = url; }
  });
})();

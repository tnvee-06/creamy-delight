/* =========================================================
   CREAMY DELIGHT — script.js
   Small, commented JavaScript for:
   1. loader + intro (plays once per visit, can be skipped)
   2. live "open now" status + countdown
   3. menu (from the owner's official menu), search, tabs
   4. WhatsApp order basket
   5. gelato cups, cake counter, potion-bottle reviews
   6. scroll reveals, custom-cake form
   ========================================================= */

const WHATSAPP = '919550706888';            // owner-confirmed number for orders
const OPEN_HOUR = 8, CLOSE_HOUR = 24;        // café: every day, 8 AM – 12 midnight
const MAPS = 'https://maps.app.goo.gl/UXYoqAKsunfEuxSb9';
const ADDRESS = 'G3, Ground Floor, SMR Vinay Iconia Plaza, Botanical Garden Road, opp. Aparna Luxor Apartments, Kondapur, Hyderabad';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);

/* ---------- helpers ---------- */
function waLink(text){ return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`; }
function rupees(n){ return '₹' + n.toLocaleString('en-IN'); }
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),1800); }

/* =========================================================
   1. LOADER + INTRO
   ========================================================= */
window.addEventListener('load', () => {
  setTimeout(() => $('#loader').classList.add('gone'), 900);
  let seen = false;
  try { seen = sessionStorage.getItem('cdIntroSeen') === '1'; } catch(e){}
  if (seen || reduceMotion) endIntro(); else setTimeout(playIntro, 1100);
});

let introTimers = [];
function playIntro(){
  const intro = $('#intro');
  document.body.classList.add('intro-on');
  intro.className = '';
  // each step adds a class; the CSS does the animation
  const steps = [['s1',200],['s2',1300],['s3',2400],['s4',3600],['s5',6100],['s6',7000]];
  steps.forEach(([cls,t]) => introTimers.push(setTimeout(() => intro.classList.add(cls), t)));
  introTimers.push(setTimeout(endIntro, 8800));
}
function endIntro(){
  introTimers.forEach(clearTimeout); introTimers = [];
  document.body.classList.remove('intro-on');
  try { sessionStorage.setItem('cdIntroSeen','1'); } catch(e){}
}
$('#skipIntro').addEventListener('click', endIntro);
$('#replayIntro').addEventListener('click', () => { window.scrollTo(0,0); playIntro(); });

/* =========================================================
   2. LIVE OPEN / CLOSED STATUS (Indian time)
   ========================================================= */
function istNow(){
  const now = new Date();
  return new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
}
function updateStatus(){
  const t = istNow(), h = t.getHours() + t.getMinutes()/60;
  const open = h >= OPEN_HOUR && h < CLOSE_HOUR;
  const chip = $('#statusChip');
  chip.classList.toggle('open', open);
  let left = '';
  if (open){
    const mins = Math.round((CLOSE_HOUR - h) * 60);
    left = `${Math.floor(mins/60)}h ${mins%60}m`;
    chip.querySelector('span').textContent = 'Open now · till 12 midnight · Kondapur';
    $('#countdown').innerHTML = `🟢 Open right now — you've got <b>${left}</b> for a midnight-worthy scoop.`;
  } else {
    chip.querySelector('span').textContent = 'Closed now · opens 8 AM · Kondapur';
    $('#countdown').innerHTML = `🌙 We're closed right now. Doors open at <b>8 AM</b> — fresh bread waiting.`;
  }
}
updateStatus(); setInterval(updateStatus, 60000);

/* =========================================================
   3. MENU — from the owner's official 7-page menu
   p = price, sizes = [[label, price]], img = photo if we have one
   ========================================================= */
const MENU = [
 { cat:'Healthy Cakes', items:[
   {n:'Golden Vanilla Cake', d:'Organic whole wheat, premium butter cream, pure vanilla', sizes:[['0.5 kg',950],['1 kg',1785]], img:'plate-vanilla.png', badge:'Best-seller'},
   {n:'Pineapple Cake', d:'Fresh pineapple compote in a soft wheat base', sizes:[['0.5 kg',950],['1 kg',1875]]},
   {n:'Butterscotch Cake', d:'Buttery, caramel-flavoured cake, rich butterscotch frosting', sizes:[['0.5 kg',950],['1 kg',1849]], img:'cake-butterscotch.jpg'},
   {n:'Belgian Chocolate Cake', d:'High-quality Belgian chocolate, dark ganache', sizes:[['0.5 kg',1750],['1 kg',3425]], img:'cake-belgian.jpg', badge:'Best-seller'},
   {n:'Plum Cake', d:'Plums, raisins and nuts · A2 ghee option +₹1050/kg', sizes:[['0.5 kg',900],['1 kg',1750]], img:'cake-plum.jpg'},
   {n:'Mango Cake', d:'Fresh mango pulp in a soft wheat base', sizes:[['0.5 kg',950],['1 kg',1850]], img:'cake-mango.jpg'},
   {n:'Cheese Cake', d:'1 kg', p:2800, img:'cake-cheesecake.jpg'},
   {n:'Basque Cheese Cake', d:'1 kg', p:2800},
   {n:'Banana Walnut Tea Time Cake', d:'Ask at the counter for today\'s price', img:'teatime-cake.jpg'}
 ]},
 { cat:'Gelato', items:[
   ...['Pistachio','Blueberry Cheesecake','Hazelnut','Ferrero Rocher','Snickers','Black Forest','Golden Vanilla','Roasted Almond','Vegan Chocolate'].map(n=>({n, d:'Signature flavour', p:175, gel:true})),
   ...['Otto Caramel Biscotto','Strawberry','Forest Berry','Coffee Caramel','Mango','Yogurt Amarena Cherry','Custard Apple','Jamun'].map(n=>({n, d:'Classic flavour', p:150, gel:true})),
   {n:'Signature take-away tub', sizes:[['210 g',395],['420 g',745],['850 g',1375]]},
   {n:'Classic take-away tub', sizes:[['210 g',345],['420 g',645],['850 g',1175]]}
 ]},
 { cat:'Pastries & Desserts', items:[
   {n:'Vanilla Cup Cake',p:115,img:'cupcake-vanilla.jpg'},{n:'Chocolate Cup Cake',p:125,img:'cupcake-chocolate.jpg'},{n:'Biscoff Cup Cake',p:115},
   {n:'Belgian Chocolate Jar',p:250,img:'jar-belgian.jpg'},{n:'Doughnut',p:110},
   {n:'Banana Walnut Muffin',p:115},{n:'Chocolate Chip Muffin',p:120},
   {n:'Chocolate Walnut Brownie',p:200},{n:'Chocolate Hazelnut Brownie',p:200},
   {n:'Tres Leches — Vanilla',p:245,img:'tres-leches.jpg'},{n:'Tres Leches — Strawberry',p:245},{n:'Tres Leches — Mango',p:245},{n:'Tres Leches — Coffee',p:245},
   {n:'Vanilla Pastry',p:250},{n:'Tiramisu',p:290,img:'tiramisu.jpg'},{n:'Mango Pastry',p:250},{n:'Pineapple Pastry',p:250},{n:'Chocolate Pudding',p:270,img:'choc-pudding.jpg'}
 ]},
 { cat:'Croissants & Cookies', items:[
   {n:'Butter Croissant', d:'Organic whole wheat', img:'croissant-butter.jpg', badge:'New favourite'},
   {n:'Chocolate Croissant', d:'Organic whole wheat', img:'croissant-chocolate.jpg', badge:'New favourite'},
   {n:'Pistachio Croissant', d:'Organic whole wheat', badge:'New favourite'},
   {n:'Oatmeal Cookies', d:'Pack of 10', p:300, img:'cookie-oatmeal.jpg'},
   {n:'Chocolate Chip Cookies', d:'Pack of 10', p:450, img:'cookie-choc-chip.jpg'},
   {n:'Raggi Jaggery Cookies', d:'Pack of 10', p:300}
 ]},
 { cat:'Breads & Handhelds', items:[
   {n:'Organic Whole Wheat Bread',p:150,img:'bread-whole-wheat.jpg',badge:'Best-seller'},{n:'Organic Multigrain Bread',p:185,img:'bread-multigrain.jpg'},
   {n:'Organic Millet Raagi Bread',p:185},{n:'Organic Khapli Wheat Bread',p:225},{n:'Organic Sourdough Bread',p:350,img:'bread-sourdough.jpg'},
   {n:'Korean Buns',p:195},{n:'Garlic Roll',p:110},{n:'Cinnamon Rolls',p:110},
   {n:'Burger', d:'Baked rajma protein patty · paneer–red pepper–cashew sauce', p:183, badge:'Never fried'},
   {n:'Healthy & Nutty Granola',p:400,img:'granola.jpg'},{n:'Sourdough Crackers',p:240}
 ]},
 { cat:'Pizzas', items:[
   {n:'Veggie Margherita Pizza',p:290,d:'Whole wheat base'},{n:'Veggie Primavera Pizza',p:290,d:'Whole wheat base'},
   {n:'Sourdough Veg Margherita',p:320},{n:'Sourdough Veg Primavera',p:320},
   {n:'Add-on: Paneer',p:75},{n:'Add-on: Akshayakalpa organic cheese',p:70}
 ]},
 { cat:'All-Day Breakfast', items:[
   {n:'Classic Oats',p:150,d:'Overnight soaked'},{n:'Fresh Fruits Oats',p:245,d:'Overnight soaked'},{n:'Dry Fruit & Nuts Oats',p:285,d:'Overnight soaked'},
   {n:'Corn Sandwich',p:150},{n:'Mixed Veg Sandwich',p:150},{n:'Avocado Sandwich',p:225},{n:'Paneer Sandwich',p:225},
   {n:'Sourdough Avocado Toast',p:245},{n:'Sourdough Avocado Paneer Toast',p:245},{n:'Add-on: Paneer',p:75}
 ]},
 { cat:'Drinks', items:[
   ...['Cappuccino','Espresso','Double Espresso','Latte','Matcha Latte','Caffè Mocha','Americano'].map(n=>({n,p:90,d:'Hot'})),
   {n:'Hot Chocolate',p:190,d:'Hot'},{n:'Fresh Tea',d:'Hot · ask at the counter'},{n:'Green Tea',d:'Hot · ask at the counter'},{n:'Jasmine Tea',d:'Hot · ask at the counter'},
   ...['Cold Coffee','Iced Mocha','Iced Americano','Iced Matcha Latte','Plain Frappe','Vanilla Frappe','Orange Frappe','Chocolate Frappe','Matcha Frappe','Banana Smoothie','Avocado Smoothie','Dry Fruit Smoothie','Oats Smoothie','Chocolate Smoothie','Classic Gelato Shake','Signature Gelato Shake'].map(n=>({n,p:190,d:'Cold'})),
   {n:'Affogato',p:225}
 ]}
];
const DOT_COLOURS = ['#DC7178','#A64F82','#DA3D58','#AC4B55','#13294B','#7FB6D6'];

let activeCat = 'Healthy Cakes';   // start on one category so the page stays short; 'All' shows everything
function renderTabs(){
  const cats = ['All', ...MENU.map(g=>g.cat)];
  $('#menuTabs').innerHTML = cats.map(c=>`<button role="tab" class="${c===activeCat?'on':''}" data-cat="${c}">${c}</button>`).join('');
}
function renderMenu(){
  const q = $('#menuSearch').value.trim().toLowerCase();
  let html = '', i = 0, found = 0;
  MENU.forEach(g => {
    if (activeCat!=='All' && g.cat!==activeCat) return;
    const items = g.items.filter(it => !q || (it.n+' '+(it.d||'')+' '+g.cat).toLowerCase().includes(q));
    if (!items.length) return;
    html += `<h3 class="m-group">${g.cat}</h3>`;
    items.forEach(it => {
      found++;
      const price = it.sizes ? `from ${rupees(it.sizes[0][1])}` : (it.p ? rupees(it.p) : 'Ask us');
      const pic = it.img ? `<img src="assets/img/${it.img}" alt="" loading="lazy">`
                         : `<span class="dot" style="background:${DOT_COLOURS[i%DOT_COLOURS.length]}">${it.n[0]}</span>`;
      const key = encodeURIComponent(g.cat+'|'+it.n);
      html += `<div class="m-item" style="animation-delay:${Math.min(i,20)*25}ms">${pic}
        <p class="m-name">${it.n}${it.badge?`<span class="badge">${it.badge}</span>`:''}${it.d?`<small>${it.d}</small>`:''}</p>
        <span class="m-price">${price}</span>
        <button class="m-add" data-key="${key}" aria-label="Add ${it.n} to order">+</button></div>`;
      i++;
    });
  });
  $('#menuList').innerHTML = found ? html : `<p class="m-group">Nothing found — try another word, or <a href="${waLink('Hi Creamy Delight! Do you have…')}" target="_blank" rel="noopener">ask us on WhatsApp</a>.</p>`;
}
function findItem(key){
  const [cat,name] = decodeURIComponent(key).split('|');
  return MENU.find(g=>g.cat===cat).items.find(it=>it.n===name);
}
$('#menuTabs').addEventListener('click', e => { if(e.target.dataset.cat){ activeCat=e.target.dataset.cat; renderTabs(); renderMenu(); }});
$('#menuSearch').addEventListener('input', renderMenu);
$('#menuList').addEventListener('click', e => {
  const b = e.target.closest('.m-add'); if(!b) return;
  const it = findItem(b.dataset.key);
  const [label,price] = it.sizes ? it.sizes[it.sizes.length>2?0:1] : [null,it.p||0];
  addToCart(it.n + (label?` (${label})`:''), price);
});
renderTabs(); renderMenu();

/* =========================================================
   4. WHATSAPP ORDER BASKET
   ========================================================= */
let cart = [];
function addToCart(name, price){
  const row = cart.find(r=>r.name===name);
  row ? row.qty++ : cart.push({name, price, qty:1});
  renderCart(); toast(`Added · ${name}`);
}
function renderCart(){
  $('#cartCount').textContent = cart.reduce((s,r)=>s+r.qty,0);
  $('#cartItems').innerHTML = cart.length ? cart.map((r,i)=>`<li><span>${r.name}</span>
     <div class="qty"><button data-i="${i}" data-d="-1" aria-label="One less">−</button>${r.qty}<button data-i="${i}" data-d="1" aria-label="One more">+</button></div>
     <b>${r.price?rupees(r.price*r.qty):'—'}</b></li>`).join('') : '<li>Your basket is empty — tap + on anything in the menu.</li>';
  $('#cartTotal').textContent = rupees(cart.reduce((s,r)=>s+r.price*r.qty,0));
}
$('#cartItems').addEventListener('click', e => {
  const b = e.target.closest('button[data-i]'); if(!b) return;
  const r = cart[b.dataset.i]; r.qty += +b.dataset.d;
  if (r.qty<=0) cart.splice(b.dataset.i,1);
  renderCart();
});
$('#openCart').addEventListener('click', () => { renderCart(); $('#cart').hidden = false; });
$('#closeCart').addEventListener('click', () => $('#cart').hidden = true);
$('#sendOrder').addEventListener('click', () => {
  if (!cart.length) return toast('Add something first 🙂');
  const lines = cart.map(r=>`• ${r.qty} × ${r.name}${r.price?` — ${rupees(r.price*r.qty)}`:''}`).join('\n');
  const total = cart.reduce((s,r)=>s+r.price*r.qty,0);
  window.open(waLink(`Hi Creamy Delight! I'd like to order:\n${lines}\nEstimated total: ${rupees(total)}`), '_blank');
});
document.querySelectorAll('.js-wa').forEach(a => { a.href = waLink(a.dataset.msg); a.target='_blank'; a.rel='noopener'; });

/* =========================================================
   5a. GELATO CUPS
   ========================================================= */
const GELATO = [
 ['Pistachio','gelato-pistachio.jpg',175,'#B9D98C'],['Ferrero Rocher','gelato-ferrero.jpg',175,'#C9A27A'],['Golden Vanilla','gelato-golden-vanilla.jpg',175,'#FBE7B5'],
 ['Blueberry Cheesecake','gelato-blueberry-cheesecake.jpg',175,'#EBD3E3'],['Hazelnut','gelato-hazelnut.jpg',175,'#D8B796'],['Black Forest','gelato-black-forest.jpg',175,'#F6D2D5'],
 ['Roasted Almond','gelato-almond.jpg',175,'#E8CFAF'],['Vegan Chocolate','gelato-vegan-chocolate.jpg',175,'#C9A27A'],['Otto Caramel Biscotto','gelato-otto.jpg',150,'#F2C14E'],
 ['Strawberry','gelato-strawberry.jpg',150,'#F9CDD5'],['Forest Berry','gelato-forest-berry.jpg',150,'#EBD3E3'],['Yogurt Amarena Cherry','gelato-amarena.jpg',150,'#F6D2D5'],
 ['Jamun','gelato-jamun.jpg',150,'#D9C2E6']
];
$('#cups').innerHTML = GELATO.map(([n,img,p,c])=>`<button class="cup" data-n="${n}" data-p="${p}" style="--c:${c}">
  <div class="cup-body"><img src="assets/img/${img}" alt="${n} gelato" loading="lazy"></div>${n}<small>${rupees(p)} · ${p===175?'Signature':'Classic'}</small></button>`).join('');
$('#cups').addEventListener('click', e => { const c=e.target.closest('.cup'); if(c) addToCart(c.dataset.n+' gelato', +c.dataset.p); });

/* =========================================================
   5b. CAKE COUNTER (size toggle changes the price)
   ========================================================= */
const counterCakes = MENU[0].items.filter(c=>c.img && c.sizes);
$('#cakeTrack').innerHTML = counterCakes.map((c,i)=>`<article class="cake-card" data-i="${i}">
   <div class="ph"><img src="assets/img/${c.img}" alt="${c.n}" loading="lazy"></div>
   <h3>${c.n}</h3><p>${c.d}</p>
   <div class="size-toggle">${c.sizes.map((s,j)=>`<button data-j="${j}" class="${j===1?'on':''}">${s[0]}</button>`).join('')}</div>
   <div class="cake-row"><span class="price">${rupees(c.sizes[1][1])}</span><button class="add">Add +</button></div></article>`).join('');
$('#cakeTrack').addEventListener('click', e => {
  const card = e.target.closest('.cake-card'); if(!card) return;
  const cake = counterCakes[card.dataset.i];
  if (e.target.dataset.j !== undefined){
    card.querySelectorAll('.size-toggle button').forEach(b=>b.classList.toggle('on', b===e.target));
    card.querySelector('.price').textContent = rupees(cake.sizes[e.target.dataset.j][1]);
  }
  if (e.target.classList.contains('add')){
    const j = [...card.querySelectorAll('.size-toggle button')].findIndex(b=>b.classList.contains('on'));
    addToCart(`${cake.n} (${cake.sizes[j][0]})`, cake.sizes[j][1]);
  }
});

/* =========================================================
   5c. POTION-BOTTLE REVIEWS (real Google reviews, first names only)
   ========================================================= */
const REVIEWS = [
 {t:'The gelatos were exceptional especially the pistachio. Tried the hazelnut as well and loved it!', who:'Mithun · Google review · Nov 2026', c:'#B9D98C'},
 {t:'Absolutely loved the gelato and coffee! Everything was delicious and fresh, and the ambiance was cozy, relaxing… definitely worth visiting!!', who:'Madhavi · Google review · Aug 2026', c:'#F6D2D5'},
 {t:'Mango gelato tasted just like biting in to a fresh fruit, not very sweet but very flavourful. Texture of the gelato was creamy, smooth and dense.', who:'Rajesh · Google review · Oct 2026', c:'#FBE7B5'}
];
$('#bottles').innerHTML = REVIEWS.map((r,i)=>`<button class="bottle" data-i="${i}" aria-label="Open review ${i+1}">
 <svg viewBox="0 0 110 230"><g class="cork"><rect x="40" y="10" width="30" height="30" rx="6" fill="#C9A27A"/></g>
  <path d="M42 40 H68 V70 C92 84 100 104 100 130 V200 C100 214 90 224 76 224 H34 C20 224 10 214 10 200 V130 C10 104 18 84 42 70 Z" fill="rgba(255,255,255,.7)" stroke="#13294B" stroke-width="3"/>
  <path d="M16 150 H94 V200 C94 210 86 218 76 218 H34 C24 218 16 210 16 200 Z" fill="${r.c}"/>
  <rect x="34" y="120" width="42" height="60" rx="4" fill="#FFFDF6" transform="rotate(-6 55 150)"/>
  <g class="tag"><path d="M55 44 L80 74" stroke="#13294B" stroke-width="2"/><rect x="70" y="72" width="34" height="46" rx="8" fill="#13294B"/><text x="87" y="98" text-anchor="middle" font-size="9" font-family="Poppins" fill="#fff">CD</text></g>
 </svg><span>Pull the cork</span></button>`).join('');
$('#bottles').addEventListener('click', e => {
  const b = e.target.closest('.bottle'); if(!b) return;
  document.querySelectorAll('.bottle').forEach(x=>x.classList.toggle('open', x===b));
  const r = REVIEWS[b.dataset.i], L = $('#letter');
  L.hidden = true; void L.offsetWidth;  // restart the unroll animation
  $('#letterText').textContent = '“' + r.t + '”'; $('#letterFrom').textContent = '— ' + r.who;
  L.hidden = false;
});
$('#letterClose').addEventListener('click', () => { $('#letter').hidden = true; document.querySelectorAll('.bottle').forEach(x=>x.classList.remove('open')); });

/* =========================================================
   6. HERO PLATES SWAP · SCROLL REVEALS · FORM · COPY ADDRESS
   ========================================================= */
const plateImgs = ['plate-chocolate.png','plate-strawberry.png','plate-caramel.png','plate-vanilla.png'];
let pi = 0;
if (!reduceMotion) setInterval(() => {
  const el = $('#centerPlate'); el.style.opacity = 0;
  setTimeout(() => { pi = (pi+1)%plateImgs.length; el.src = 'assets/img/'+plateImgs[pi]; el.style.opacity = 1; }, 500);
}, 3500);

const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
}), {threshold:.2});
document.querySelectorAll('.reveal,.why-card,.journey,.stack,.rise').forEach(el => io.observe(el));

// custom cake form → WhatsApp
const flavours = MENU[0].items.map(c=>c.n.replace(' Cake','')).concat(['Something else']);
$('#flavourSelect').innerHTML = flavours.map(f=>`<option>${f}</option>`).join('');
const dateInput = $('#cakeForm [name=date]');
const tomorrow = new Date(istNow().getTime()+86400000).toISOString().slice(0,10);
dateInput.min = tomorrow;
$('#cakeForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target), err = $('#formError');
  if (!f.get('occasion').trim()) { err.textContent = 'Tell us the occasion first.'; return; }
  if (!f.get('date') || f.get('date') < tomorrow) { err.textContent = 'Please pick a date at least one day away — every sponge is baked fresh.'; return; }
  err.textContent = '';
  const msg = `Hi Creamy Delight! I'd like to order a celebration cake.\nOccasion: ${f.get('occasion')}\nDate: ${f.get('date')}\nSize: ${f.get('size')}\nFlavour: ${f.get('flavour')}\nNotes: ${f.get('notes')||'—'}`;
  window.open(waLink(msg), '_blank');
});
$('#cakeForm').addEventListener('input', () => $('#formError').textContent = '');

$('#copyAddr').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(ADDRESS); toast('Address copied'); }
  catch(e){ toast('Address: ' + ADDRESS); }
});

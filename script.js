/* =========================================================
   CREAMY DELIGHT — script.js
   Small, commented JavaScript for:
   1. opening film lives in assets/js/intro.js
   2. live "open now" status + countdown
   3. menu (from the owner's official menu), search, tabs
   4. WhatsApp order basket
   5. gelato cups, cake counter, potion-bottle reviews
   6. scroll reveals, custom-cake form
   ========================================================= */

const WHATSAPP = '919550706888';            // owner-confirmed number for orders
// opening hours live in PLACES below (café 8 AM – 1 AM, Nizampet kitchen 9 AM – 7 PM)
const MAPS = 'https://maps.app.goo.gl/UXYoqAKsunfEuxSb9';
const ADDRESS = 'G3, Ground Floor, SMR Vinay Iconia Plaza, Botanical Garden Road, opp. Aparna Luxor Apartments, Kondapur, Hyderabad';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);

/* ---------- helpers ---------- */
function waLink(text){ return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`; }
function rupees(n){ return '₹' + n.toLocaleString('en-IN'); }
function openOut(url){ const a=document.createElement('a'); a.href=url; a.target='_blank'; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove(); }
function copyText(txt, okMsg){
  const done=()=>toast(okMsg), fb=()=>{ const ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); let ok=false; try{ok=document.execCommand('copy')}catch(e){} ta.remove(); ok?done():toast(txt); };
  (navigator.clipboard && window.isSecureContext) ? navigator.clipboard.writeText(txt).then(done,fb) : fb();
}
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),1800); }

/* =========================================================
   2. LIVE OPEN / CLOSED STATUS (Indian time)
   ========================================================= */
function istNow(){
  const now = new Date();
  return new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
}
// each place has its own hours (Indian time). close > 24 means after midnight (25 = 1 AM)
const PLACES = [
  { el:'#statusCafe',    open:8, close:25, openTxt:'Open · till 1 AM', closedTxt:'Closed · opens 8 AM' },   // Kondapur café: 8 AM – 1 AM
  { el:'#statusKitchen', open:9, close:19, openTxt:'Open · till 7 PM', closedTxt:'Closed · opens 9 AM' }    // Nizampet kitchen: 9 AM – 7 PM
];
function isOpen(h, p){ return p.close > 24 ? (h >= p.open || h < p.close - 24) : (h >= p.open && h < p.close); }
function updateStatus(){
  const t = istNow(), h = t.getHours() + t.getMinutes()/60;
  PLACES.forEach(p => {
    const el = $(p.el); if (!el) return;
    const open = isOpen(h, p);
    el.classList.toggle('open', open);
    el.querySelector('em').textContent = open ? p.openTxt : p.closedTxt;
  });
  // the visit section's countdown is about the café
  const cafe = PLACES[0], cafeOpen = isOpen(h, cafe), cd = $('#countdown'); if (!cd) return;
  const minsLeft = Math.round(((h >= cafe.open ? cafe.close : cafe.close - 24) - h) * 60);
  cd.innerHTML = cafeOpen
    ? `🟢 Open right now — you've got <b>${Math.floor(minsLeft/60)}h ${minsLeft%60}m</b> for a late-night scoop.`
    : `🌙 We're closed right now. Doors open at <b>8 AM</b> — fresh bread waiting.`;
}
updateStatus(); setInterval(updateStatus, 60000);

/* =========================================================
   3. MENU — from the owner's official 7-page menu
   p = price, sizes = [[label, price]], img = photo if we have one
   ========================================================= */
const MENU = [
 { cat:'Healthy Cakes', items:[
   {n:'Golden Vanilla Cake', d:'Organic whole wheat, premium butter cream, pure vanilla', sizes:[['0.5 kg',950],['1 kg',1785]], img:'cake-golden-vanilla-v2.jpg', badge:'Best-seller'},
   {n:'Pineapple Cake', d:'Fresh pineapple compote in a soft wheat base', sizes:[['0.5 kg',950],['1 kg',1875]]},
   {n:'Butterscotch Cake', d:'Buttery, caramel-flavoured cake, rich butterscotch frosting', sizes:[['0.5 kg',950],['1 kg',1849]], img:'cake-butterscotch-v2.jpg'},
   {n:'Belgian Chocolate Cake', d:'High-quality Belgian chocolate, dark ganache', sizes:[['0.5 kg',1750],['1 kg',3425]], img:'cake-belgian-v2.jpg', badge:'Best-seller'},
   {n:'Plum Cake', d:'Plums, raisins and nuts · A2 ghee option +₹1050/kg', sizes:[['0.5 kg',900],['1 kg',1750]], img:'cake-plum-v2.jpg'},
   {n:'Mango Cake', d:'Fresh mango pulp in a soft wheat base', sizes:[['0.5 kg',950],['1 kg',1850]], img:'cake-mango-v2.jpg'},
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
/* ICONS */
/* tiny food illustrations for the menu (one consistent line style) */
const FLAV = [['chocolate','#8B5A3C'],['brownie','#7A4A30'],['coffee','#A27B5C'],['mocha','#8E664A'],['espresso','#6E4A33'],['americano','#6E4A33'],['cappuccino','#B88B66'],['latte','#C9A27A'],
 ['matcha','#A8C98A'],['pistachio','#B9D98C'],['mango','#F6B94A'],['strawberry','#F4A3B4'],['pineapple','#F7D56A'],['butterscotch','#E0A458'],['plum','#9C5A6E'],
 ['blueberry','#9AA3D8'],['avocado','#A9C77A'],['banana','#F3DC8A'],['orange','#F6A65A'],['vanilla','#F6E3B4'],['hazelnut','#C9A27A'],['ferrero','#9A6A45'],['snickers','#B07A4E'],
 ['forest','#C4577A'],['black forest','#7E2F3E'],['almond','#E8CFAF'],['jamun','#7E4A8E'],['amarena','#E8B9C4'],['custard','#EDE3C4'],['caramel','#D79A4E'],['biscoff','#C98A4E'],
 ['cheese','#F3E3B0'],['tea','#C9DDA0'],['dry fruit','#C9925E'],['oats','#E6D2A8'],['raggi','#9C6B4E'],['raagi','#9C6B4E'],['jaggery','#9C6B4E']];
function flav(n){ n=n.toLowerCase(); let c='#F3E1C0'; FLAV.forEach(([k,v])=>{ if(n.includes(k)) c=v; }); return c; }
const S='stroke="#13294B" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
const ICON = {
 cake:c=>`<path d="M8 20h24v12H8z" fill="#FFF6EA" ${S}/><path d="M8 26h24" stroke="${c}" stroke-width="3"/><path d="M8 20c2 3 4 3 6 0 2 3 4 3 6 0 2 3 4 3 6 0 2 3 4 3 6 0" fill="${c}" ${S}/><path d="M20 11v5" ${S}/><path d="M20 8c1.6 1.4 1.6 3 0 3.6-1.6-.6-1.6-2.2 0-3.6z" fill="#F6B94A" ${S}/>`,
 slice:c=>`<path d="M7 28l24-12v14H7z" fill="#FFF6EA" ${S}/><path d="M7 28l24-12" ${S}/><path d="M7 33h24" ${S}/><path d="M7 28v5" ${S}/><path d="M9 31l22-10" stroke="${c}" stroke-width="2.5"/>`,
 loaf:c=>`<path d="M7 30V19c0-6 4-8 13-8s13 2 13 8v11z" fill="${c}" ${S}/><path d="M14 15c1 2 1 4 0 6M20 13c1 2 1 5 0 7M26 15c1 2 1 4 0 6" ${S} fill="none" opacity=".6"/><path d="M6 31h28" ${S}/>`,
 scoop:c=>`<path d="M13 22l7 14 7-14z" fill="#E9B872" ${S}/><path d="M15 25l9 0M16.5 28.5l6 0" stroke="#13294B" stroke-width="1" opacity=".5"/><circle cx="20" cy="16" r="8" fill="${c}" ${S}/><path d="M12.5 19c2 2 13 2 15 0" fill="none" ${S}/>`,
 tub:c=>`<path d="M10 16h20l-2.5 17h-15z" fill="#fff" ${S}/><path d="M11 16c0-5 18-5 18 0" fill="${c}" ${S}/><path d="M12 22h16" stroke="${c}" stroke-width="2.5"/>`,
 cupcake:c=>`<path d="M11 22h18l-3 11H14z" fill="#F6D2D5" ${S}/><path d="M15 22l1 11M20 22v11M25 22l-1 11" stroke="#13294B" stroke-width="1" opacity=".5"/><path d="M10 22c-1-5 4-6 5-7 0-4 9-4 10 0 1 1 6 2 5 7z" fill="${c}" ${S}/><circle cx="20" cy="9.5" r="2" fill="#DA3D58" ${S}/>`,
 jar:c=>`<rect x="11" y="13" width="18" height="21" rx="3" fill="${c}" ${S}/><rect x="10" y="8" width="20" height="5" rx="1.5" fill="#FBE7B5" ${S}/><path d="M11 22h18" stroke="#fff" stroke-width="1.5" opacity=".6"/>`,
 doughnut:c=>`<circle cx="20" cy="21" r="12" fill="#E9B872" ${S}/><path d="M9 19c1-7 21-7 22 0-2 5-20 5-22 0z" fill="${c==='#F3E1C0'?'#F4A3B4':c}" ${S}/><circle cx="20" cy="20" r="3.5" fill="#fff" ${S}/><path d="M13 16l1.5 1M25 15l1 1.5M17 13l1.5 .5" stroke="#fff" stroke-width="1.5"/>`,
 muffin:c=>`<path d="M11 21h18l-2.5 12h-13z" fill="#F6E3B4" ${S}/><path d="M9 21c0-8 22-8 22 0z" fill="${c==='#F3E1C0'?'#C9925E':c}" ${S}/><circle cx="16" cy="16" r="1.2" fill="#13294B"/><circle cx="22" cy="14.5" r="1.2" fill="#13294B"/><circle cx="25" cy="18" r="1.2" fill="#13294B"/>`,
 brownie:c=>`<path d="M8 17l12-5 12 5-12 5z" fill="#9A6A45" ${S}/><path d="M8 17v10l12 5 12-5V17" fill="#7A4A30" ${S}/><path d="M20 22v10" ${S}/><circle cx="17" cy="16" r="1" fill="#E8CFAF"/><circle cx="23" cy="15" r="1" fill="#E8CFAF"/>`,
 glassdessert:c=>`<path d="M11 10h18l-2 18c-.5 4-13 4-14 0z" fill="#fff" ${S}/><path d="M11.6 15h16.8M12.2 21h15.6" stroke="${c}" stroke-width="4"/><path d="M14 34h12M20 30v4" ${S}/>`,
 bowl:c=>`<path d="M7 20h26c-1 8-6 12-13 12S8 28 7 20z" fill="#fff" ${S}/><path d="M9 20c2-5 20-5 22 0z" fill="${c}" ${S}/><path d="M28 12l4-4" ${S}/>`,
 croissant:c=>`<path d="M6 26c2-9 9-13 14-13s12 4 14 13c-3 2-6 0-7-2-2 3-5 4-7 4s-5-1-7-4c-1 2-4 4-7 2z" fill="#E9A23B" ${S}/><path d="M14 16l2 10M20 14v13M26 16l-2 10" ${S} opacity=".55"/>`,
 cookie:c=>`<circle cx="20" cy="20" r="12" fill="${c==='#F3E1C0'?'#D9A766':c}" ${S}/><circle cx="16" cy="16" r="1.8" fill="#5A3A28"/><circle cx="24" cy="18" r="1.8" fill="#5A3A28"/><circle cx="18" cy="25" r="1.8" fill="#5A3A28"/><circle cx="25" cy="25" r="1.3" fill="#5A3A28"/>`,
 bun:c=>`<path d="M8 27c0-9 5-14 12-14s12 5 12 14z" fill="#E9B872" ${S}/><path d="M7 27h26v3H7z" fill="#FFF6EA" ${S}/><path d="M14 18l1 1M20 16l1 1M26 18l-1 1" ${S}/>`,
 roll:c=>`<circle cx="20" cy="21" r="12" fill="#E9B872" ${S}/><path d="M20 21c0-2 3-2 3 0 0 4-6 4-6 0 0-6 9-6 9 0 0 7-12 7-12 0" fill="none" ${S}/>`,
 burger:c=>`<path d="M8 18c0-6 5-9 12-9s12 3 12 9z" fill="#E9A23B" ${S}/><path d="M7 21h26" stroke="#A9C77A" stroke-width="3" stroke-linecap="round"/><path d="M8 24h24" stroke="#DA3D58" stroke-width="2.5" stroke-linecap="round"/><rect x="8" y="26" width="24" height="4" rx="2" fill="#7A4A30" ${S}/><path d="M9 31h22c0 3-3 4-11 4s-11-1-11-4z" fill="#E9B872" ${S}/>`,
 pouch:c=>`<path d="M11 10h18l2 24H9z" fill="#D9A766" ${S}/><circle cx="20" cy="21" r="5" fill="#13294B"/><path d="M11 14h18" ${S}/>`,
 cracker:c=>`<rect x="9" y="12" width="14" height="14" rx="1.5" fill="#E9C98A" ${S}/><rect x="17" y="18" width="14" height="14" rx="1.5" fill="#E9B872" ${S}/><circle cx="21" cy="22" r=".9" fill="#13294B"/><circle cx="27" cy="22" r=".9" fill="#13294B"/><circle cx="24" cy="28" r=".9" fill="#13294B"/>`,
 pizza:c=>`<path d="M20 34L8 11c7-4 17-4 24 0z" fill="#F7D56A" ${S}/><path d="M8 11c7-4 17-4 24 0l-1.5 3c-6-3-15-3-21 0z" fill="#E9A23B" ${S}/><circle cx="17" cy="18" r="2" fill="#DA3D58"/><circle cx="23" cy="20" r="2" fill="#DA3D58"/><circle cx="20" cy="26" r="1.8" fill="#A9C77A"/>`,
 paneer:c=>`<path d="M10 16l8-5 12 4-8 5z" fill="#FFFDF5" ${S}/><path d="M10 16v11l12 4V20" fill="#FBF3DC" ${S}/><path d="M22 20l8-5v11l-8 5" fill="#F1E5C6" ${S}/>`,
 sandwich:c=>`<path d="M7 28L20 9l13 19z" fill="#F6E3B4" ${S}/><path d="M9.5 24.5h21" stroke="${c==='#F3E1C0'?'#A9C77A':c}" stroke-width="3" stroke-linecap="round"/><path d="M7 28h26v3H7z" fill="#E9C98A" ${S}/>`,
 toast:c=>`<path d="M9 31V17c-3-1-3-7 2-7h18c5 0 5 6 2 7v14z" fill="#E9C98A" ${S}/><ellipse cx="20" cy="22" rx="7" ry="5" fill="#A9C77A" ${S}/><circle cx="20" cy="22" r="2" fill="#7A9A4E"/>`,
 hot:c=>`<path d="M9 17h18v8a9 9 0 0 1-18 0z" fill="#fff" ${S}/><path d="M10 19h16" stroke="${c}" stroke-width="3"/><path d="M27 19c5 0 5 7 0 7" fill="none" ${S}/><path d="M14 13c-1-2 1-3 0-5M19 13c-1-2 1-3 0-5" ${S} fill="none"/>`,
 cold:c=>`<path d="M11 11h18l-2 23H13z" fill="#fff" ${S}/><path d="M11.8 18h16.4l-1.4 16H13.2z" fill="${c}" ${S}/><path d="M23 6l-2 9" ${S}/><rect x="15" y="21" width="4" height="4" rx="1" fill="#fff" opacity=".7"/>`,
 affogato:c=>`<path d="M9 21h20v4a10 10 0 0 1-20 0z" fill="#fff" ${S}/><circle cx="19" cy="18" r="6" fill="#F6E3B4" ${S}/><path d="M13 21c3 2 9 2 12 0" stroke="#6E4A33" stroke-width="2.5" fill="none"/>`
};
function iconFor(it, cat){
  const n = it.n.toLowerCase(); let k='cake';
  if (it.gel) k='scoop'; else if (/tub/.test(n)) k='tub';
  else if (cat==='Healthy Cakes') k = /cheese/.test(n)?'slice':/tea time/.test(n)?'loaf':'cake';
  else if (/cup cake/.test(n)) k='cupcake'; else if (/jar/.test(n)) k='jar'; else if (/doughnut/.test(n)) k='doughnut';
  else if (/muffin/.test(n)) k='muffin'; else if (/brownie/.test(n)) k='brownie'; else if (/tres leches|tiramisu/.test(n)) k='glassdessert';
  else if (/pudding/.test(n)) k='bowl'; else if (/pastry/.test(n)) k='slice'; else if (/croissant/.test(n)) k='croissant';
  else if (/cookie/.test(n)) k='cookie'; else if (/bread/.test(n)) k='loaf'; else if (/korean bun/.test(n)) k='bun';
  else if (/roll/.test(n)) k='roll'; else if (/burger/.test(n)) k='burger'; else if (/granola/.test(n)) k='pouch';
  else if (/cracker/.test(n)) k='cracker'; else if (/pizza|margherita|primavera/.test(n)) k='pizza';
  else if (/paneer$|add-on: paneer/.test(n)) k='paneer'; else if (/cheese/.test(n)) k='paneer';
  else if (/oats/.test(n) && cat==='All-Day Breakfast') k='bowl'; else if (/sandwich/.test(n)) k='sandwich'; else if (/toast/.test(n)) k='toast';
  else if (/affogato/.test(n)) k='affogato'; else if (cat==='Drinks') k = (it.d||'').startsWith('Hot') ? 'hot' : 'cold';
  return `<span class="m-ic" aria-hidden="true"><svg viewBox="0 0 40 40">${ICON[k](flav(it.n))}</svg></span>`;
}

const GSTAR = '<svg class="gstar" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#F2C14E" stroke="#B8860B" stroke-width="1.2" stroke-linejoin="round"/></svg>';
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
      const pic = iconFor(it, g.cat);
      const key = encodeURIComponent(g.cat+'|'+it.n);
      html += `<div class="m-item" style="animation-delay:${Math.min(i,20)*25}ms">${pic}
        <p class="m-name">${it.n}${it.badge?`<span class="badge${it.badge==='Best-seller'?' best':''}">${it.badge==='Best-seller'?GSTAR:''}${it.badge}</span>`:''}${it.d?`<small>${it.d}</small>`:''}</p>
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
 ['Pistachio','gelato-cone-pistachio.png',175,'#B9D98C'],['Ferrero Rocher','gelato-cone-ferrero.png',175,'#C9A27A'],['Golden Vanilla','gelato-cone-golden-vanilla.png',175,'#FBE7B5'],
 ['Blueberry Cheesecake','gelato-cone-blueberry-cheesecake.png',175,'#EBD3E3'],['Hazelnut','gelato-cone-hazelnut.png',175,'#D8B796'],['Black Forest','gelato-cone-black-forest.png',175,'#F6D2D5'],
 ['Roasted Almond','gelato-cone-almond.png',175,'#E8CFAF'],['Vegan Chocolate','gelato-cone-vegan-chocolate.png',175,'#C9A27A'],['Otto Caramel Biscotto','gelato-cone-otto.png',150,'#F2C14E'],
 ['Strawberry','gelato-cone-strawberry.png',150,'#F9CDD5'],['Forest Berry','gelato-cone-forest-berry.png',150,'#EBD3E3'],['Yogurt Amarena Cherry','gelato-cone-amarena.png',150,'#F6D2D5'],
 ['Jamun','gelato-cone-jamun.png',150,'#D9C2E6']
];
(function(){
  const gel = MENU[1].items.filter(x=>x.gel);
  const cols = {'Pistachio':'#B9D98C','Blueberry Cheesecake':'#B7A6DA','Hazelnut':'#D8B796','Ferrero Rocher':'#9A6A45','Snickers':'#B07A4E','Black Forest':'#8E3346','Golden Vanilla':'#F6E3B4','Roasted Almond':'#EAD3AE','Vegan Chocolate':'#6E4A33',
    'Otto Caramel Biscotto':'#D79A4E','Strawberry':'#F4A3B4','Forest Berry':'#C4577A','Coffee Caramel':'#A27B5C','Mango':'#F6B94A','Yogurt Amarena Cherry':'#F1D3DA','Custard Apple':'#EDE3C4','Jamun':'#7E4A8E'};
  const drawCone = c => `<svg class="gl-svgcone" viewBox="0 0 100 220" aria-hidden="true">
    <defs><pattern id="wf" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#F0A93B"/><path d="M0 0h8M0 0v8" stroke="#D88A22" stroke-width="1.4"/></pattern></defs>
    <circle cx="52" cy="30" r="26" fill="url(#wf)"/>
    <path d="M30 120 L52 212 L74 120 Z" fill="#fff"/><path d="M34 118 L52 196 L70 118 Z" fill="#D89A4E"/><path d="M38 124 L52 180 M46 120 L58 170 M60 122 L50 176" stroke="#B87830" stroke-width="1.4" opacity=".6"/>
    <path d="M22 98 C20 84 26 70 36 64 C40 50 64 48 70 60 C82 64 86 80 80 96 Z" fill="${c}"/>
    <path d="M30 88 C42 80 62 80 76 88 M28 76 C40 68 60 68 72 74 M38 62 C48 58 58 58 66 62" stroke="rgba(0,0,0,.16)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M34 70 C42 66 50 66 56 68" stroke="rgba(255,255,255,.55)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M24 96 C40 104 64 104 80 96 L74 120 C60 126 44 126 30 120 Z" fill="#C98A40"/>
    <g fill="#F3D9A4">${[30,38,46,54,62,70,36,44,52,60,68].map((x,i)=>`<circle cx="${x}" cy="${i<6?104:113}" r="2.6"/>`).join('')}</g>
  </svg>`;
  const cones = {"Pistachio": "pistachio", "Ferrero Rocher": "ferrero", "Golden Vanilla": "golden-vanilla", "Blueberry Cheesecake": "blueberry-cheesecake", "Hazelnut": "hazelnut", "Black Forest": "black-forest", "Roasted Almond": "almond", "Vegan Chocolate": "vegan-chocolate", "Otto Caramel Biscotto": "otto", "Strawberry": "strawberry", "Forest Berry": "forest-berry", "Yogurt Amarena Cherry": "amarena", "Jamun": "jamun", "Snickers": "snickers", "Coffee Caramel": "coffee-caramel", "Mango": "mango", "Custard Apple": "custard-apple"};
  const tub = (x,i)=>`<button class="gl-scoop" style="--c:${cols[x.n]||'#F3E1C0'};--i:${i}" data-n="${x.n}" data-p="${x.p}" aria-pressed="false"><span class="gl-cone">${cones[x.n]?`<img src="assets/img/gelato-cone-${cones[x.n]}.png" alt="" loading="lazy">`:drawCone(cols[x.n]||'#F3E1C0')}</span><span class="gl-nm">${x.n}</span></button>`;
  $('#glSig').innerHTML = gel.filter(x=>x.p===175).map(tub).join('');
  $('#glCls').innerHTML = gel.filter(x=>x.p===150).map((x,i)=>tub(x,i+9)).join('');
  const gl = $('#gl'), info = $('#glInfo');
  gl.addEventListener('click', e=>{
    const b = e.target.closest('.gl-scoop');
    if (b){
      gl.querySelectorAll('.gl-scoop').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
      const sig = +b.dataset.p===175;
      info.innerHTML = `<span class="gl-dot" style="background:${b.style.getPropertyValue('--c')}"></span><div><p class="gl-fl">${b.dataset.n}</p><p class="gl-pr">${rupees(+b.dataset.p)} · ${sig?'Signature':'Classic'} scoop</p></div><button class="gl-add" data-n="${b.dataset.n}" data-p="${b.dataset.p}">Add to order +</button>`;
      return;
    }
    const a = e.target.closest('.gl-add'); if (a){ addToCart(a.dataset.n+' gelato', +a.dataset.p); a.textContent='Added ✓'; }
  });
  if ('IntersectionObserver' in window){ const o=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ gl.classList.add('open'); o.disconnect(); } },{threshold:.15}); o.observe(gl); } else gl.classList.add('open');
})();

/* =========================================================
   5b. CAKE COUNTER (size toggle changes the price)
   ========================================================= */
const counterCakes = MENU[0].items.filter(c=>c.img && c.sizes);
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
$('#cakeTrack').innerHTML = counterCakes.map((c,i)=>`${i===1?'<div class="ck-rail">':''}<article class="cake-card${i===0?' ck-feature':''}" data-i="${i}" id="cake-${slug(c.n)}">
   <div class="ph">${c.badge==='Best-seller'?`<span class="ck-best">${GSTAR}Best-seller</span>`:''}<img src="assets/img/${c.img}" alt="${c.n}" loading="lazy"></div>
   <h3>${c.n}</h3><p>${c.d}</p>
   <div class="size-toggle">${c.sizes.map((s,j)=>`<button data-j="${j}" class="${j===1?'on':''}">${s[0]}</button>`).join('')}</div>
   <div class="cake-row"><span class="price">${rupees(c.sizes[1][1])}</span><button class="add">Add +</button></div>
   <div class="ck-acts"><button class="ck-wa" type="button" aria-label="Order ${c.n} on WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.4 8.6 3.4 15.5c0 2.4.7 4.7 1.9 6.6L3 29l7.1-2.2c1.8 1 3.8 1.5 5.9 1.5 7 0 12.6-5.6 12.6-12.6S23 3 16 3z"/></svg>Order on WhatsApp</button><button class="ck-share" type="button" aria-label="Share ${c.n}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="6" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="19" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4" stroke="currentColor" stroke-width="1.8"/></svg>Share</button></div></article>`).join('') + '</div>';
$('#cakeTrack').addEventListener('click', e => {
  const card = e.target.closest('.cake-card'); if(!card) return;
  const cake = counterCakes[card.dataset.i];
  if (e.target.dataset.j !== undefined){
    card.querySelectorAll('.size-toggle button').forEach(b=>b.classList.toggle('on', b===e.target));
    card.querySelector('.price').textContent = rupees(cake.sizes[e.target.dataset.j][1]);
  }
  const selJ = [...card.querySelectorAll('.size-toggle button')].findIndex(b=>b.classList.contains('on'));
  if (e.target.closest('.ck-wa')){
    const sz = cake.sizes[selJ<0?1:selJ];
    openOut(waLink(`Hi Creamy Delight! I'd like to order:\n• ${cake.n} — ${sz[0]} (${rupees(sz[1])})\n\nCould you please confirm availability?`));
    return;
  }
  if (e.target.closest('.ck-share')){
    const url = location.href.split('#')[0] + '#' + card.id, title = cake.n + ' — Creamy Delight';
    if (navigator.share) { navigator.share({ title, text: title, url }).catch(()=>{}); }
    else copyText(url, 'Link copied · ' + cake.n);
    return;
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
/* the review reveal lives in assets/js/reviews.js */

/* =========================================================
   6. SCROLL REVEALS · FORM · COPY ADDRESS  (hero motion lives in assets/js/hero.js)
   ========================================================= */
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
}), {threshold:.2});
document.querySelectorAll('.reveal,.why-card,.journey,.stack,.rise').forEach(el => io.observe(el));

// custom cake form → WhatsApp
/* cake enquiry now lives in assets/js/atelier.js */

/* copy address lives in assets/js/visit.js */

/* =========================================================
   Mobile order bar · shared cake links
   ========================================================= */
(function(){
  const mb = $('#mbOrder'), mc = $('#mbCount'); if (!mb) return;
  const sync = () => { const n = cart.reduce((s,r)=>s+r.qty,0); mc.textContent = n; mc.hidden = !n; };
  const _render = renderCart; renderCart = function(){ _render(); sync(); };
  mb.addEventListener('click', () => {
    if (cart.length) { renderCart(); $('#cart').hidden = false; }
    else openOut(waLink("Hi Creamy Delight! I'd like to place an order."));
  });
  sync();
})();
(function(){
  const id = decodeURIComponent(location.hash.slice(1));
  if (!/^cake-/.test(id)) return;
  const el = document.getElementById(id); if (!el) return;
  setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' }); el.classList.add('shared'); }, 400);
})();

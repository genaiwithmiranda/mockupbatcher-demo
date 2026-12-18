/* MockupBatcher – ny demo av det inloggade läget. Data, bildmotor och tillstånd.
   Utgår från skaparens skiss (../original). Alla funktioner finns kvar, ordnade i tre steg. */

/* Designerna: våra posters från startsidan. En uppladdad bild läggs till i samma lista. */
const D = [
  { id: 'd1', namn: 'Rainy Day', src: 'bilder/design-1.jpg' }, { id: 'd2', namn: 'Pink Wine', src: 'bilder/design-2.jpg' },
  { id: 'd3', namn: 'Good Book', src: 'bilder/design-3.jpg' }, { id: 'd4', namn: 'Olives', src: 'bilder/design-4.jpg' }, { id: 'd5', namn: 'Big Sweater', src: 'bilder/design-5.jpg' },
];
/* q = tryckytans hörn i pixlar (vänster topp, höger topp, höger botten, vänster botten). b = fotots bredd som hörnen är mätta i. */
const M = [
  { id: 'm18', namn: 'Pink bedroom', typ: 'Frames', rum: 'Bedroom', foto: 'rosa', b: 4000, q: [[1654, 286], [3106.9, 286], [3101.1, 2319], [1654, 2332]], pr: '3:4', ramar: '1', dagar: 1, taggar: 'pink light warm' },
  { id: 'm1', namn: 'Frame by the sofa', typ: 'Frames', rum: 'Living room', foto: 'soffa', b: 760, q: [[325, 287], [513, 296], [500, 571], [303, 549]], pr: '2:3', ramar: '1', dagar: 3, taggar: 'scandinavian warm light' },
  { id: 'm14', namn: 'White mug', typ: 'Mugs', rum: 'Kitchen', foto: 'mugg', b: 760, q: [[311, 199], [583, 199], [625, 566], [353, 566]], klipp: 'M311,243 C330,215 385,200 440,199 C500,197 552,203 572,219 C590,320 608,430 622,538 C610,520 565,512 500,518 C430,524 372,540 354,566 C340,460 324,350 311,243Z', yta: 'Full wrap', oz: '11 oz', dagar: 4, taggar: 'coffee morning person' },
  { id: 'm19', namn: 'Above the sideboard', typ: 'Frames', rum: 'Living room', foto: 'bla', b: 4000, q: [[1341.9, 251.2], [2706.2, 256], [2703.4, 2154.7], [1343.4, 2154.8]], pr: '3:4', ramar: '1', dagar: 2, taggar: 'blue walnut candle' },
  { id: 'm15', namn: 'Black t-shirt', typ: 'T-shirts', rum: 'Studio', foto: 'troja', b: 760, q: [[346, 288], [490, 277], [474, 461], [314, 462]], mork: true, visning: 'On a person', dagar: 50, taggar: 'black tee dark person' },
  { id: 'm4', namn: 'Poster by the record player', typ: 'Posters', rum: 'Studio', foto: 'spelare', b: 760, q: [[175, 92], [457, 90], [449, 520], [170, 503]], pr: '2:3', dagar: 60, taggar: 'retro music blue red' },
  { id: 'm2', namn: 'Leaning on a sunlit floor', typ: 'Frames', rum: 'Living room', foto: 'golv', b: 760, q: [[220, 146], [510, 146], [518, 568], [215, 572]], pr: '2:3', ramar: '1', dagar: 40, taggar: 'minimal warm sunlight' },
  { id: 'm16', namn: 'Cotton tote bag', typ: 'Tote bags', rum: 'Studio', foto: 'pase', b: 652, q: [[316, 408], [434, 396], [444, 528], [316, 538]], visning: 'On a person', dagar: 18, taggar: 'cotton natural person' },
  { id: 'm13', namn: 'Three posters on a rug', typ: 'Frames', rum: 'Living room', foto: 'gallery', b: 760, flera: [[[434, 76], [667, 117], [625, 480], [392, 440]], [[88, 172], [325, 141], [364, 486], [128, 517]], [[242, 331], [489, 273], [570, 625], [319, 687]]], pr: '2:3', ramar: '3', dagar: 6, taggar: 'gallery wall modern rug' },
  { id: 'm20', namn: 'On the bed, morning', typ: 'Frames', rum: 'Bedroom', foto: 'smor', b: 4000, q: [[1463.5, 755.8], [2909.2, 801.8], [2911.1, 2788.6], [1453.2, 2825.2]], pr: '3:4', ramar: '1', dagar: 3, taggar: 'yellow butter light' },
  { id: 'm22', namn: 'Card on linen', typ: 'Postcards', rum: 'Studio', foto: 'kort', b: 4000, q: [[1095.3, 629.5], [2895.2, 617.7], [2891.1, 3098.3], [1097.8, 3105.1]], dagar: 5, taggar: 'invitation wedding linen' },
  { id: 'm12', namn: 'Held in front', typ: 'Frames', rum: 'Living room', foto: 'hallen', b: 760, q: [[214, 206], [556, 207], [553, 639], [211, 634]], pr: '4:5', ramar: '1', dagar: 33, taggar: 'hands person linen' },
  { id: 'm9', namn: 'Reading corner', typ: 'Frames', rum: 'Bedroom', foto: 'laslampa', b: 760, q: [[299, 133], [506, 122], [505, 436], [298, 433]], pr: '4:5', ramar: '1', dagar: 25, taggar: 'cozy boho warm' },
  { id: 'm17', namn: 'Book on a shelf', typ: 'Notebooks', rum: 'Office', foto: 'bok', b: 760, q: [[204, 134], [554, 135], [554, 594], [204, 594]], dagar: 80, taggar: 'desk journal cover' },
  { id: 'm10', namn: 'Leaf shadow', typ: 'Frames', rum: 'Office', foto: 'lovskugga', b: 760, q: [[227, 152], [539, 152], [538, 580], [229, 580]], pr: '2:3', ramar: '1', dagar: 70, taggar: 'oak shadow plant green' },
  { id: 'm21', namn: 'Hallway, black frame', typ: 'Frames', rum: 'Hallway', foto: 'hall', b: 4000, q: [[1345, 311.2], [2706.6, 308.7], [2693.5, 2174.1], [1355.7, 2175.1]], pr: '3:4', ramar: '1', dagar: 4, taggar: 'black candle neutral' },
  { id: 'm11', namn: 'Christmas gifts', typ: 'Frames', rum: 'Hallway', foto: 'julklappar', b: 760, q: [[252, 233], [505, 233], [510, 578], [247, 578]], pr: '3:4', ramar: '1', dagar: 12, taggar: 'christmas gifts holiday' },
  { id: 'm3', namn: 'Yellow bedroom', typ: 'Frames', rum: 'Bedroom', foto: 'gul', b: 760, q: [[199, 106], [454, 107], [456, 471], [198, 471]], pr: '3:4', ramar: '1', dagar: 31, taggar: 'boho yellow warm' },
  { id: 'm5', namn: 'Walnut frame', typ: 'Frames', rum: 'Hallway', foto: 'valnot', b: 760, q: [[211, 120], [560, 120], [562, 640], [213, 640]], pr: 'ISO A', ramar: '1', dagar: 90, taggar: 'walnut modern neutral' },
  { id: 'm6', namn: 'Oak frame with a mat', typ: 'Frames', rum: 'Living room', foto: 'passepartout', b: 760, q: [[246, 188], [518, 188], [518, 574], [246, 574]], pr: '4:5', ramar: '1', dagar: 35, taggar: 'oak mat scandinavian light' },
  { id: 'm7', namn: 'Large thin frame', typ: 'Frames', rum: 'Studio', foto: 'tunn', b: 760, q: [[170, 107], [587, 107], [588, 660], [169, 660]], pr: '3:4', ramar: '1', dagar: 45, taggar: 'minimal studio neutral' },
  { id: 'm8', namn: 'Oak frame, white wall', typ: 'Frames', rum: 'Living room', foto: 'ek', b: 760, q: [[217, 136], [559, 136], [562, 623], [215, 623]], pr: 'ISO A', ramar: '1', dagar: 120, taggar: 'oak minimal light' },
  { id: 'm23', namn: 'Wide oak frame', typ: 'Frames', rum: 'Living room', foto: 'bred', b: 760, q: [[127, 208], [629, 208], [632, 547], [127, 549]], pr: '3:2', ramar: '1', dagar: 28, liggande: true, taggar: 'wide landscape oak' },
];
const EGNA = [
  { id: 'e0', namn: 'Pink wall, my studio', typ: 'Frames', rum: 'Studio', foto: 'egen-rosa', b: 760, q: [[285, 206], [512, 190], [467, 592], [236, 560]], pr: '2:3', ramar: '1' },
  { id: 'e1', namn: 'Blue cardigan, close up', typ: 'Frames', rum: 'Studio', foto: 'egen-kofta', b: 760, q: [[275, 242], [482, 243], [474, 553], [288, 555]], pr: '2:3', ramar: '1' },
  { id: 'e2', namn: 'Evening sun', typ: 'Frames', rum: 'Living room', foto: 'egen-kvall', b: 760, q: [[232, 273], [518, 273], [523, 634], [227, 634]], pr: '4:5', ramar: '1' },
  { id: 'e3', namn: 'Wide frame in the armchair', typ: 'Frames', rum: 'Living room', foto: 'egen-togo', b: 760, q: [[186, 252], [513, 201], [542, 459], [244, 536]], pr: '3:2', ramar: '1', liggande: true },
].map((x) => ({ ...x, egen: true, dagar: 0, format: ['1:1', '4:5', '2:3'], taggar: 'my own' }));
const FORMAT = { m2: ['1:1', '4:5', '2:3'], m3: ['1:1', '4:3'], m6: ['1:1', '4:3'], m8: ['1:1', '4:5', '4:3'], m10: ['1:1', '4:5'], m14: ['1:1', '4:5', '2:3'], m17: ['1:1', '4:5'], m23: ['1:1', '4:3'] };
M.forEach((x) => { x.format = FORMAT[x.id] || ['1:1', '4:5', '2:3', '4:3']; });

const PR = { '2:3': '2:3 · 12×18, 24×36', '3:4': '3:4 · 12×16, 18×24', '4:5': '4:5 · 8×10, 16×20', '3:2': '3:2 · wide', 'ISO A': 'ISO A · A4, A3' };
const TYPER = [['Frames', 'Wall art'], ['Posters', 'Wall art'], ['Canvas', 'Wall art'], ['Wallpaper', 'Wall art'], ['Tapestries', 'Wall art'],
  ['T-shirts', 'Clothes'], ['Hoodies', 'Clothes'], ['Sweatshirts', 'Clothes'], ['Long sleeves', 'Clothes'], ['Tank tops', 'Clothes'], ['Kids tees', 'Clothes'], ['Baby bodysuits', 'Clothes'],
  ['Mugs', 'Drinkware'], ['Tumblers', 'Drinkware'], ['Stickers', 'Paper'], ['Postcards', 'Paper'], ['Greeting cards', 'Paper'], ['Notebooks', 'Paper'],
  ['Blankets', 'Home'], ['Pillows', 'Home'], ['Candles', 'Home'], ['Dad hats', 'Hats'], ['Trucker hats', 'Hats'], ['Beanies', 'Hats'], ['Snapbacks', 'Hats'], ['Tote bags', 'Bags and more'], ['Phone cases', 'Bags and more'], ['Mouse pads', 'Bags and more']];
const TYPFILTER = {
  Frames: [['pr', 'Print ratio', (v) => PR[v] || v], ['ramar', 'Number of frames', (v) => (v === '1' ? '1 frame' : `${v} frames`)]],
  Posters: [['pr', 'Print ratio', (v) => PR[v] || v]], Mugs: [['yta', 'Print area', (v) => v], ['oz', 'Size', (v) => v]],
  'T-shirts': [['visning', 'Shown', (v) => v]], 'Tote bags': [['visning', 'Shown', (v) => v]],
};
const TYPNYCKLAR = ['pr', 'ramar', 'yta', 'oz', 'visning'];
const PLATT = [
  { id: 'Etsy', ratio: '1:1', tips: 'Room for 20 images per listing.' }, { id: 'Pinterest', ratio: '2:3', tips: 'Tall images get the most space in the feed.' },
  { id: 'Instagram', ratio: '4:5', tips: 'Keep text away from the bottom edge.' }, { id: 'Shopify', ratio: '1:1', tips: 'Square images keep your shop grid even.' },
  { id: 'Custom', ratio: '1:1', tips: 'No platform needed. Pick the shape you want.' },
];
const STORLEK = [['0', 'Largest, 4000 px or more'], ['3000', '3000 px'], ['2000', '2000 px'], ['egen', 'Custom size']];
const RATIOS = ['1:1', '4:5', '2:3', '4:3'];
const RATIONAMN = { '1:1': 'Square', '4:5': 'Portrait', '2:3': 'Tall', '4:3': 'Wide' };
const NAMNDELAR = ['Date', 'Batch name', 'Design name', 'SKU', 'Number', 'Mockup name', 'Product type', 'Shop name', 'Platform', 'Size'];
const MAPPVAL = [['design', 'One folder per design'], ['mockup', 'One folder per mockup'], ['platt', 'One folder per platform'], ['ingen', 'All files in one folder']];
const FONTER = [['Plus Jakarta Sans', 'sans-serif'], ['Montserrat', 'sans-serif'], ['Poppins', 'sans-serif'], ['Oswald', 'sans-serif'], ['Playfair Display', 'serif'], ['Lora', 'serif'], ['Cormorant Garamond', 'serif'], ['Caveat', 'cursive']];
const ADDED = { 7: 'Last 7 days', 30: 'Last 30 days', besok: 'Since your last visit' };
const FRIA = ['m18', 'm4', 'm14', 'm15', 'm16', 'm17', 'm22'];
const MIN_PER_BILD = 2;

const tomtFilter = () => ({ typ: 'All', fits: false, pr: '', ramar: '', yta: '', oz: '', visning: '', rum: '', added: '', format: '' });
let fargNr = 0;
const nyFarg = (namn, kod) => ({ id: 'c' + (++fargNr), namn, kod });
const nyBrand = (namn) => ({ namn, logga: false, loggaSrc: null, loggaLage: 'tr', loggaStorlek: 12, loggaOp: 100, vm: false, vmTyp: 'text', vmBild: false, vmSrc: null, vmText: namn, vmLage: 'mc', vmRep: false, vmStorlek: 40, vmOp: 45, vmRot: 0, vmFarg: 'vit',
  font: 'Plus Jakarta Sans', farger: [nyFarg('Petrol', '#173A43'), nyFarg('Copper', '#E8A06A'), nyFarg('Cream', '#F6F1E8')] });

const S = {
  vy: 'skapa', steg: 1, fler: false, hitta: false, flik: 'listor',
  designer: ['d1', 'd2', 'd3'], bDesigner: new Set(['d1']), nu: 'd1', bLage: 'designs', namn: 'Emma\nNoah\nOlivia\nLiam', designlistor: [{ namn: 'Autumn collection', ids: ['d1', 'd3'] }, { namn: 'Kitchen prints', ids: ['d2'] }],
  val: new Set(), bLista: null, jamfor: false, kalla: 'alla', f: tomtFilter(), sok: '', sort: 'rec', merTyper: false, soon: null, roster: {}, minaTyper: ['Frames', 'Posters', 'Mugs', 'T-shirts', 'Tote bags'],
  fav: new Set(['m18', 'm1', 'm9']), favFraga: false, favFragad: true,
  hoppaInte: false, baraFel: false, skala: {}, stor: null, edit: { logga: false, vm: false, kollage: false }, bPresets: new Set(),
  platt: new Set(['Etsy', 'Pinterest']), ratio: { Etsy: '1:1', Pinterest: '2:3', Instagram: '4:5', Shopify: '1:1', Custom: '1:1' }, merPlatt: false,
  px: '0', egenpx: '3600', fil: 'JPG', kval: '85', namnDelar: ['Design name', 'Number', 'Mockup name'], mappar: 'design', csv: false, video: false, forhands: false, adv: false,
  gast: false, gratis: false, klocka: true, ny: false, friEn: null, friaMina: [], kvarIdag: 8, bilder: 300, nyttSett: false, kor: null,
  start: false, startTyper: new Set(['Frames', 'Posters']), saljKlar: true, setupBort: false, dlg: null, pop: null, tur: null, toast: '', pmeny: null, svar: null,
  kollar: { daliga: true, suddiga: true, mejl: true },
  butik: 0, presetEdit: null, peAdv: false, peFiler: false, peFlik: 'mark',
  brands: [{ ...nyBrand('My poster shop'), logga: true, vm: true }, { ...nyBrand('Kids prints'), logga: true, vm: true, vmRep: true, vmStorlek: 26, vmOp: 35, vmRot: -25, font: 'Poppins' }],
  listor: [
    { id: 'l1', namn: 'Frames, living room', ids: ['m1', 'm2', 'm19', 'm12'] }, { id: 'l2', namn: 'Bedroom', ids: ['m18', 'm20', 'm3', 'm9'] },
    { id: 'l3', namn: 'Bestsellers', ids: ['m18', 'm19', 'm1', 'm20', 'm10', 'm6'], var: true }, { id: 'l4', namn: 'Light rooms', ids: ['m2', 'm20', 'm7', 'm8'], var: true },
    { id: 'l5', namn: 'Full Etsy listing', ids: ['m18', 'm1', 'm19', 'm20', 'm2', 'm12', 'm9', 'm13'], var: true, ordning: true },
  ],
  presets: [
    { id: 'p1', namn: 'Poster shop', brand: 0, platt: ['Etsy', 'Pinterest'], logga: true, vm: true, px: '0', fil: 'JPG', kval: '85' },
    { id: 'p2', namn: 'Kids prints', brand: 1, platt: ['Etsy'], logga: true, vm: false, px: '3000', fil: 'JPG', kval: '85' },
    { id: 'p3', namn: 'Etsy listing', brand: null, platt: ['Etsy'], logga: false, vm: false, px: '0', fil: 'JPG', kval: '85', var: true },
    { id: 'p4', namn: 'Pinterest pins', brand: null, platt: ['Pinterest'], logga: false, vm: false, px: '0', fil: 'JPG', kval: '85', var: true },
  ],
  korningar: [{ gjord: Date.now() - 26 * 36e5, par: [['d2', 'm19'], ['d2', 'm1'], ['d2', 'm14'], ['d1', 'm19'], ['d1', 'm1'], ['d1', 'm14']] }, { gjord: Date.now() - (6 * 24 + 5) * 36e5, par: [['d3', 'm20'], ['d3', 'm10'], ['d3', 'm17']] }],
  egna: EGNA, egnaMappar: [{ id: 'f1', namn: 'My studio', ids: ['e0', 'e1'] }, { id: 'f2', namn: 'Living room', ids: ['e2', 'e3'] }], egnaMapp: null, egnaVal: new Set(),
};
S.presets.forEach((p) => Object.assign(p, { namnDelar: [...S.namnDelar], mappar: S.mappar, csv: S.csv }));

/* ---------- småhjälp ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const m = (id) => M.find((x) => x.id === id) || S.egna.find((x) => x.id === id), d = (id) => D.find((x) => x.id === id);
const alla = () => [...M, ...S.egna];
const fl = (n, en, flera) => `${n} ${n === 1 ? en : flera || en + 's'}`;
const brand = () => S.brands[S.butik] || S.brands[0];
const harVm = (b) => Boolean(b && b.vm && (b.vmTyp === 'text' ? b.vmText : b.vmBild));
const initialer = (b) => b.namn.split(/\s+/).filter(Boolean).map((o) => o[0]).join('').slice(0, 2).toUpperCase();
const snigel = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const tid = (min) => { const h = Math.floor(min / 60), r = Math.round(min % 60); return h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min`; };
const hex = (v) => { const t = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v).trim()); return t ? '#' + (t[1].length === 3 ? [...t[1]].map((c) => c + c).join('') : t[1]).toUpperCase() : null; };
const datum = (t) => { const x = new Date(t); return `${x.getDate()} ${x.toLocaleString('en-GB', { month: 'short' })}`; };
const klockan = (t) => { const x = new Date(t); return `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`; };
const lugn = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- bildmotorn: designen läggs i fotots ram med rätt lutning ---------- */
const punkter = (q) => q.map((p) => p.join(',')).join(' ');
function klippdefs() {
  const ut = alla().flatMap((mm) => (mm.flera || [mm.q]).map((q, i) => `<clipPath id="k-${mm.id}-${i}">${mm.klipp ? `<path d="${mm.klipp}"/>` : `<polygon points="${punkter(q)}"/>`}</clipPath>`));
  $('#klipp').innerHTML = `<defs>${ut.join('')}</defs>`;
}
function tryck(mm, q, i, des, namn) {
  const u = [(q[1][0] - q[0][0] + q[2][0] - q[3][0]) / 2, (q[1][1] - q[0][1] + q[2][1] - q[3][1]) / 2], v = [(q[3][0] - q[0][0] + q[2][0] - q[1][0]) / 2, (q[3][1] - q[0][1] + q[2][1] - q[1][1]) / 2];
  const W = Math.hypot(...u), H = Math.hypot(...v), cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4, f = (S.skala[mm.id] || 1);
  const kl = `clip-path="url(#k-${mm.id}-${i})"`;
  const fyll = d(des)?.egen && d(des).passa ? 'meet' : 'slice';
  return `${mm.flera ? `<polygon points="${punkter(q)}" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="miter" style="filter:drop-shadow(-4px 6px 6px rgba(70,50,20,.35))"/>` : ''}<g ${kl} class="tryck" style="mix-blend-mode:${mm.mork || mm.flera ? 'normal' : 'multiply'}">${des ? `<g transform="matrix(${[u[0] / W, u[1] / W, v[0] / H, v[1] / H, cx, cy].map((n) => +n.toFixed(4)).join(' ')})"><g transform="scale(${f})"><image href="${d(des).src}" x="${-W * .52}" y="${-H * .52}" width="${W * 1.04}" height="${H * 1.04}" preserveAspectRatio="xMidYMid ${fyll}"/></g>${namn ? `<g><rect x="${-W * .36}" y="${H * .3}" width="${W * .72}" height="${H * .12}" rx="${H * .06}" fill="#FFFDF8"/><text x="0" y="${H * .383}" text-anchor="middle" font-size="${H * .075}" font-weight="700" fill="#11272E" font-family="Plus Jakarta Sans, sans-serif">${esc(namn)}</text></g>` : ''}</g>` : ''}</g>`;
}
/* mark = true: visa logga och vattenstämpel enligt S.edit. mark = objekt: visa just de valen. */
function scen(mm, des, mark, namn) {
  const o = mark === true ? S.edit : mark;
  return `<span class="scen" role="img" aria-label="${esc(mm.namn)}${des ? `, with ${esc(d(des).namn)}` : ''}"><svg viewBox="0 0 ${mm.b} ${mm.b}" aria-hidden="true"><image href="bilder/${mm.foto}.jpg" width="${mm.b}" height="${mm.b}" preserveAspectRatio="xMidYMid slice"/>${(mm.flera || [mm.q]).map((q, i) => tryck(mm, q, i, des, namn)).join('')}</svg>${o ? marken(o.b || brand(), o) : ''}</span>`;
}
const LAGE = { t: 'top:4cqw;', m: 'top:50%;', b: 'bottom:4cqw;', l: 'left:4cqw;', c: 'left:50%;', r: 'right:4cqw;' };
const lage = (k, rot = 0) => `${LAGE[k[0]]}${LAGE[k[1]]}transform:translate(${k[1] === 'c' ? '-50%' : '0'},${k[0] === 'm' ? '-50%' : '0'})${rot ? ` rotate(${rot}deg)` : ''};`;
const fontFam = (b) => { const egen = S.fonter.find((f) => f.namn === b.font); return (egen ? `'${egen.id}', sans-serif` : `'${b.font}', ${(FONTER.find(([n]) => n === b.font) || ['', 'sans-serif'])[1]}`).replace(/"/g, "'"); };
const fargKod = (b, ref) => ({ vit: '#FFFFFF', svart: '#11272E' }[ref] || b.farger.find((f) => f.id === ref)?.kod || '#FFFFFF');
function marken(b, o) {
  let ut = '';
  if (o.vm && harVm(b)) {
    const bild = b.vmTyp === 'bild', stil = bild ? '' : `font-family:${fontFam(b)};color:${fargKod(b, b.vmFarg)};`, fs = b.vmStorlek / 6, op = b.vmOp / 100;
    const tecken = bild ? (b.vmSrc ? `<img src="${b.vmSrc}" alt="" style="height:3em;width:auto">` : `<span class="vm-prov">${initialer(b)}</span>`) : esc(b.vmText);
    ut += b.vmRep ? `<span class="e-rep" style="${stil}font-size:${fs / 1.6}cqw;opacity:${op};transform:rotate(${b.vmRot}deg)">${Array(40).fill(`<span>${tecken}</span>`).join('')}</span>` : `<span class="e-m" style="${lage(b.vmLage, b.vmRot)}${stil}font-size:${fs}cqw;opacity:${op}">${tecken}</span>`;
  }
  if (o.logga && b.logga) { const s = b.loggaStorlek; ut += b.loggaSrc ? `<img class="e-m" src="${b.loggaSrc}" alt="" style="${lage(b.loggaLage)}width:${s * 1.4}cqw;opacity:${b.loggaOp / 100}">` : `<span class="e-m e-logga" style="${lage(b.loggaLage)}width:${s}cqw;height:${s}cqw;font-size:${s * .38}cqw;opacity:${b.loggaOp / 100}">${initialer(b)}</span>`; }
  return ut;
}

/* ---------- regler ---------- */
const skarpa = (dd, mm) => (mm === 'm7' ? (dd === 'd3' ? 'Blurry' : 'OK') : 'Sharp');
const hoppas = (dd, mm) => !S.hoppaInte && S.kollar.daliga && Boolean(m(mm).liggande) && !d(dd).bred;
const last = (id) => S.gratis && !FRIA.includes(id) && !m(id)?.egen;
const klarar = (mm, pid) => mm.format.includes(S.ratio[pid]);
const minaPlatt = () => PLATT.filter((p) => S.platt.has(p.id));
const formatOk = (x, v) => (v === 'mina' ? minaPlatt().every((p) => klarar(x, p.id)) : v.startsWith('p:') ? klarar(x, v.slice(2)) : x.format.includes(v.slice(2)));
const matt = (ratio) => { const [x, y] = ratio.split(':').map(Number), px = +S.px; return px ? `${px} × ${Math.round(px * y / x)} px` : S.px === 'egen' ? `${S.egenpx} px on the longest side` : '4000 px or more'; };
const formatNamn = (v) => (v === 'mina' ? 'Works everywhere I sell' : v.startsWith('p:') ? `${v.slice(2)} ${S.ratio[v.slice(2)]}` : `${RATIONAMN[v.slice(2)]} ${v.slice(2)}`);
const fakta = (mm) => (mm.typ === 'Frames' ? `Frame · ${mm.pr}${mm.ramar === '1' ? '' : ` · ${mm.ramar} frames`}` : mm.typ === 'Posters' ? `Poster · ${mm.pr}` : mm.typ === 'Mugs' ? `Mug · ${mm.oz}` : mm.typ.replace(/s$/, ''));
function filtrera(lista, f = S.f, sok = S.sok) {
  const q = sok.toLowerCase().replace(/×/g, 'x').trim();
  return lista.filter((x) => (f.typ === 'All' || x.typ === f.typ) && (!f.fits || !x.liggande || Boolean(d(S.nu)?.bred)) && TYPNYCKLAR.every((k) => !f[k] || x[k] === f[k]) && (!f.rum || x.rum === f.rum)
    && (!f.added || x.dagar <= (f.added === 'besok' ? 6 : +f.added)) && (!f.format || formatOk(x, f.format))
    && (!q || `${x.namn} ${x.rum} ${x.typ} ${x.taggar || ''} ${(PR[x.pr] || '').replace(/×/g, 'x')}`.toLowerCase().includes(q)));
}
const listIds = (l) => (l.smart ? filtrera(alla(), l.f, l.sok).map((x) => x.id) : l.ids.filter((id) => m(id)));
const aktiva = (f = S.f) => [...TYPNYCKLAR.filter((k) => f[k]).map((k) => [k, (TYPFILTER[f.typ] || []).find(([n]) => n === k)?.[2](f[k]) || f[k]]), ...(f.rum ? [['rum', f.rum]] : []), ...(f.added ? [['added', ADDED[f.added]]] : []), ...(f.format ? [['format', formatNamn(f.format)]] : []), ...(f.fits ? [['fits', 'Fits this design']] : [])];
const kallan = () => { const mp = S.egnaMappar.find((x) => 'm:' + x.id === S.kalla); if (mp) return mp.ids.map((id) => S.egna.find((x) => x.id === id)).filter(Boolean); const l = S.listor.find((x) => x.id === S.kalla); return l ? listIds(l).map(m) : S.kalla === 'fav' ? alla().filter((x) => S.fav.has(x.id)) : S.kalla === 'egna' ? S.egna : alla(); };
function visas() {
  const rang = (x) => [S.gratis && last(x.id) ? 1 : 0, x.egen ? 1 : 0], v = filtrera(kallan());
  return S.sort === 'ny' ? v.sort((a, b) => (a.egen - b.egen || 0) || a.dagar - b.dagar) : v.sort((a, b) => { const x = rang(a), y = rang(b); return x[0] - y[0] || x[1] - y[1]; });
}
const namnLista = () => S.namn.split('\n').map((x) => x.trim()).filter(Boolean);
/* Alla bilder som kommer att göras: [design, mockup, namn?]. */
const paren = () => { const ms = [...S.val].filter((id) => m(id)); return S.bLage === 'names' ? namnLista().flatMap((n) => ms.map((x) => [S.nu, x, n])) : [...S.bDesigner].filter((x) => d(x)).flatMap((dd) => ms.map((x) => [dd, x])); };
const bra = () => paren().filter(([a, b]) => !hoppas(a, b));
const nDes = () => (S.bLage === 'names' ? namnLista().length : S.bDesigner.size);
function antalFiler() { const p = bra(), extra = S.edit.kollage ? new Set(p.map(([a, , n]) => a + (n || ''))).size : 0; return minaPlatt().reduce((a, x) => { const k = p.filter(([, b]) => klarar(m(b), x.id)).length; return a + k + (k ? extra : 0); }, 0); }
function filnamn(dd, mm, i, pid, namn) {
  const v = { Date: '2026-12-15', 'Batch name': 'december', 'Design name': snigel(d(dd).namn) + (namn ? '-' + snigel(namn) : ''), SKU: 'sku' + (100 + D.indexOf(d(dd))), Number: String(i + 1).padStart(2, '0'), 'Mockup name': snigel(m(mm).namn), 'Product type': snigel(m(mm).typ), 'Shop name': snigel(brand().namn), Platform: snigel(pid || [...S.platt][0] || 'etsy'), Size: S.px === '0' ? '4000' : S.px === 'egen' ? S.egenpx : S.px };
  return `${iBord() && S.namnStart ? snigel(S.namnStart) + '_' : ''}${NAMNDELAR.filter((n) => S.namnDelar.includes(n)).map((n) => v[n]).join('_') || 'image'}.${((S.vy === 'presets' && S.presets.find((x) => x.id === S.presetEdit)?.fil) || S.fil).toLowerCase()}`;
}
const brandAv = (p) => (p.brand === null ? null : S.brands[p.brand] || null);
const presetText = (p) => [p.platt.join(' + ') || 'No platform yet', p.logga && 'logo', p.vm && 'watermark'].filter(Boolean).join(' · ');
const egnaMappNu = () => S.egnaMappar.find((x) => x.id === S.egnaMapp);
const egnaVisa = () => { const mp = egnaMappNu(); return mp ? mp.ids.map((id) => S.egna.find((x) => x.id === id)).filter(Boolean) : S.egnaMapp === 'utan' ? S.egna.filter((x) => !S.egnaMappar.some((f) => f.ids.includes(x.id))) : S.egna; };
const SETUP = [['salj', 'Tell us where you sell', 'We make the right shape for each place.'], ['design', 'Add your first design', 'A PNG or JPG is all you need.'], ['lista', 'Save your first list', 'Your go-to mockups, one click away.'], ['marke', 'Add your logo or watermark', 'Add it once, use it on every image.'], ['preset', 'Make your first preset', 'All your settings, saved.']];
const setupKlar = () => ({ salj: S.saljKlar, design: S.designer.length > 0, lista: S.listor.some((l) => !l.var), marke: S.brands.some((b) => !b.borta && (b.logga || harVm(b))), preset: S.presets.some((p) => !p.var) });

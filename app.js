/* Händelser och ritning. */
/* ---------- ritning: bara det som ändrats byts ut, så bilder och rörelser inte blinkar ---------- */
function morfa(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b); return; }
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  if (a.hasAttribute('data-behall')) return;
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  if (a.nodeName === 'INPUT') { if (['checkbox', 'radio'].includes(a.type)) a.checked = b.hasAttribute('checked'); else if (a !== document.activeElement) a.value = b.getAttribute('value') || ''; }
  if (a.nodeName === 'TEXTAREA') { if (a !== document.activeElement) a.value = b.value; return; }
  morfaBarn(a, b);
  if (a.nodeName === 'SELECT') a.value = [...b.options].find((o) => o.hasAttribute('selected'))?.value ?? a.options[0]?.value;
}
function morfaBarn(a, b) {
  const na = [...a.childNodes], nb = [...b.childNodes];
  nb.forEach((n, i) => (na[i] ? morfa(na[i], n) : a.append(n)));
  na.slice(nb.length).forEach((n) => n.remove());
}
const satt = (id, html) => { const t = document.createElement('template'); t.innerHTML = html; morfaBarn(document.getElementById(id), t.content); };
let vynyckel = '', dlgnyckel = '', efter = [], fokusForr = null;
/* rundturen behöver en design (steg 2-5) och bilder (steg 5) att visa: låna exempel, lämna tillbaka dem, behåll det kunden valt själv */
let lanDesign = false, lanVal = false;
function turprov() {
  const mal = S.tur === null ? '' : TUR[S.tur][2];
  if (['dpanel', 'typer', 'visa', 'bricka', 'kvitto'].includes(mal)) {
    if (!S.designer.length) { lanDesign = true; S.designer = ['d1']; S.bDesigner = new Set(['d1']); S.nu = 'd1'; }
  } else if (lanDesign) { lanDesign = false; S.designer = S.designer.filter((x) => x !== 'd1'); S.bDesigner.delete('d1'); if (S.nu === 'd1') S.nu = S.designer[0] || null; }
  if (mal === 'kvitto') { if (!S.val.size) { lanVal = true; S.val = new Set(['m18', 'm14']); } } else if (lanVal) { lanVal = false; S.val = new Set(); }
}
function rita() { turprov(); if (S.bDesigner.size > 1 || S.bLage === 'names') S.fler = true; document.body.classList.toggle('sido', iSido());
  if (S.gast) S.vy = 'free'; if (!iBord() && S.vy === 'bord') S.vy = 'skapa';
  if (S.presetEdit && !S.presets.some((p) => p.id === S.presetEdit)) S.presetEdit = null;
  if (!S.designer.includes(S.nu) && S.designer.length) S.nu = S.designer[0];
  const ny = `${S.vy}${S.vy === 'skapa' ? S.steg : ''}${S.friEn || ''}`, yta = $('#yta'), bytt = ny !== vynyckel;
  if (bytt) { yta.innerHTML = ''; vynyckel = ny; }
  yta.dataset.vy = ny; document.body.classList.toggle('gast', S.gast);
  const bord = iBord(); document.body.classList.toggle('bord', bord);
  if (bord) { yta.innerHTML = ''; vynyckel = ''; satt('brickan', ''); } else { if (S.vy === 'bord') S.vy = 'skapa'; satt('yta', vyer[S.vy]()); satt('brickan', bricka()); }
  ritaBord(bord); satt('topp', topp()); satt('demo', demoval());
  const oppen = S.start ? 'start' : S.stor ? 'stor' : S.dlg ? S.dlg.t : '';
  if (oppen !== dlgnyckel) { if (!dlgnyckel) fokusForr = document.activeElement; $('#over').innerHTML = ''; }
  satt('over', dialog());
  const modal = Boolean(oppen); ['topp', 'yta', 'brickan', 'turen', 'skrivbord', 'demo'].forEach((i) => { document.getElementById(i).inert = modal; });
  if (oppen !== dlgnyckel) { dlgnyckel = oppen; const m0 = $('#over #nynamn, #over #kmejl, #over #onskemalet') || $('#over .dialog'); if (m0) { m0.focus({ preventScroll: true }); m0.select?.(); } else if (fokusForr?.isConnected) fokusForr.focus({ preventScroll: true }); }
  satt('turen', turkort()); document.querySelectorAll('.turmal').forEach((e) => e.classList.remove('turmal'));
  if (S.tur !== null) $(`[data-tur="${TUR[S.tur][2]}"]`)?.classList.add('turmal');
  satt('rost', S.toast ? `<div class="toast">${esc(S.toast)}</div>` : '');
  const e = efter; efter = []; e.forEach((f) => f());
}
let toastTid, korTid;
const toast = (t) => { S.toast = t; clearTimeout(toastTid); toastTid = setTimeout(() => { S.toast = ''; rita(); }, 2800); };
const ga = (vy, steg) => { if (vy !== 'presets' && S.presetEdit) gor.presetedit({ id: '' }); S.vy = vy; S.hitta = false; if (steg) S.steg = steg; S.pop = null; S.dlg = null; S.stor = null; S.soon = null; if (iBord()) bordGa(); scrollTo(0, 0); };
const vaxla = (set, id) => (set.has(id) ? set.delete(id) : set.add(id));
const skriv = (id) => ($('#' + id)?.value || '').trim();
const nynamn = () => skriv('nynamn');
const startaKlocka = () => { if (!S.klocka) { S.klocka = true; toast('Your 24 hours of full access start now'); } };

/* ---------- rörelse ---------- */
/* Designen landar i alla mockups, en efter en. */
const landa = () => efter.push(() => { if (lugn.matches) return; [...document.querySelectorAll('.galleri .tryck, .dstor img')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).forEach((e, i) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: i * 35, fill: 'backwards', easing: 'cubic-bezier(.23,1,.32,1)' })); });
/* Den valda bilden flyger ner till brickan. */
function flyg(fran) {
  if (lugn.matches || !fran) return; const a = fran.getBoundingClientRect(), kopia = fran.cloneNode(true);
  efter.push(() => { const mal = $('#hog')?.lastElementChild; if (!mal) return; const b = mal.getBoundingClientRect(); if (!b.width) return;
    Object.assign(kopia.style, { position: 'fixed', zIndex: 45, left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, pointerEvents: 'none', transformOrigin: '0 0' }); kopia.className = 'bild flygare'; document.body.append(kopia);
    mal.animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], { duration: 480 });
    kopia.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})`, opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.77,0,.175,1)' }).onfinish = () => kopia.remove(); });
}
setInterval(() => {
  if (document.hidden || lugn.matches || S.vy !== 'skapa' || S.steg !== 1 || S.gast || S.dlg || S.start || S.tur !== null) return;
  const s = $('#scenen'), k = $('#scenklon'); if (!s || !k) return;
  k.innerHTML = s.innerHTML; scenNr++; rita();
  k.firstElementChild?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease', fill: 'forwards' }).finished.then(() => { k.innerHTML = ''; }).catch(() => {});
}, 3200);

/* ---------- filer: kundens egna bilder läses in på riktigt, men lämnar aldrig datorn ---------- */
const las = (fil) => new Promise((ok, nej) => { const u = URL.createObjectURL(fil), b = new Image(); b.onload = () => ok({ u, bred: b.width > b.height * 1.1 }); b.onerror = () => { URL.revokeObjectURL(u); nej(); }; b.src = u; });
async function taemot(typ, filer) {
  if (typ === 'psd') { for (const f of filer) nyEgen(f.name.replace(/\.[^.]+$/, '')); if (filer.length) toast('Your mockup is ready. You find it next to ours'); return rita(); }
  if (typ === 'fonter') { await nyaFonter(filer); return rita(); }
  if (typ === 'font') { const nya = await nyaFonter(filer); if (nya.length) brand().font = nya[nya.length - 1].namn; return rita(); }
  if (egenMapp(typ)) { await nyaFiler(typ, filer); return rita(); }
  let n = 0; const b = brand();
  for (const f of filer) {
    try { const { u, bred } = await las(f);
      if (typ === 'design') { const id = 'u' + Date.now() + n; D.push({ id, namn: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 40) || 'My design', src: u, egen: true, bred }); S.designer.push(id); S.bDesigner.add(id); S.nu = id; n++; }
      if (typ === 'logga') { b.loggaSrc = u; b.logga = true; n++; } if (typ === 'vm') { b.vmSrc = u; b.vmBild = true; b.vmTyp = 'bild'; n++; }
    } catch { toast('We could not read that file. Try a PNG or JPG'); }
  }
  if (n === 1 && typ === 'design' && enDesign()) S.bDesigner = new Set([S.nu]);
  if (n && typ === 'design') { if (S.designer.length === n) S.bDesigner = new Set(S.designer); toast(n === 1 ? 'Your design is in' : `${n} designs are in`); startaKlocka(); landa(); if (S.vy === 'skapa' && S.steg === 1) scrollTo({ top: 0 }); if (iBord() && S.vy !== 'skapa') ga('skapa'); }
  else if (n) toast('Uploaded');
  rita();
}
function nyEgen(namn) { const bas = M[(S.egna.length * 3 + 1) % M.length], e = { ...bas, id: 'e' + Date.now() + S.egna.length, namn: (namn || `My mockup ${S.egna.length + 1}`).slice(0, 40), egen: true, dagar: 0, taggar: 'my own' }; S.egna.push(e); const f = egnaMappNu(); if (f) f.ids.push(e.id); klippdefs(); }
const filval = $('#filval'); let filtyp = 'design';
filval.addEventListener('change', () => { taemot(filtyp, [...filval.files]); filval.value = ''; });
const slappyta = (ev) => ev.target.closest?.('[data-slapp]');
document.addEventListener('dragover', (ev) => { ev.preventDefault(); document.body.classList.add('drar'); document.querySelectorAll('[data-slapp]').forEach((e) => e.classList.toggle('over', e === slappyta(ev))); });
document.addEventListener('dragleave', (ev) => { if (!ev.relatedTarget) document.body.classList.remove('drar'); });
document.addEventListener('drop', (ev) => { ev.preventDefault(); document.body.classList.remove('drar'); document.querySelectorAll('[data-slapp]').forEach((e) => e.classList.remove('over')); const f = [...(ev.dataTransfer?.files || [])]; if (!f.length || S.gast || S.dlg || S.start) return; taemot(slappyta(ev)?.dataset.slapp || (f.every((x) => /\.psd$/i.test(x.name)) ? 'psd' : f.every(arFont) ? 'fonter' : 'design'), f); });
document.addEventListener('paste', (ev) => { const f = [...(ev.clipboardData?.files || [])].filter((x) => x.type.startsWith('image/')); if (f.length && !S.gast) taemot('design', f); });

/* ---------- presets ---------- */
const filinst = () => ({ namnDelar: [...S.namnDelar], mappar: S.mappar, csv: S.csv });
const anvandPreset = (p) => { S.edit = { logga: Boolean(p.logga), vm: Boolean(p.vm), kollage: S.edit.kollage }; if (p.brand !== null) S.butik = p.brand; S.platt = new Set(p.platt); S.px = p.px; S.fil = p.fil; S.kval = p.kval; if (p.egenpx) S.egenpx = p.egenpx; S.namnDelar = [...p.namnDelar]; S.mappar = p.mappar; S.csv = p.csv; };
const klon = (x) => JSON.parse(JSON.stringify(x));
const egetUtseende = (tomt0) => { if (!tomt0 && !S.presets.some((p) => !p.var && p.brand === S.butik) && !brand().borta) return S.butik; S.brands.push(tomt0 ? nyBrand('My shop') : klon(brand())); return S.brands.length - 1; };
const presetFranNu = (namn, t0) => ({ id: 'p' + Date.now(), namn, brand: egetUtseende(t0), platt: [...S.platt], logga: !t0 && S.edit.logga, vm: !t0 && S.edit.vm, px: S.px, egenpx: S.egenpx, fil: S.fil, kval: S.kval, ...filinst() });
const presetNu = () => S.presets.find((x) => x.id === S.presetEdit);
/* Vägen till logga och vattenstämpel öppnar den preset vars utseende används just nu. */
const oppnaBrand = (k) => { const p = S.presets.find((x) => !x.var && x.brand === S.butik) || S.presets.find((x) => !x.var); ga('presets'); S.peFlik = 'mark'; if (p) gor.presetedit({ id: p.id }); else gor.presetny(); const nu = presetNu(); if (nu && k) { nu[k] = true; if (k === 'vm') brand().vm = true; } };

/* ---------- allt man kan göra ---------- */
const gor = {
  ingen: () => 'stilla', besked: (e) => toast(e.t), tog: (e) => { S[e.k] = !S[e.k]; }, kolla: (e) => { S.kollar[e.k] = !S.kollar[e.k]; },
  bord: () => bordVaxla(), oppna: (e) => bordOppna(e.v), ...bordgor, ...pluggor, fstang: (e) => bordStang(e.v), fstor: (e) => bordStor(e.v), hem: () => { if (S.gast) S.friEn = null; else ga('skapa', 1); }, vy: (e) => { if (e.v === 'skapa' && S.vy === 'skapa') return; ga(e.v); },
  navga: (e) => {
    if (e.v === 'en') { S.bLage = 'designs'; S.bDesigner = new Set(S.nu ? [S.nu] : []); S.fler = false; return ga('skapa', 1); }
    if (e.v === 'flera') { if (!S.fler) S.bDesigner = new Set(S.designer); S.fler = true; return ga('skapa', 1); }
    if (e.v === 'hitta') { ga('skapa', 2); S.hitta = true; return; }
    if (['listor', 'egna'].includes(e.v)) { ga('mina'); S.flik = e.v; S.egnaVal.clear(); return; }
    ga(e.v);
  },
  steg: (e) => ga('skapa', +e.n), behoverdesign: () => { ga('skapa', 1); toast('Your picks are saved. Now add a design'); },
  pop: (e) => { S.pop = S.pop === e.p ? null : e.p; S.svar = null; }, kod: () => { ga('konto'); efter.push(() => $('#kod')?.focus()); },
  dlg: (e) => { S.pop = null; S.stor = null; S.start = false; S.dlg = { t: e.t, id: e.id }; }, stangallt: () => { S.dlg = null; S.stor = null; },
  // designer
  valjfil: (e) => { filtyp = e.t; filval.accept = { psd: '.psd,.psb', font: '.ttf,.otf,.woff,.woff2', fonter: '.ttf,.otf,.woff,.woff2' }[e.t] ?? (egenMapp(e.t) ? '' : 'image/png,image/jpeg,image/webp'); filval.multiple = ['design', 'psd', 'fonter'].includes(e.t) || Boolean(egenMapp(e.t)); filval.click(); return 'stilla'; },
  prov: (e) => { const forsta = !S.designer.length; if (!S.designer.includes(e.id)) { S.designer.push(e.id); toast(`“${d(e.id).namn}” is in`); } if (forsta) S.bDesigner = new Set(); if (enDesign()) S.bDesigner.clear(); S.bDesigner.add(e.id); S.nu = e.id; startaKlocka(); if (S.vy !== 'skapa') ga('skapa', 2); landa(); },
  bdesign: (e) => { if (S.vy === 'skapa' && S.steg === 3 && S.bDesigner.size === 1 && S.bDesigner.has(e.id)) return toast('Keep at least one design'); if (enDesign() && S.steg === 1) { S.bDesigner = new Set([e.id]); S.nu = e.id; return; } vaxla(S.bDesigner, e.id); if (S.bDesigner.has(e.id)) S.nu = e.id; else if (S.bDesigner.size) S.nu = [...S.bDesigner].pop(); },
  dalla: () => { S.bDesigner = S.bDesigner.size === S.designer.length ? new Set([S.nu]) : new Set(S.designer); }, dlista: (e) => { const ids = S.designlistor[+e.i].ids.filter((id) => S.designer.includes(id)); if (!ids.length) return toast('Those designs are removed'); S.bDesigner = new Set(ids); S.nu = ids[0]; },
  dlistaanvand: (e) => { gor.dlista(e); S.bLage = 'designs'; ga('skapa', 2); }, tilldesign: (e) => { S.nu = e.id; if (medMeny()) { S.fler = false; S.bDesigner.clear(); } S.bDesigner.add(e.id); S.bLage = 'designs'; ga('skapa', 2); landa(); },
  tabortdesign: (e) => { const namn = d(e.id).namn; S.designer = S.designer.filter((x) => x !== e.id); S.bDesigner.delete(e.id); if (!S.designer.includes(S.nu)) S.nu = S.designer[0] || null; if (!S.bDesigner.size && S.nu) S.bDesigner.add(S.nu); if (S.designer.length < 2) S.jamfor = false; toast(`“${namn}” is removed`); },
  blage: (e) => { S.bLage = e.l; }, nu: (e) => { S.nu = e.id; if (enDesign()) S.bDesigner = new Set([e.id]); landa(); },
  dlval: (e) => { const i = S.dlg.ids || (S.dlg.ids = []); S.dlg.ids = i.includes(e.id) ? i.filter((x) => x !== e.id) : [...i, e.id]; },
  nydesignlista: () => { const namn = nynamn(); if (!namn) return toast('Give the list a name first'); if (!S.dlg.ids?.length) return toast('Click the designs you want in it'); S.designlistor.push({ namn, ids: S.dlg.ids }); S.dlg = null; toast(`“${namn}” is saved`); },
  // mockups
  valj: (e, el) => { if (last(e.id)) { S.stor = null; S.dlg = { t: 'stopp', id: e.id }; return; } const ny = !S.val.has(e.id); vaxla(S.val, e.id); if (ny && S.vy === 'skapa' && S.steg === 2 && !S.stor) flyg(el?.querySelector('.bild')); },
  valrensa: () => { S.val.clear(); }, valjalla: () => { const v = visas().filter((x) => !last(x.id)); if (v.every((x) => S.val.has(x.id))) v.forEach((x) => S.val.delete(x.id)); else v.forEach((x) => S.val.add(x.id)); },
  fav: (e) => { vaxla(S.fav, e.id); if (S.fav.size === 3 && !S.favFragad) { S.favFraga = true; S.favFragad = true; } }, favlista: () => { S.favFraga = false; S.dlg = { t: 'lista', ids: [...S.fav] }; },
  kalla: (e) => { S.kalla = e.v; }, typ: (e) => { S.f.typ = e.t; if (S.f.added === 'besok') S.f.added = ''; TYPNYCKLAR.forEach((k) => { S.f[k] = ''; }); S.soon = null; }, soon: (e) => { S.soon = S.soon === e.t ? null : e.t || null; }, fits: () => { S.f.fits = !S.f.fits; }, fset: (e) => { S.f[e.k] = S.f[e.k] === e.v ? '' : e.v; }, sortera: (e) => { S.sort = e.v; },
  rensa: (e) => { if (e.k === 'sok') S.sok = ''; else S.f[e.k] = e.k === 'fits' ? false : ''; }, rensaallt: () => { S.f = { ...tomtFilter(), typ: S.dlg ? S.f.typ : 'All' }; S.sok = ''; if (!S.dlg) S.kalla = 'alla'; },
  samling: (e) => { const r = M.filter((x) => x.rum === e.r && x.typ === 'Frames'), v = r.filter((x) => !last(x.id)); v.forEach((x) => S.val.add(x.id)); S.kalla = 'alla'; S.sok = ''; S.f = { ...tomtFilter(), typ: 'Frames', rum: e.r }; S.dlg = null; toast(`${fl(v.length, 'mockup')} from “${e.r}” picked`); },
  rosta2: (e) => { S.roster[e.t] = (S.roster[e.t] || 12 + e.t.length * 3) + 1; toast('Your vote is in'); }, onska: () => { const t = skriv('onskan'); toast(t ? 'Thanks. We read every wish' : 'Write what you want to see first'); if (t) S.soon = null; }, onskemal: () => { if (!skriv('onskemalet')) return toast('Write your wish first'); S.dlg = null; toast('Thanks. We read every wish'); },
  bladdra: () => ga('skapa', 2), nytt: () => { if (S.f.added === 'besok') { S.f.added = ''; return; } S.f = { ...tomtFilter(), added: 'besok' }; S.sok = ''; S.kalla = 'alla'; S.nyttSett = true; ga('skapa', 2); },
  stor: (e) => { S.stor = [e.d || visDes() || 'd1', e.id, e.n || '', e.r]; },
  skala: (e) => { const id = S.stor[1], f = +e.f; S.skala[id] = f ? Math.min(1.5, Math.max(.6, (S.skala[id] || 1) * f)) : 1; },
  storpil: (e) => { const [a, b, n, r] = S.stor, l = r !== undefined ? S.korningar[+r].par : S.vy === 'skapa' && S.steg === 3 ? bra() : S.vy === 'mina' ? (S.flik === 'egna' ? egnaVisa() : alla().filter((x) => S.fav.has(x.id))).map((x) => [a, x.id]) : visas().map((x) => [a, x.id]); if (!l.length) return; const i = l.findIndex((x) => x[0] === a && x[1] === b && (x[2] || '') === (n || '')), x = l[(i + +e.r + l.length) % l.length]; S.stor = [x[0], x[1], x[2] || '', r]; },
  // listor
  vallista: () => { S.dlg = { t: 'lista', ids: [...S.val] }; }, flik: (e) => { S.flik = e.v; S.egnaVal.clear(); },
  anvandlista: (e) => { const ids = listIds(S.listor.find((x) => x.id === e.id)), v = ids.filter((id) => !last(id)); S.val = new Set(v); S.bLista = e.id; ga('skapa', S.designer.length ? 3 : 1); toast(v.length < ids.length ? `${ids.length - v.length} need full access and are left out` : `${fl(v.length, 'mockup')} picked`); },
  oppnalista: (e) => { S.kalla = e.id; S.f = tomtFilter(); S.sok = ''; ga('skapa', 2); }, anvandfav: () => { S.val = new Set([...S.fav].filter((x) => !last(x))); ga('skapa', S.designer.length ? 3 : 1); }, nylistafran: () => { ga('skapa', 2); toast('Pick mockups, then press “Save as a list”'); },
  nylista: () => { const namn = nynamn(); if (!namn) return toast('Give the list a name first'); S.listor.unshift({ id: 'l' + Date.now(), namn, ids: [...S.dlg.ids] }); S.egnaVal.clear(); S.dlg = null; toast(`“${namn}” is saved`); },
  tilllista: (e) => { const l = S.listor.find((x) => x.id === e.id); S.dlg.ids.forEach((id) => { if (!l.ids.includes(id)) l.ids.push(id); }); S.egnaVal.clear(); S.dlg = null; toast(`Added to “${l.namn}”`); },
  sparasok: () => { const namn = nynamn() || 'My search'; S.listor.unshift({ id: 'l' + Date.now(), namn, smart: true, f: { ...S.f }, sok: S.sok, ids: [] }); S.dlg = null; toast(`“${namn}” is saved`); },
  listaedit: (e) => { S.dlg = { t: 'listaedit', id: e.id }; }, listaur: (e) => { const l = S.listor.find((x) => x.id === S.dlg.id); l.ids = l.ids.filter((x) => x !== e.id); }, listatill: (e) => { S.listor.find((x) => x.id === S.dlg.id).ids.push(e.id); },
  tabort: (e) => { const l = S.listor.find((x) => x.id === e.id); S.listor = S.listor.filter((x) => x !== l); if (S.kalla === e.id) S.kalla = 'alla'; toast(`“${l.namn}” is deleted`); },
  // egna mockups
  egnavalj: (e) => vaxla(S.egnaVal, e.id), egnarensa: () => S.egnaVal.clear(), egnamapp: (e) => { S.egnaMapp = e.id || null; S.egnaVal.clear(); }, egnaalla: () => { const v = egnaVisa(); if (S.egnaVal.size >= v.length) S.egnaVal.clear(); else v.forEach((x) => S.egnaVal.add(x.id)); },
  egnalista: () => { S.dlg = { t: 'lista', ids: [...S.egnaVal] }; }, egnatillmapp: () => { S.dlg = { t: 'mapp', ids: [...S.egnaVal] }; }, egnabatch: () => { S.egnaVal.forEach((id) => S.val.add(id)); S.egnaVal.clear(); ga('skapa', S.designer.length ? 3 : 1); },
  tillmapp: (e) => { const f = S.egnaMappar.find((x) => x.id === e.id); S.dlg.ids.forEach((id) => { if (!f.ids.includes(id)) f.ids.push(id); }); S.egnaVal.clear(); S.dlg = null; toast(`Added to “${f.namn}”`); },
  nymapp: () => { const namn = nynamn(); if (!namn) return toast('Give the folder a name first'); const f = { id: 'f' + Date.now(), namn, ids: [...(S.dlg.ids || [])] }; S.egnaMappar.push(f); S.egnaVal.clear(); S.egnaMapp = f.id; S.dlg = null; toast(`The folder “${namn}” is ready`); },
  mappdop: () => { const namn = nynamn(); if (!namn) return toast('Give the folder a name first'); egnaMappNu().namn = namn; S.dlg = null; }, mappur: () => { const f = egnaMappNu(); f.ids = f.ids.filter((id) => !S.egnaVal.has(id)); S.egnaVal.clear(); toast('Taken out of the folder. The files are still under All'); },
  mappbort: () => { const f = egnaMappNu(); S.egnaMappar = S.egnaMappar.filter((x) => x !== f); S.egnaMapp = null; S.egnaVal.clear(); toast(`The folder “${f.namn}” is deleted. Your files are still here`); }, mappbatch: () => { S.val = new Set(egnaMappNu().ids); ga('skapa', S.designer.length ? 3 : 1); },
  mapptry: () => { S.kalla = 'm:' + S.egnaMapp; S.f = tomtFilter(); S.sok = ''; ga('skapa', 2); },
  mapplista: () => { const f = egnaMappNu(); if (S.listor.some((l) => !l.var && l.namn === f.namn)) return toast(`“${f.namn}” is already a list`); S.listor.unshift({ id: 'l' + Date.now(), namn: f.namn, ids: [...f.ids] }); toast(`“${f.namn}” is saved as a list`); },
  // nedladdning
  platt: (e) => { vaxla(S.platt, e.id); S.saljKlar = true; }, barafel: (e) => { S.baraFel = e.v === '1'; }, hoppainte: () => { S.hoppaInte = true; }, namndel: (e) => { S.namnDelar = S.namnDelar.includes(e.n) ? S.namnDelar.filter((x) => x !== e.n) : [...S.namnDelar, e.n]; },
  etog: (e) => { const b = brand(); if ((e.k === 'logga' && !b.logga) || (e.k === 'vm' && !harVm(b))) { oppnaBrand(e.k); toast(e.k === 'vm' ? 'Make your watermark here. Then it is one click' : 'Add your logo here. Then it is one click'); return; } S.edit[e.k] = !S.edit[e.k]; },
  bpreset: (e) => { vaxla(S.bPresets, e.id); const v = [...S.bPresets].map((id) => S.presets.find((p) => p.id === id)).filter(Boolean); if (v.length) { anvandPreset(v[0]); S.platt = new Set(v.flatMap((p) => p.platt)); toast(v.length > 1 ? `${v.length} presets are on` : `“${v[0].namn}” is on`); } },
  sparapreset: () => { const namn = nynamn() || 'My preset', p = presetFranNu(namn); S.presets.unshift(p); S.bPresets = new Set([p.id]); S.dlg = null; toast(`“${namn}” is saved in Presets`); },
  laddaner: () => { const par = bra(), n = antalFiler(); if (!n) return; S.kvarIdag = Math.max(0, S.kvarIdag - n); if (S.kor && !S.kor.klar) S.bilder += S.kor.n - S.kor.gjort; clearInterval(korTid); S.kor = { n, gjort: 0, klar: false };
    korTid = setInterval(() => { if (!S.kor || S.kor.klar) return clearInterval(korTid); S.kor.gjort++; S.bilder++; if (S.kor.gjort >= S.kor.n) { S.kor.klar = true; clearInterval(korTid); } rita(); }, Math.max(140, Math.min(700, 7000 / n)));
    S.korningar.unshift({ gjord: Date.now(), par, red: { ...S.edit, b: brand() } }); ga('klara'); },
  korklar: () => ga('klara'), omigen: () => { if (S.kor?.klar) S.kor = null; S.val.clear(); ga('skapa', 1); }, igen: (e) => { S.val = new Set(S.korningar[+e.i].par.map(([, b]) => b).filter((x) => m(x) && !last(x))); if (S.kor?.klar) S.kor = null; ga('skapa', 1); toast('Mockups picked. Now choose your designs'); },
  // presets
  presetedit: (e) => { const nu = presetNu(), p = S.presets.find((x) => x.id === e.id && !x.var);
    if (nu) Object.assign(nu, filinst()); else if (p) { S.filUndan = filinst(); S.butikUndan = S.butik; }
    if (p) { Object.assign(S, { namnDelar: [...p.namnDelar], mappar: p.mappar, csv: p.csv }); S.presetSenast = p.id; S.butik = p.brand; } else { if (S.filUndan) Object.assign(S, S.filUndan); S.filUndan = null; if (S.butikUndan != null) S.butik = S.butikUndan; S.butikUndan = null; }
    S.presetEdit = p ? p.id : null; },
  presetnyfran: () => { ga('presets'); gor.presetny(); },
  presetny: () => { const p = presetFranNu('My new preset', true); S.presets.unshift(p); S.peFlik = 'mark'; gor.presetedit({ id: p.id }); efter.push(() => $('.rubrikfalt')?.select()); },
  presetbort: (e) => { S.pmeny = null; gor.presetedit({ id: '' }); const p = S.presets.find((x) => x.id === e.id); S.presets = S.presets.filter((x) => x !== p); S.bPresets.delete(e.id); S.brands[p.brand].borta = true; if (S.butik === p.brand) { const kvar = S.presets.find((x) => !x.var); if (kvar) S.butik = kvar.brand; else { S.brands.push(nyBrand('My shop')); S.butik = S.brands.length - 1; S.edit.logga = S.edit.vm = false; } } toast(`“${p.namn}” is deleted`); },
  presetkopia: (e) => { S.pmeny = null; Object.assign(presetNu(), filinst()); const i = S.presets.findIndex((x) => x.id === e.id), p = S.presets[i], k = { ...p, id: 'p' + Date.now(), brand: (S.brands.push(klon(S.brands[p.brand])), S.brands.length - 1), namn: p.namn + ', copy', platt: [...p.platt], namnDelar: [...p.namnDelar] }; S.presets.splice(i + 1, 0, k); gor.presetedit({ id: k.id }); toast(`“${k.namn}” is added`); },
  presetbatch: (e) => { const p = S.presets.find((x) => x.id === e.id); Object.assign(p, filinst()); S.bPresets = new Set([e.id]); ga('skapa', !S.designer.length ? 1 : S.val.size ? 3 : 2); anvandPreset(p); toast(`“${p.namn}” is on`); },
  pmeny: (e) => { S.pmeny = S.pmeny === e.id ? null : e.id; }, peflik: (e) => { S.peFlik = e.v; }, petog: (e) => { const p = presetNu(); p[e.k] = !p[e.k]; if (e.k === 'vm' && p.vm) brand().vm = true; }, peplatt: (e) => { const p = presetNu(); p.platt = p.platt.includes(e.id) ? p.platt.filter((x) => x !== e.id) : [...p.platt, e.id]; },
  btog: (e) => { const b = brand(); b[e.k] = !b[e.k]; if (e.k === 'logga' && !b.logga) b.loggaSrc = null; if (e.k === 'vmBild' && !b.vmBild) b.vmSrc = null; if (e.k === 'vmRep') b.vmRot = b.vmRep ? b.vmRot || -25 : b.vmRot === -25 ? 0 : b.vmRot; }, bset: (e) => { brand()[e.k] = e.v; },
  bfargny: () => { brand().farger.push(nyFarg('New color', '#8A8F8C')); }, bfargbort: (e) => { const b = brand(); b.farger = b.farger.filter((f) => f.id !== e.id); if (b.vmFarg === e.id) b.vmFarg = 'vit'; }, tillbrands: () => oppnaBrand(),
  // konto, hjälp, rundtur
  mintyp: (e) => { S.minaTyper = S.minaTyper.includes(e.t) ? S.minaTyper.filter((x) => x !== e.t) : TYPER.map(([t]) => t).filter((t) => t === e.t || S.minaTyper.includes(t)); }, starttyp: (e) => vaxla(S.startTyper, e.t),
  startklar: () => { if (S.startTyper.size) S.minaTyper = TYPER.map(([t]) => t).filter((t) => S.startTyper.has(t)); S.saljKlar = true; S.start = false; }, starthoppa: () => { S.start = false; },
  setupvisa: (e) => { S.dlg = null; ({ salj: () => ga('konto'), design: () => ga('skapa', 1), lista: () => gor.nylistafran(), marke: () => oppnaBrand(), preset: () => ga('presets') })[e.id](); }, setupbort: () => { S.setupBort = true; S.dlg = null; },
  setupgor: (e) => { ({ salj: () => { S.platt = new Set(['Etsy']); S.saljKlar = true; }, design: () => { S.designer = ['d1']; S.bDesigner = new Set(['d1']); S.nu = 'd1'; startaKlocka(); }, lista: () => S.listor.unshift({ id: 'l' + Date.now(), namn: 'My first list', ids: [...S.listor.find((l) => l.id === 'l3').ids] }), marke: () => { const b = brand(); b.vm = true; b.vmTyp = 'text'; }, preset: () => S.presets.unshift(presetFranNu(`${brand().namn}, ${[...S.platt].join(' and ') || 'Etsy'}`)) })[e.id](); if (e.id !== 'design') toast('Done'); },
  hjalpgor: () => { S.pop = null; if (!harVm(brand())) { oppnaBrand('vm'); toast('Make your watermark here. Then it is one click'); } else { S.edit.vm = true; toast('Done. Your watermark is on all images'); } }, fraga: () => { S.svar = skriv('fragan') ? 'Thanks. In the real app you get an answer right here.' : 'Type your question first.'; },
  tur: () => { S.tur = 0; turga(); }, turnasta: () => { if (S.tur === TUR.length - 1) S.tur = null; else { S.tur++; turga(); } }, turbak: () => { S.tur--; turga(); }, turslut: () => { S.tur = null; },
  anvandkod: () => { if (!skriv('kod')) return toast('Type your code first'); S.klocka = true; S.gratis = false; toast('Code added. 7 days of full access'); },
  lage: (e) => { location.hash = e.l === 'trial' ? '' : e.l; location.reload(); return 'stilla'; },
  frien: (e) => { S.friEn = e.id || null; scrollTo(0, 0); }, konto: (e) => { S.dlg = { t: 'konto', s: e.s }; }, psd: (e) => { S.dlg = { t: 'konto', s: 'psd', id: e.id }; }, frianvand: (e) => { S.dlg = { t: 'konto', s: 'try', id: e.id }; },
  skapakonto: () => { const dl = S.dlg; nyKund(); Object.assign(S, { gast: false, gratis: false, friEn: null }); if (dl.id) { S.val = new Set([dl.id]); S.friaMina = [dl.id]; } if (dl.s === 'psd') { ga('mina'); S.flik = 'egna'; } else ga('skapa', 1); toast(dl.s === 'psd' ? 'Welcome! Your mockup is saved here' : 'Welcome! Now add your design'); },
  friuse: (e) => { S.val.add(e.id); ga('skapa', S.designer.length ? 2 : 1); },
};
const turga = () => { const [vy, steg] = TUR[S.tur]; ga(vy, steg); efter.push(() => { const e = $('.turmal'); if (e && !e.closest('#topp,#brickan')) e.scrollIntoView({ block: 'center' }); }); };

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-gor]');
  if ((S.pop || S.pmeny) && !ev.target.closest('.popp')) { S.pop = S.pmeny = null; if (!el) return rita(); }
  if (!el || el.disabled) return;
  if (el.tagName === 'INPUT' && el.type === 'checkbox') ev.preventDefault();
  if (gor[el.dataset.gor](el.dataset, el) !== 'stilla') setTimeout(rita, 0);
});
document.addEventListener('submit', (ev) => { ev.preventDefault(); const f = ev.target.dataset.form; gor[f === 'kod' ? 'anvandkod' : f](ev.target.dataset); if (f === 'fraga' && skriv('fragan')) $('#fragan').value = ''; rita(); });
const sattin = (k, v) => {
  if (k === 'lage') return gor.lage({ l: v });
  if (k.startsWith('ratio:')) S.ratio[k.slice(6)] = v;
  else if (k.startsWith('f:')) S.f[k.slice(2)] = v;
  else if (k.startsWith('bf:')) { const [, id, n] = k.split(':'), f = brand().farger.find((x) => x.id === id); if (n === 'namn') f.namn = v.trim() || f.namn; else if (hex(v)) f.kod = hex(v); else return false; }
  else if (k.startsWith('b:')) { const n = k.slice(2), b = brand(); if (n === 'namn') { const ny = v.trim() || b.namn; if (b.vmText === b.namn) b.vmText = ny; b.namn = ny; } else b[n] = n === 'vmText' ? v : +v; }
  else if (k.startsWith('pe:')) { const p = presetNu(), n = k.slice(3); p[n] = n === 'namn' ? v.trim() || p.namn : v; }
  else if (k === 'listnamn') { const l = S.listor.find((x) => x.id === S.dlg?.id); if (l && v.trim()) l.namn = v.trim(); } else S[k] = v;
};
document.addEventListener('change', (ev) => { const k = ev.target.dataset?.in; if (!k) return; if (sattin(k, ev.target.value) === false) toast('That is not a color code. Try one like #C8432B'); if (k !== 'lage') setTimeout(rita, 0); });
document.addEventListener('input', (ev) => {
  const t = ev.target, k = t.dataset?.in; if (!k) return;
  if ('live' in t.dataset) { sattin(k, t.value); return rita(); }
  if (!/^bf?:/.test(k) || k === 'b:namn' || (k.endsWith(':kod') && !hex(t.value))) return;
  sattin(k, t.value); if ($('#bprev')) satt('bprev', bprev()); const o = $(`[data-visa="${k.slice(2)}"]`); if (o) o.textContent = t.value + (t.dataset.e || '');
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { if (S.stor || S.dlg || S.pop || S.pmeny) { S.stor = S.dlg = S.pop = S.pmeny = null; rita(); } else if (S.tur !== null) { S.tur = null; rita(); } }
  if (S.stor && ['ArrowRight', 'ArrowLeft'].includes(ev.key)) { ev.preventDefault(); gor.storpil({ r: ev.key === 'ArrowRight' ? 1 : -1 }); rita(); }
});
addEventListener('scroll', () => document.body.classList.toggle('rullat', scrollY > 8), { passive: true });

/* ---------- lägen: #new ny kund, #free gratiskonto, #guest besökare ---------- */
function nyKund() { Object.assign(S, { ny: true, designer: [], bDesigner: new Set(), nu: null, val: new Set(), fav: new Set(), favFragad: false, saljKlar: false, klocka: false, platt: new Set(['Etsy']), bPresets: new Set(), brands: [nyBrand('My shop')], butik: 0, listor: S.listor.filter((l) => l.var), presets: S.presets.filter((p) => p.var), designlistor: [], korningar: [], friaMina: [], bilder: 0, kvarIdag: 10, egna: [], egnaMappar: [], egnaVal: new Set(), egnaMapp: null }); }
const lageNu = location.hash.slice(1);
if (lageNu === 'new') { nyKund(); S.start = true; }
if (lageNu === 'free' || lageNu === 'guest') S.gratis = true;
if (lageNu === 'guest') Object.assign(S, { gast: true, vy: 'free', friEn: 'm18' });
if (S.bord && !S.gast) S.vy = 'bord'; klippdefs(); rita(); document.body.classList.add('klar'); hamtaLager();

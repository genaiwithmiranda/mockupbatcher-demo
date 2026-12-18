/* Skrivbordsläget: mappar på ett skrivbord och programmet som en liten plugin. Allt annat finns i den fulla versionen. */
Object.assign(S, { bord: false, fonster: [], geo: {}, startad: false });
try { S.bord = localStorage.getItem('mb-bord') === '1'; S.startad = localStorage.getItem('mb-startad') === '1'; } catch { /* file:// utan lagring */ }
const iBord = () => S.bord && !S.gast && innerWidth > 900;
const FNAMN = { program: 'MockupBatcher', fonter: 'Fonts', konto: 'Settings', presets: 'Logo and watermark' };
const fnyckel = {};
/* Pluginen har två lägen: 'skapa' (välj) och 'klara' (bilderna görs). S.pSida är raden som är öppnad. */
Object.assign(S, { progVy: 'skapa', pSida: '', pTyp: 'All', pOpt: false, namnStart: '' });
const framst = () => S.fonster[S.fonster.length - 1];
const titel = (f) => FNAMN[f] || egenMapp(f)?.namn || '';
const vyI = (f) => (f === 'program' ? S.progVy : vyer[f] ? f : 'bord');

function bordVaxla() {
  S.bord = !S.bord; S.pop = null; try { localStorage.setItem('mb-bord', S.bord ? '1' : '0'); } catch { /* går bra ändå */ }
  if (S.bord) { S.fonster = []; S.vy = 'bord'; } else { if (S.presetEdit) gor.presetedit({ id: '' }); S.vy = 'skapa'; S.steg = S.val.size ? 2 : 1; }
  scrollTo(0, 0);
}
/* Till den fulla versionen, på samma sida som ga() just valde. */
function tillHela() { S.bord = false; S.fonster = []; try { localStorage.setItem('mb-bord', '0'); } catch { /* går bra ändå */ } }
/* ga() har satt S.vy. Pluginen gör bilder, inställningarna har egna fönster, resten och rundturen finns i den fulla versionen. */
function bordGa() {
  const v = S.vy; if (v === 'bord') return;
  if (S.tur !== null || !['skapa', 'designer', 'klara', 'konto', 'presets'].includes(v)) return tillHela();
  const f = FNAMN[v] ? v : 'program'; if (f === 'program') { S.progVy = v === 'klara' && S.kor ? 'klara' : 'skapa'; S.vy = S.progVy; S.steg = 2; S.bLage = 'designs'; startad(); }
  S.fonster = [...S.fonster.filter((x) => x !== f), f];
}
/* En ikon på skrivbordet öppnar sitt eget fönster. */
const startad = () => { if (S.startad) return; S.startad = true; try { localStorage.setItem('mb-startad', '1'); } catch { /* går bra ändå */ } };
let oppnad = 0;
function bordOppna(f) {
  oppnad = Date.now(); S.pop = null; if (f === 'program') { startad(); S.steg = 2; S.bLage = 'designs'; }
  if (S.fonster.includes(f)) return fokusera(f);
  S.fonster.push(f); if (S.vy === 'presets' && S.presetEdit) gor.presetedit({ id: '' }); S.vy = vyI(f);
  if (S.vy === 'presets' && S.presetSenast) gor.presetedit({ id: S.presetSenast });
}
function bordStang(f) {
  if (vyI(f) === 'presets' && S.presetEdit) gor.presetedit({ id: '' });
  S.fonster = S.fonster.filter((x) => x !== f); S.vy = S.fonster.length ? vyI(framst()) : 'bord';
  if (S.vy === 'presets' && !S.presetEdit && S.presetSenast) gor.presetedit({ id: S.presetSenast });
}
const bordStor = (f) => { S.geo[f].full = !S.geo[f].full; };
function fokusera(f) {
  if (framst() === f || !S.fonster.includes(f)) return;
  if (S.vy === 'presets' && S.presetEdit) gor.presetedit({ id: '' });
  S.vy = vyI(f); S.fonster = [...S.fonster.filter((x) => x !== f), f];
  if (S.vy === 'presets' && S.presetSenast) gor.presetedit({ id: S.presetSenast });
  placera();
}
function nyGeo(f) {
  const n = S.fonster.length - 1, b = innerWidth, h = innerHeight - 56;
  if (f === 'program') { const w = 420, hh = Math.min(S.pOpt ? 820 : 680, h - 24); return { w, h: hh, x: (b - w) / 2, y: 56 + (h - hh) / 2 }; }
  const egen = f === 'fonter' || egenMapp(f), w = Math.min(egen ? 720 : 1060, b - 200), hh = Math.min(egen ? 540 : 720, h - 56);
  return { w, h: hh, x: Math.min(b - 170 - w, Math.max(24, (b - 170 - w) / 2 - 40 + n * 30)), y: 64 + Math.min(h - hh - 20, 18 + n * 26) };
}
function placera() {
  /* Pluginen ligger mitt på skärmen tills man själv har flyttat den. */
  if (S.geo.program && !S.geo.program.flyttad) S.geo.program = nyGeo('program');
  S.fonster.forEach((v, i) => { const e = document.getElementById('f-' + v), g = S.geo[v]; if (!e) return;
    e.style.zIndex = i + 1; e.classList.toggle('framst', v === framst()); e.classList.toggle('full', Boolean(g.full));
    if (!g.full) Object.assign(e.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' }); });
}

/* ---------- ikonerna: kan dras vart som helst och ligger kvar där ---------- */
const IW = 116, IH = 112;
const ikonmatt = (id) => (id === 'program' ? [188, 196] : [IW, IH]); // programmet är störst, resten är mappar
const ikonlista = () => ['program', 'fonter', 'konto', ...S.bordMappar.map((x) => x.id)];
const krock = (p, andra) => { const [b, h] = ikonmatt(p.id); return andra.some((q) => { const [b2, h2] = ikonmatt(q.id); return Math.abs(p.x + b / 2 - q.x - b2 / 2) < (b + b2) / 2 - 18 && Math.abs(p.y + h / 2 - q.y - h2 / 2) < (h + h2) / 2 - 8; }); };
function rutor() { // lediga lägen räknas uppifrån och ner, från högerkanten
  const ut = [], rader = Math.max(1, Math.floor((innerHeight - 84) / (IH + 6)));
  for (let k = 0; k < Math.floor((innerWidth - 40) / 124); k++) for (let r = 0; r < rader; r++) ut.push({ x: innerWidth - 26 - IW - k * 124, y: 76 + r * (IH + 6) });
  return ut;
}
const narmast = (p, andra) => (krock(p, andra) ? rutor().map((r) => iYtan({ ...r, id: p.id })).filter((r) => !krock(r, andra)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || p : p);
const iYtan = (p) => { const [b, h] = ikonmatt(p.id); return { id: p.id, x: Math.min(innerWidth - b, Math.max(0, p.x)), y: Math.min(innerHeight - h, Math.max(60, p.y)) }; };
const mitten = () => iYtan({ id: 'program', x: (innerWidth - ikonmatt('program')[0]) / 2, y: 56 + (innerHeight - 56) * .42 - ikonmatt('program')[1] / 2 });
let lagen = {};
function raknaLagen() {
  const ny = {}, lagda = [], lista = ikonlista(), lagg = (id, p) => { ny[id] = p; lagda.push(p); };
  lista.filter((id) => platser[id]).forEach((id) => lagg(id, narmast(iYtan({ id, x: platser[id].x * (innerWidth - IW), y: 60 + platser[id].y * (innerHeight - IH - 60) }), lagda)));
  if (!platser.program) lagg('program', narmast(mitten(), lagda));
  const fria = rutor(); lista.filter((id) => !platser[id] && id !== 'program').forEach((id) => lagg(id, fria.find((r) => !krock(r, lagda)) || fria[0]));
  lagen = ny;
}
/* Alla lägen sparas på en gång, så att inget annat hoppar när en ikon flyttas. */
function sparaPlatser(rakna = true) {
  if (rakna) raknaLagen();
  platser = Object.fromEntries(Object.entries(lagen).filter(([id]) => id !== 'program' || platser.program).map(([id, p]) => [id, { x: p.x / (innerWidth - IW), y: (p.y - 60) / (innerHeight - IH - 60) }]));
  lagra({ id: 'platser', slag: 'platser', version: 2, varde: platser });
}

const MAPPBAK = '<svg viewBox="0 0 96 76" class="mbak" aria-hidden="true"><path d="M4 12a8 8 0 0 1 8-8h22c3 0 5 1 7 3l5 6h38a8 8 0 0 1 8 8v43a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z"/></svg>';
/* Inställningar: ett kugghjul i två lager, samma papperskänsla som mapparna. */
const KUGGVAG = (() => { const p = []; for (let i = 0; i < 8; i++) [[-.3, 21.5], [-.19, 28], [.19, 28], [.3, 21.5]].forEach(([v, r]) => { const a = i * Math.PI / 4 + v; p.push(`${(32 + Math.sin(a) * r).toFixed(1)} ${(32 - Math.cos(a) * r).toFixed(1)}`); }); return `M${p.join('L')}Z`; })();
const KUGG = `<span class="kugg"><svg viewBox="0 0 64 68" aria-hidden="true"><path class="kbak" d="${KUGGVAG}" transform="translate(0 4)"/><g class="kfram"><path d="${KUGGVAG}"/><circle cx="32" cy="32" r="10.5"/></g></svg></span>`;
function ikoner() {
  raknaLagen();
  const titt = (bilder) => `<span class="mappen">${MAPPBAK}<span class="mtitt">${bilder.join('')}</span><span class="mfram"></span></span>`;
  const aa = S.fonter.length ? S.fonter.slice(-2).map((f) => `'${f.id}',sans-serif`) : ["'Playfair Display',serif", "'Caveat',cursive"];
  const ik = (v, bild, slapp = 'design') => `<button class="ikon ${v === 'program' ? 'huvudikon' : ''} ${S.fonster.includes(v) ? 'oppen' : ''}" style="left:${lagen[v].x}px;top:${lagen[v].y}px" data-gor="oppna" data-v="${v}" data-slapp="${slapp}" title="${esc(titel(v))}">${bild}<b>${esc(titel(v))}</b></button>`;
  return ik('program', `<span class="progikon">${marke()}</span>${S.startad ? '' : '<em class="borja">Start here</em>'}`)
    + ik('fonter', titt(aa.map((f) => `<i class="aa" style="font-family:${f}">Aa</i>`)), 'fonter') + ik('konto', KUGG)
    + S.bordMappar.map((mp) => ik(mp.id, titt(filerI(mp.id).filter((f) => f.bild).slice(0, 2).map((f) => `<i class="logo"><img src="${f.url}" alt=""></i>`)), mp.id)).join('');
}
/* ---------- pluginen ---------- */
function pkort(mm, des, i) {
  const pa = S.val.has(mm.id), l = last(mm.id);
  return `<div class="pkort ${pa ? 'vald' : ''} ${l ? 'last' : ''}"><button class="bildknapp" data-gor="valj" data-id="${mm.id}" aria-pressed="${pa}" aria-label="${pa ? 'Remove' : 'Pick'} ${esc(mm.namn)}${l ? ', needs full access' : ''}" title="${esc(mm.namn)}"><span class="bild">${scen(mm, des || provDes(i), des ? true : null)}</span><span class="bocken">${ic('bock')}</span>${l ? `<span class="plas">${ic('las')}</span>` : ''}</button>${ikonknapp('zoom', `See ${esc(mm.namn)} large`, 'stor', `data-id="${mm.id}" data-d="${des || ''}"`, 'vit pzoom')}</div>`;
}
/* Samma ordning som i skaparens Photoshop-plugin: bilder, mockups, vattenstämpel, mapp, inställningar, Start batch. */
const PSIDA = { bilder: 'Add images', mockups: 'Add mockups', vm: 'Add watermark', mapp: 'Output folder' };
const DROPPE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c3.500 4 5.500 6.800 5.500 10a5.500 5.500 0 0 1-11 0c0-3.200 2-6 5.500-10z"/></svg>';
function prad(sida, ikon, status, satt0, tom) {
  return `<div class="prad ${satt0 ? 'klar' : ''}"><button data-gor="psida" data-v="${sida}"><span class="pik">${ikon}</span><span class="pnamn"><b>${PSIDA[sida]}</b><small>${status}</small></span></button>${satt0 && tom ? ikonknapp('x', `Clear ${PSIDA[sida].slice(4)}`, 'ptom', `data-v="${sida}"`) : `<span class="pplus">${ic(sida === 'mapp' ? 'pil' : 'plus')}</span>`}</div>`;
}
const pmarken = () => [S.edit.vm && harVm(brand()) && 'Watermark', S.edit.logga && brand().logga && 'Logo'].filter(Boolean);
const psidor = {
  bilder() {
    return `<div class="slapp" data-slapp="design"><b>Drop your designs here</b>${knapp('Choose files', 'valjfil', { k: S.designer.length ? 'ljus' : 'prim', a: 'data-t="design"' })}</div>
      ${S.designer.length ? `<section><h2>Click the ones you want</h2><div class="pdes">${S.designer.map((id) => `<button class="${S.bDesigner.has(id) ? 'pa' : ''}" aria-pressed="${S.bDesigner.has(id)}" data-gor="pdesign" data-id="${id}" aria-label="${esc(d(id).namn)}" title="${esc(d(id).namn)}">${affisch(id)}<span class="bocken">${ic('bock')}</span></button>`).join('')}</div></section>`
    : `<div class="prov"><span>No file? Try one of ours</span><span class="provrad">${D.filter((x) => !x.egen).map((x) => `<button data-gor="prov" data-id="${x.id}" aria-label="Use the sample ${x.namn}" title="${x.namn}"><img src="${x.src}" alt=""></button>`).join('')}</span></div>`}`;
  },
  mockups() {
    const des = visDes(), typer = [...new Set(alla().map((x) => x.typ))], visa = alla().filter((x) => S.pTyp === 'All' || x.typ === S.pTyp).sort((x, y) => last(x.id) - last(y.id));
    return `<section><div class="listrad"><h2>Click the ones you like</h2>${val('', [['All', 'All'], ...typer.map((t) => [t, t])], S.pTyp, 'data-in="pTyp" aria-label="Show"')}</div><div class="pgalleri">${visa.map((mm, i) => pkort(mm, des, i)).join('')}</div></section>`;
  },
  vm() {
    const b = brand();
    return `<div class="pvm">${scen(m([...S.val].find((id) => m(id)) || 'm18'), visDes() || 'd1', true)}</div><section>${vaxel('My watermark', S.edit.vm && harVm(b), 'etog', 'data-k="vm"')}${vaxel('My logo', S.edit.logga && b.logga, 'etog', 'data-k="logga"')}</section>${lank('Change how they look', 'tillbrands')}`;
  },
  mapp: () => `<section><h2>How should we sort your images?</h2><div class="pval" role="group">${MAPPVAL.map(([v, t]) => `<button class="${S.mappar === v ? 'pa' : ''}" aria-pressed="${S.mappar === v}" data-gor="pmapp" data-v="${v}">${ic('mapp')}<span>${t}</span>${S.mappar === v ? ic('bock') : ''}</button>`).join('')}</div><p>You get one ZIP file in your Downloads.</p></section>`,
};
function poptions() {
  const rad = (t, inne) => `<div class="popt"><span>${t}</span>${inne}</div>`;
  return `<section class="poptions"><button class="fall" data-gor="popt" aria-expanded="${S.pOpt}"><b>Options</b><small>${S.fil}${S.fil === 'PNG' ? '' : ` · ${{ 85: 'Standard', 95: 'Max', 80: 'Good' }[S.kval]}`} · ${[...S.platt].join(', ') || 'no shape'}</small>${ic('ned')}</button>
    ${S.pOpt ? `<div class="poptin">${rad('Format', `<div class="seg" role="group" aria-label="Format">${['JPG', 'PNG'].map((t) => `<button class="${S.fil === t ? 'pa' : ''}" aria-pressed="${S.fil === t}" data-gor="pfil" data-v="${t}">${t}</button>`).join('')}</div>`)}
      ${S.fil === 'PNG' ? '' : rad('Quality', val('', [['95', 'Max'], ['85', 'Standard'], ['80', 'Good']], S.kval, 'data-in="kval" aria-label="Quality"'))}
      ${rad('Shape for', `<div class="pplats" role="group" aria-label="Shape for">${PLATT.filter((x) => x.id !== 'Custom' || S.platt.has('Custom')).map((x) => chip(x.id === 'Custom' ? 'Other' : x.id, S.platt.has(x.id), 'platt', `data-id="${x.id}" title="${RATIONAMN[S.ratio[x.id]]} ${S.ratio[x.id]}"`)).join('')}</div>`)}
      ${rad('Start names with', `<input class="fri" value="${esc(S.namnStart)}" placeholder="mockup" data-in="namnStart" data-live aria-label="Start names with">`)}</div>` : ''}</section>`;
}
const pantal = () => [...S.val].filter((id) => m(id)).length;
function plugg() {
  if (S.progVy === 'klara' && S.kor) { const k = S.kor;
    return `<div class="pklar">${marke(!k.klar)}<h2>${k.klar ? `${fl(k.n, 'image')} ready` : `Making ${rull(k.gjort)} of ${k.n}`}</h2><span class="lopare"><i style="transform:scaleX(${k.gjort / k.n})"></i></span>${k.klar ? `<p>You just saved ${tid(k.n * MIN_PER_BILD)}.</p>` : ''}</div>`; }
  if (S.pSida) return psidor[S.pSida]();
  const nd = S.bDesigner.size, nm = pantal(), mk = pmarken(), val0 = [...S.val].filter((id) => m(id));
  return `<div class="plankar">${lank('Save', 'pspara')}${sparadPlugg && !nm ? lank('Use my last setup', 'phamta') : ''}${lank('Clear', 'ptom', 'data-v="allt"')}</div>
    <div class="prader">${prad('bilder', nd ? `<img src="${d([...S.bDesigner].pop()).src}" alt="">` : ic('bild'), nd ? `${fl(nd, 'design')} added` : 'Your designs, PNG or JPG', nd, true)}
      ${prad('mockups', nm ? scen(m(val0[val0.length - 1]), visDes() || 'd1') : ic('rutor'), nm ? `${fl(nm, 'mockup')} added` : 'Where you want to see them', nm, true)}
      ${prad('vm', DROPPE, mk.length ? mk.join(' and ') : 'Optional', mk.length, true)}
      ${prad('mapp', ic('mapp'), MAPPVAL.find(([v]) => v === S.mappar)[1], true, false)}</div>${poptions()}`;
}
function pluggfot() {
  if (S.progVy === 'klara' && S.kor) return S.kor.klar ? `<div class="pfot">${knapp('Download ZIP', 'besked', { k: 'prim stor full', i: 'ner', a: 'data-t="Your images are downloading"' })}${knapp('New batch', 'pmer', { k: 'ljus full' })}</div>` : '';
  if (S.pSida) return `<div class="pfot">${knapp(S.pSida === 'mockups' && pantal() ? `Done, ${fl(pantal(), 'mockup')}` : 'Done', 'psida', { k: 'prim stor full', a: 'data-v=""' })}</div>`;
  const tot = antalFiler(), nd = S.bDesigner.size, nm = pantal(), fler = minaPlatt(), alltihop = paren().length * fler.length, bort = alltihop - paren().filter(([a, b]) => !hoppas(a, b)).reduce((n, [, b]) => n + fler.filter((p) => klarar(m(b), p.id)).length, 0);
  const text = !nd ? 'Add your images first' : !nm ? 'Now add your mockups' : !fler.length ? 'Pick a shape in Options' : `Makes ${fl(tot, 'image')}${bort ? `. ${bort} left out, the shape does not fit` : ''}`;
  return `<div class="pfot"><small>${text}</small>${knapp('Start batch', 'laddaner', { k: 'prim stor full', av: !tot })}${S.bilder ? `<small>You have made <b>${S.bilder}</b> mockups and saved <b>${tid(S.bilder * MIN_PER_BILD)}</b></small>` : ''}</div>`;
}
/* Save kommer ihåg mockups, vattenstämpel, mapp och inställningar till nästa gång. */
let sparadPlugg = null; try { sparadPlugg = JSON.parse(localStorage.getItem('mb-plugg')); } catch { /* finns inget sparat */ }
const pluggor = {
  psida: (e) => { S.pSida = e.v; }, popt: () => { S.pOpt = !S.pOpt; if (S.pOpt) efter.push(() => { const k = $('#fk-program'); k?.scrollTo({ top: k.scrollHeight, behavior: lugn.matches ? 'auto' : 'smooth' }); }); }, pfil: (e) => { S.fil = e.v; }, pmapp: (e) => { S.mappar = e.v; },
  ptom: (e) => { if (['bilder', 'allt'].includes(e.v)) S.bDesigner.clear(); if (['mockups', 'allt'].includes(e.v)) S.val.clear(); if (['vm', 'allt'].includes(e.v)) S.edit.vm = S.edit.logga = false; },
  pdesign: (e) => { if (S.bDesigner.has(e.id)) { S.bDesigner.delete(e.id); if (S.bDesigner.size) S.nu = [...S.bDesigner].pop(); } else { S.bDesigner.add(e.id); S.nu = e.id; } },
  pspara: () => { if (!pantal()) return toast('Add your mockups first'); sparadPlugg = { val: [...S.val], vm: S.edit.vm, logga: S.edit.logga, mappar: S.mappar, fil: S.fil, kval: S.kval, platt: [...S.platt], namnStart: S.namnStart }; try { localStorage.setItem('mb-plugg', JSON.stringify(sparadPlugg)); } catch { /* går bra ändå */ } toast('Saved. Use it again next time'); },
  phamta: () => { const p = sparadPlugg; S.val = new Set(p.val.filter((id) => m(id) && !last(id))); Object.assign(S.edit, { vm: p.vm, logga: p.logga }); S.platt = new Set(p.platt); Object.assign(S, { mappar: p.mappar, fil: p.fil, kval: p.kval, namnStart: p.namnStart }); },
  pmer: () => { S.kor = null; S.val.clear(); S.progVy = S.vy = 'skapa'; },
};
function ritaBord(pa) {
  const rot = document.getElementById('fonster'); document.getElementById('skrivbord').hidden = !pa;
  if (!pa) { rot.innerHTML = ''; Object.keys(fnyckel).forEach((k) => delete fnyckel[k]); document.getElementById('demo').hidden = false; return; }
  satt('ikoner', ikoner());
  [...rot.children].forEach((e) => { if (!S.fonster.includes(e.dataset.f)) { delete fnyckel[e.dataset.f]; e.remove(); } });
  S.fonster.forEach((f) => {
    let e = document.getElementById('f-' + f); const prog = f === 'program', mp = egenMapp(f);
    if (!e) {
      if (!S.geo[f]) S.geo[f] = nyGeo(f);
      e = document.createElement('section'); e.className = `fonstret ${prog ? 'program' : ''}`; e.id = 'f-' + f; e.dataset.f = f; e.setAttribute('role', 'region'); if (mp || f === 'fonter') e.dataset.slapp = f;
      e.innerHTML = `<header class="ftitel" id="ft-${f}"></header><div class="fkropp" id="fk-${f}"></div><footer class="ffot" id="fb-${f}"></footer>`; rot.append(e);
    }
    e.setAttribute('aria-label', titel(f));
    const ny = prog ? S.progVy + S.pSida : f;
    satt('ft-' + f, `${f === 'presets' ? ikonknapp('bak', 'Back to settings', 'vy', 'data-v="konto"') : prog && S.pSida && S.progVy === 'skapa' ? ikonknapp('bak', 'Back', 'psida', 'data-v=""') : '<span></span>'}<b>${prog && !S.pSida ? marke() : ''}${prog && S.pSida ? PSIDA[S.pSida] : esc(titel(f))}</b><span class="rad tat">${prog ? '' : ikonknapp('full', S.geo[f].full ? 'Make smaller' : 'Make bigger', 'fstor', `data-v="${f}"`)}${ikonknapp('x', `Close ${esc(titel(f))}`, 'fstang', `data-v="${f}"`)}</span>`);
    const k = document.getElementById('fk-' + f); if (fnyckel[f] !== ny) { k.innerHTML = ''; k.scrollTop = 0; fnyckel[f] = ny; }
    /* Vyerna läser S.vy, så den pekar på det här fönstrets vy medan det ritas. */
    const vy0 = S.vy; S.vy = vyI(f);
    if (S.vy !== 'presets' || f === framst()) satt('fk-' + f, prog ? plugg() : mp ? mappvy(f) : f === 'fonter' ? fontvy() : vyer[S.vy]());
    satt('fb-' + f, prog ? pluggfot() : '');
    S.vy = vy0;
  });
  placera(); document.getElementById('demo').hidden = S.fonster.length > 0;
  /* Texten viker undan om en ikon har lagts ovanpå den. */
  const ty = 56 + (innerHeight - 56) * .42 + 136, tackt = Object.entries(lagen).some(([id, p]) => { const [b, h] = ikonmatt(id); return p.x < innerWidth / 2 + 240 && p.x + b > innerWidth / 2 - 240 && p.y < ty + 14 && p.y + h > ty - 14; });
  document.getElementById('bordtips').hidden = tackt || S.fonster.length > 0;
}

/* Klick i ett fönster lyfter det. Titelraden drar, hörnet ändrar storlek. */
document.addEventListener('pointerdown', (ev) => {
  const f = ev.target.closest('.fonstret'); if (!f || !iBord()) return; const v = f.dataset.f; fokusera(v);
  const t = ev.target.closest('.ftitel'), g = S.geo[v]; if (!t || ev.target.closest('button') || g.full || ev.button) return;
  ev.preventDefault(); try { t.setPointerCapture(ev.pointerId); } catch { return; } const x0 = ev.clientX - g.x, y0 = ev.clientY - g.y;
  const flytta = (e) => { g.flyttad = true; g.x = Math.min(innerWidth - 120, Math.max(120 - g.w, e.clientX - x0)); g.y = Math.min(innerHeight - 60, Math.max(64, e.clientY - y0)); f.style.left = g.x + 'px'; f.style.top = g.y + 'px'; };
  const slut = () => { t.removeEventListener('pointermove', flytta); t.removeEventListener('pointerup', slut); t.removeEventListener('pointercancel', slut); };
  t.addEventListener('pointermove', flytta); t.addEventListener('pointerup', slut); t.addEventListener('pointercancel', slut);
});
document.addEventListener('pointerup', () => document.querySelectorAll('.fonstret:not(.full)').forEach((e) => { const g = S.geo[e.dataset.f]; if (g && (Math.abs(g.w - e.offsetWidth) > 1 || Math.abs(g.h - e.offsetHeight) > 1)) { g.w = e.offsetWidth; g.h = e.offsetHeight; g.flyttad = true; } }));
document.addEventListener('focusin', (ev) => { const f = ev.target.closest?.('.fonstret'); if (f && iBord()) fokusera(f.dataset.f); });
document.addEventListener('dblclick', (ev) => { const t = ev.target.closest('.ftitel'); if (t && !ev.target.closest('button, .program')) { bordStor(t.parentNode.dataset.f); rita(); } });
let bordForr = null; addEventListener('resize', () => { const nu = `${iBord()}${iSido()}`; if (nu !== bordForr) { bordForr = nu; rita(); } });

/* Dra en ikon. Först efter några pixlar räknas det som drag, annars är det ett klick som öppnar. */
let nyssDragen = false;
document.addEventListener('pointerdown', (ev) => {
  const el = ev.target.closest('.ikon'); if (!el || ev.button || !iBord()) return;
  const id = el.dataset.v, fran = lagen[id], x0 = ev.clientX, y0 = ev.clientY; let drar = false;
  const flytta = (e) => {
    if (e.pointerId !== ev.pointerId) return;
    if (!drar) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return; drar = true; sparaPlatser(); document.body.classList.add('drarikon'); el.classList.add('dras'); }
    const p = iYtan({ id, x: fran.x + e.clientX - x0, y: fran.y + e.clientY - y0 }); lagen[id] = p;
    platser[id] = { x: p.x / (innerWidth - IW), y: (p.y - 60) / (innerHeight - IH - 60) }; el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
  };
  const slut = (e) => {
    if (e.pointerId !== ev.pointerId) return; ['pointermove', 'pointerup', 'pointercancel'].forEach((n, i) => removeEventListener(n, i ? slut : flytta)); if (!drar) return;
    document.body.classList.remove('drarikon'); el.classList.remove('dras'); nyssDragen = true; setTimeout(() => { nyssDragen = false; }, 60);
    lagen[id] = narmast(lagen[id], Object.entries(lagen).filter(([k]) => k !== id).map(([, p]) => p)); sparaPlatser(false); rita();
  };
  addEventListener('pointermove', flytta); addEventListener('pointerup', slut); addEventListener('pointercancel', slut);
});
document.addEventListener('dragstart', (ev) => { if (ev.target.closest?.('.ikon')) ev.preventDefault(); });
/* Släppet efter ett drag öppnar inget, och ett dubbelklick på en ikon träffar inte fönstret som just öppnades. */
const stoppa = (ev) => { if (nyssDragen || (ev.detail > 1 && Date.now() - oppnad < 500)) { ev.stopPropagation(); ev.preventDefault(); } };
addEventListener('click', stoppa, true); addEventListener('dblclick', stoppa, true);
let storTid; addEventListener('resize', () => { if (!iBord()) return; clearTimeout(storTid); storTid = setTimeout(rita, 120); });

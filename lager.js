/* Kundens egna mappar, filer och fonter på skrivbordet. Allt sparas i webbläsaren (IndexedDB) och lämnar aldrig datorn. */
Object.assign(S, { bordMappar: [], filer: [], fonter: [], fontprov: '' });
let platser = {}; // ikonens läge som andel av ytan, så att det håller i ett annat stort fönster
const egenMapp = (id) => S.bordMappar.find((x) => x.id === id);
const filerI = (id) => S.filer.filter((x) => x.mapp === id);
const nyttId = (slag) => `${slag}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const utanAndelse = (n) => n.replace(/\.[^.]+$/, '');
const andelse = (n) => (/\.([^.]{1,5})$/.exec(n)?.[1] || 'file').toUpperCase();
const arFont = (f) => /\.(ttf|otf|woff2?)$/i.test(f.name);

/* ---------- lagret ---------- */
const lagret = new Promise((ok, nej) => { try { const r = indexedDB.open('mockupbatcher', 1); r.onupgradeneeded = () => r.result.createObjectStore('bord', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => nej(r.error); } catch (e) { nej(e); } });
lagret.catch(() => {});
async function iLager(gorDet) {
  const db = await lagret;
  return new Promise((ok, nej) => { const t = db.transaction('bord', 'readwrite'); gorDet(t.objectStore('bord')); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => nej(t.error); });
}
const lagra = (...poster) => iLager((s) => poster.forEach((p) => s.put(p))).catch(() => { toast('We could not save that in your browser. It is gone when you close the page'); rita(); });
const glom = (...id) => iLager((s) => id.forEach((x) => s.delete(x))).catch(() => { toast('We could not delete that. Try again'); rita(); });
const visaFont = async (f) => { const ff = new FontFace(f.id, await f.blob.arrayBuffer()); await ff.load(); document.fonts.add(ff); };
async function hamtaLager() {
  let allt; try { const db = await lagret; allt = await new Promise((ok, nej) => { const r = db.transaction('bord').objectStore('bord').getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => nej(r.error); }); } catch { document.body.classList.add('lagrat'); return; }
  const av = (slag) => allt.filter((x) => x.slag === slag).sort((a, b) => a.skapad - b.skapad);
  const sparat = allt.find((x) => x.id === 'platser'), gamla = { ...(sparat?.varde || {}) }; if (sparat && !sparat.version) delete gamla.program; // programmet låg förut bland mapparna
  platser = { ...gamla, ...platser };
  S.bordMappar = [...av('mapp'), ...S.bordMappar]; S.filer = [...av('fil').map((f) => ({ ...f, url: URL.createObjectURL(f.blob) })), ...S.filer];
  const fonter = []; for (const f of av('font')) { try { await visaFont(f); fonter.push(f); } catch { /* trasig font visas inte */ } } S.fonter = [...fonter, ...S.fonter];
  rita(); requestAnimationFrame(() => document.body.classList.add('lagrat')); setTimeout(() => document.body.classList.add('lagrat'), 100);
}

/* ---------- ta emot filer ---------- */
async function nyaFonter(filer) {
  const nya = [];
  for (const fil of filer) {
    let namn = utanAndelse(fil.name).slice(0, 60), n = 2; const bas = namn; while (S.fonter.some((x) => x.namn === namn) || FONTER.some(([x]) => x === namn)) namn = `${bas} ${n++}`;
    const f = { id: nyttId('font'), slag: 'font', namn, blob: fil, skapad: Date.now() + nya.length };
    try { await visaFont(f); } catch { continue; } S.fonter.push(f); nya.push(f);
  }
  if (nya.length) lagra(...nya);
  toast(nya.length < filer.length ? 'We could not read that font. Try a TTF, OTF or WOFF file' : nya.length === 1 ? `“${nya[0].namn}” is ready to use` : `${nya.length} fonts are ready to use`);
  return nya;
}
async function nyaFiler(mapp, filer) {
  const fonter = filer.filter(arFont), ovr = filer.filter((f) => !arFont(f)), nya = [];
  for (const fil of ovr) {
    const blob = /\.svg$/i.test(fil.name) && fil.type !== 'image/svg+xml' ? new Blob([fil], { type: 'image/svg+xml' }) : fil;
    let bild = false, bred = false; if (blob.type.startsWith('image/')) { try { const r = await las(blob); URL.revokeObjectURL(r.u); bild = true; bred = r.bred; } catch { /* visas som vanlig fil */ } }
    nya.push({ id: nyttId('fil'), slag: 'fil', mapp, namn: fil.name, bild, bred, blob, skapad: Date.now() + nya.length });
  }
  if (egenMapp(mapp) && nya.length) { S.filer.push(...nya.map((f) => ({ ...f, url: URL.createObjectURL(f.blob) }))); lagra(...nya); toast(`${fl(nya.length, 'file')} added to “${egenMapp(mapp).namn}”`); }
  if (fonter.length) { const f = await nyaFonter(fonter); if (f.length) { bordOppna('fonter'); toast('Fonts live in your Fonts folder. We put it there'); } }
}

/* ---------- fönstren ---------- */
function mappvy(id) {
  const filer = filerI(id), a = `data-id="${id}"`;
  return `<div class="mapprad">${filer.length ? knapp('Add files', 'valjfil', { k: 'prim', i: 'plus', a: `data-t="${id}"` }) : '<span></span>'}<span class="rad tat">${lank('Rename', 'dlg', `data-t="bordmapp" ${a}`)}${lank('Delete folder', 'bordmappbort', a)}</span></div>
    ${filer.length ? `<div class="filer">${filer.map((f) => `<button class="filen" data-gor="bordfil" data-id="${f.id}"><span class="filbild">${f.bild ? `<img src="${f.url}" alt="" draggable="false">` : `<i>${esc(andelse(f.namn))}</i>`}</span><b title="${esc(f.namn)}">${esc(utanAndelse(f.namn))}</b></button>`).join('')}</div>` : `<div class="slapp" data-slapp="${id}"><b>Drop logos and pictures here</b>${knapp('Choose files', 'valjfil', { k: 'prim', a: `data-t="${id}"` })}</div>`}`;
}
function fontvy() {
  if (!S.fonter.length) return `<div class="slapp" data-slapp="fonter"><b>Drop your fonts here</b><span>TTF, OTF, WOFF or WOFF2</span>${knapp('Choose fonts', 'valjfil', { k: 'prim', a: 'data-t="fonter"' })}</div>`;
  const b = brand(), prov = S.fontprov.trim() || 'Rainy Day 123';
  return `<div class="mapprad">${knapp('Add fonts', 'valjfil', { k: 'prim', i: 'plus', a: 'data-t="fonter"' })}<input class="fontprov" value="${esc(S.fontprov)}" data-in="fontprov" data-live placeholder="Type to try your fonts" aria-label="Type to try your fonts" maxlength="60"></div>
    <div class="fontlista">${S.fonter.map((f) => { const pa = b.font === f.namn && b.vmTyp === 'text'; return `<div class="fontrad"><p style="font-family:'${f.id}',sans-serif">${esc(prov)}</p><div><b title="${esc(f.namn)}">${esc(f.namn)}</b><span class="rad tat">${pa ? `<span class="fontpa">${ic('bock')}In your watermark</span>` : knapp('Use in my watermark', 'bordfont', { k: 'ljus liten', a: `data-id="${f.id}"` })}${ikonknapp('korg', `Delete ${f.namn}`, 'bordfontbort', `data-id="${f.id}"`)}</span></div></div>`; }).join('')}</div>`;
}
function borddialog({ t, id }) {
  if (t === 'bordmapp') { const mp = egenMapp(id); return dialogen(mp ? 'Rename folder' : 'New folder', mp ? '' : 'For logos, pictures and anything else you use often.', `<form data-form="bordmapp" data-id="${mp ? id : ''}">${nyfalt('Name', 'Logos', mp?.namn || '')}</form>`, knapp(mp ? 'Save' : 'Make folder', 'bordmapp', { k: 'prim', a: `data-id="${mp ? id : ''}"` })); }
  if (t === 'bordmappbort') { const mp = egenMapp(id); return mp ? dialogen(`Delete “${esc(mp.namn)}”?`, `${fl(filerI(id).length, 'file')} in it will be deleted from this desktop too. The originals on your computer stay where they are.`, '', `${lank('Keep it', 'stangallt')}${knapp('Delete folder', 'bordmappbort', { k: 'prim', a: `data-id="${id}" data-ja="1"` })}`) : ''; }
  if (t === 'bordfil') { const f = S.filer.find((x) => x.id === id); if (!f) return ''; const a = `data-id="${id}"`, andra = S.bordMappar.filter((x) => x.id !== f.mapp);
    return dialogen(esc(utanAndelse(f.namn)), andelse(f.namn), `<div class="filstor">${f.bild ? `<img src="${f.url}" alt="${esc(f.namn)}">` : `<i>${esc(andelse(f.namn))}</i>`}</div>
      ${f.bild ? `<div class="falt"><label>Use it as</label><div class="rad tat">${knapp('My logo', 'bordanvand', { k: 'ljus', a: `${a} data-k="logga"` })}${knapp('My watermark', 'bordanvand', { k: 'ljus', a: `${a} data-k="vm"` })}${knapp('A design', 'bordanvand', { k: 'ljus', a: `${a} data-k="design"` })}</div></div>` : ''}
      ${andra.length ? `<div class="falt"><label>Move to</label><div class="rad tat">${andra.map((x) => chip(esc(x.namn), false, 'bordflytta', `${a} data-mapp="${x.id}"`)).join('')}</div></div>` : ''}`,
    `${lank('Delete', 'bordfilbort', a, 'korg')}<a class="lank" href="${f.url}" download="${esc(f.namn)}">${ic('ner')}Save a copy</a>${knapp('Done', 'stangallt', { k: 'prim' })}`); }
  return '';
}

/* ---------- allt man kan göra med dem ---------- */
const bordgor = {
  bordmapp: (e) => { const namn = nynamn().slice(0, 40); if (!namn) return toast('Give the folder a name first'); let mp = egenMapp(e.id);
    if (mp) { mp.namn = namn; S.dlg = null; } else { mp = { id: nyttId('mapp'), slag: 'mapp', namn, skapad: Date.now() }; sparaPlatser(); S.bordMappar.push(mp); sparaPlatser(); S.dlg = null; bordOppna(mp.id); } lagra({ ...mp }); },
  bordmappbort: (e) => { const filer = filerI(e.id); if (filer.length && !e.ja) { S.dlg = { t: 'bordmappbort', id: e.id }; return; } const mp = egenMapp(e.id); if (!mp) return;
    bordStang(e.id); S.bordMappar = S.bordMappar.filter((x) => x !== mp); S.filer = S.filer.filter((x) => x.mapp !== e.id); delete platser[e.id]; delete S.geo[e.id]; S.dlg = null; glom(e.id, ...filer.map((x) => x.id)); sparaPlatser(); toast(`“${mp.namn}” is deleted`); },
  bordfil: (e) => { S.dlg = { t: 'bordfil', id: e.id }; },
  bordfilbort: (e) => { const f = S.filer.find((x) => x.id === e.id); S.filer = S.filer.filter((x) => x !== f); S.dlg = null; glom(e.id); toast(`“${utanAndelse(f.namn)}” is deleted`); },
  bordflytta: (e) => { const f = S.filer.find((x) => x.id === e.id); f.mapp = e.mapp; const { url, ...post } = f; lagra(post); S.dlg = null; toast(`Moved to “${egenMapp(e.mapp).namn}”`); },
  bordanvand: (e) => { const f = S.filer.find((x) => x.id === e.id), b = brand(); S.dlg = null;
    if (e.k === 'design') { const id = 'u' + Date.now(); D.push({ id, namn: utanAndelse(f.namn).replace(/[-_]+/g, ' ').slice(0, 40), src: f.url, egen: true, bred: f.bred, passa: true }); S.designer.push(id); S.bDesigner.add(id); S.nu = id; startaKlocka(); return toast('It is in your designs now'); }
    if (e.k === 'logga') { b.loggaSrc = f.url; b.logga = true; S.edit.logga = true; return toast('This is your logo now. It is on your images'); }
    Object.assign(b, { vmSrc: f.url, vmBild: true, vmTyp: 'bild', vm: true }); S.edit.vm = true; toast('This is your watermark now. It is on your images'); },
  bordfont: (e) => { const f = S.fonter.find((x) => x.id === e.id), b = brand(); Object.assign(b, { font: f.namn, vm: true, vmTyp: 'text', vmText: b.vmText || b.namn }); S.edit.vm = true; toast(`Your watermark is written in “${f.namn}” now`); },
  bordfontbort: (e) => { const f = S.fonter.find((x) => x.id === e.id); S.fonter = S.fonter.filter((x) => x !== f); S.brands.forEach((b) => { if (b.font === f.namn) b.font = 'Plus Jakarta Sans'; }); glom(e.id); toast(`“${f.namn}” is deleted`); },
};

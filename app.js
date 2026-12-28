// Kleiderschrank: Oberfläche und Zustand.
import { avatarStarten, kleidBauen, entsorgen } from './avatar.js?v=4';
import { aufbereiten, alsBild, lage as passform, paare, schoenerName } from './foto.js?v=4';
import { speicherOeffnen, hole, alle, schluessel, lege, loesche } from './speicher.js?v=4';
import * as drive from './drive.js?v=4';

const $ = (s, e = document) => e.querySelector(s), app = $('#app'), ui = $('#ui'), blatt = $('#blatt');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const svg = (d, g = 24) => `<svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  dreh: svg('<path d="M20 11a8 8 0 0 0-14-4L3 10M4 13a8 8 0 0 0 14 4l3-3M3 5v5h5M21 19v-5h-5"/>'), zurueck: svg('<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-1" transform="translate(0 -2)"/>'),
  wolke: svg('<path d="M7 18.500a4.500 4.500 0 0 1-.600-8.960 6 6 0 0 1 11.500 1.460h.350a3.750 3.750 0 0 1 0 7.500z"/>'), minus: svg('<path d="M5 12h14"/>'),
  mehr: svg('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>'), l: svg('<path d="m15 5-7 7 7 7"/>'), r: svg('<path d="m9 5 7 7-7 7"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), zu: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  anziehen: svg('<path d="M8 4 3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 2-2.200 3-4 3S9 6 8 4z"/>'), outfits: svg('<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/>'), schrank: svg('<rect x="4" y="3" width="16" height="17" rx="2"/><path d="M12 3v17M9.500 11v2M14.500 11v2M7 20v2M17 20v2"/>'),
};
const TABS = [['anziehen', 'Anziehen'], ['outfits', 'Outfits'], ['schrank', 'Schrank']];
const KATS = [['T-Shirts', 'oben'], ['Pullover', 'oben'], ['Hosen', 'unten'], ['Schuhe', 'schuhe'], ['Caps', 'kopf']], PLATZ = Object.fromEntries(KATS), ZONEN = ['kopf', 'oben', 'unten', 'schuhe'];
const EINZAHL = { 'T-Shirts': 'T-Shirt', Pullover: 'Pullover', Hosen: 'Hose', Schuhe: 'Schuhe', Caps: 'Cap' }, ANLAESSE = ['Alltag', 'Arbeit', 'Elegant', 'Ausgang', 'Sport'];
const LEER = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const LICHT = { licht: [1.5, 1.9, 2.4, 1], hautton: '#cdc4b8', schatten: .9 };

// ── Daten ──
// Teile, Outfits und eigene Anlässe. Jeder Eintrag trägt den Zeitpunkt der letzten Änderung (t). Beim Abgleich
// zwischen Handy und Laptop gewinnt je Eintrag die neuere Fassung. Gelöschtes bleibt als «weg» stehen.
const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k)) ?? sonst; } catch { return sonst; } };
const schreibe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Speicher gesperrt */ } };
const texte = (l) => Array.isArray(l) ? [...new Set(l.filter((x) => typeof x === 'string' && x).map((x) => x.slice(0, 40)))] : [];
function pruefen(d) {
  const aus = { app: 'kleiderschrank', v: 1, teile: {}, outfits: {}, anlaesse: texte(d?.anlaesse) }, zahl = (x) => Number.isFinite(x) ? x : 0, str = (x) => typeof x === 'string' ? x : '';
  for (const [id, x] of Object.entries(d?.teile || {})) if (x && typeof x === 'object') aus.teile[id] = x.weg ? { weg: true, t: zahl(x.t) } : { name: str(x.name).slice(0, 60) || 'Ohne Name', kat: PLATZ[x.kat] ? x.kat : 'T-Shirts', vorne: str(x.vorne), hinten: str(x.hinten) || null, tags: texte(x.tags), sitz: [0, 1, 2].map((i) => Math.max(-9, Math.min(9, zahl(x.sitz?.[i])))), neu: zahl(x.neu), t: zahl(x.t) };
  for (const [id, x] of Object.entries(d?.outfits || {})) if (x && typeof x === 'object') aus.outfits[id] = x.weg ? { weg: true, t: zahl(x.t) } : { name: str(x.name).slice(0, 60) || 'Ohne Name', tags: texte(x.tags), an: Object.fromEntries(ZONEN.filter((z) => typeof x.an?.[z] === 'string').map((z) => [z, x.an[z]])), neu: zahl(x.neu), t: zahl(x.t) };
  return aus;
}
function vereinen(a, b) {
  const aus = { ...a, teile: { ...a.teile }, outfits: { ...a.outfits }, anlaesse: texte([...a.anlaesse, ...b.anlaesse]) };
  for (const k of ['teile', 'outfits']) for (const [id, x] of Object.entries(b[k])) if (!aus[k][id] || x.t > aus[k][id].t) aus[k][id] = x;
  return aus;
}
const gleichDaten = (a, b) => { const f = (d) => JSON.stringify([...['teile', 'outfits'].map((k) => Object.entries(d[k]).sort((x, y) => x[0] < y[0] ? -1 : 1).map(([i, x]) => [i, x.t, !!x.weg])), [...d.anlaesse].sort()]); return f(a) === f(b); };
let daten = pruefen(lies('ks_daten', {})), offen = lies('ks_offen', false), fotos = new Map();
let an = lies('ks_an', {}) || {}, verlauf = [];
let syncUhr, syncLauf = null, letzterSync = 0, fortschritt = '';
function merke(k, id, x) { daten[k][id] = { ...x, t: Math.max(Date.now(), (daten[k][id]?.t || 0) + 1) }; gesichert(); }
function gesichert() { offen = true; schreibe('ks_daten', daten); schreibe('ks_offen', true); clearTimeout(syncUhr); syncUhr = setTimeout(() => { if (drive.verbunden()) abgleichen().then(() => zeichnen(), stoerung); }, 1500); }

const eintraege = (k) => Object.entries(daten[k]).filter(([, x]) => !x.weg).map(([id, x]) => ({ ...x, id })).sort((a, b) => a.neu - b.neu);
const teile = () => eintraege('teile').filter((t) => fotos.has(t.vorne)), outfits = () => eintraege('outfits').reverse();
const T = (id) => { const x = id && daten.teile[id]; return x && !x.weg && fotos.has(x.vorne) ? { ...x, id } : null; };
const bildVon = (t) => fotos.get(t.vorne)?.klein || LEER;
const sauber = (x) => Object.fromEntries(ZONEN.filter((z) => T(x[z])).map((z) => [z, x[z]]));
const gleich = (x, y) => { const a = sauber(x), b = sauber(y); return Object.keys(a).length > 0 && ZONEN.every((z) => a[z] === b[z]); }, jetzt = () => outfits().find((o) => gleich(o.an, an));
const anlaesse = () => texte([...ANLAESSE, ...daten.anlaesse, ...eintraege('teile').flatMap((t) => t.tags), ...eintraege('outfits').flatMap((o) => o.tags)]);
// Fotos, die noch zu keinem Teil gehören, als Vorschläge aus Vorder- und Rückseite
const freieFotos = () => { const weg = new Set(eintraege('teile').flatMap((t) => [t.vorne, t.hinten])); return [...fotos.values()].filter((f) => f.form && !weg.has(f.id)); };
let vorschlagStand = '', vorschlagListe = [];
function vorschlaege() { const f = freieFotos(), s = f.map((x) => x.id + x.stand).sort().join(); if (s !== vorschlagStand) { vorschlagStand = s; vorschlagListe = paare(f); } return vorschlagListe; }
function entwurf([v, h]) { const kat = v.form.kat; let n = 1; const namen = new Set(eintraege('teile').map((t) => t.name)), basis = schoenerName(v.name); let name = basis || EINZAHL[kat] + ' 1'; while (namen.has(name)) name = (basis || EINZAHL[kat]) + ' ' + ++n; return { name, kat, vorne: v.id, hinten: h?.id || null, tags: [], sitz: [0, 0, 0] }; }

// ── Kleider in 3D: werden bei Bedarf gebaut, die zuletzt gebrauchten bleiben im Speicher ──
let A = null; const gebaut = new Map(), HALTEN = 10;
const signatur = (t) => [t.kat, t.vorne, fotos.get(t.vorne)?.stand, t.hinten, fotos.get(t.hinten)?.stand, ...t.sitz].join('|');
function dreiFuer(t) {
  const s = signatur(t); let p = gebaut.get(s); if (p) { gebaut.delete(s); gebaut.set(s, p); return p; }
  p = (async () => {
    const f = fotos.get(t.vorne).form, platz = PLATZ[t.kat];
    if (platz === 'schuhe') return A.schuhe(f.ober, f.sohle, f.sohle);
    if (platz === 'kopf') return A.muetze(f.ober);
    const [v, h] = await Promise.all([t.vorne, t.hinten].map(async (id) => { const x = id && fotos.has(id) && await hole('pixel', id); return x ? alsBild(x) : null; }));
    if (!v) throw new Error('Das Foto fehlt auf diesem Gerät. Bitte mit Google verbinden.');
    return kleidBauen({ vorne: v, hinten: h || v, ...passform(f, platz === 'unten', t.sitz) });
  })();
  gebaut.set(s, p); p.catch(() => gebaut.delete(s));
  const fest = new Set(ZONEN.map((z) => T(an[z])).filter(Boolean).map(signatur));
  for (const [k, q] of gebaut) { if (gebaut.size <= HALTEN) break; if (k === s || fest.has(k) || inArbeit.has(k)) continue; gebaut.delete(k); q.then((g) => { if (!A.traegt(g)) entsorgen(g); }, () => {}); }
  return p;
}
const inArbeit = new Set();
async function dreiAlle(l) { l = l.filter(Boolean); const s = l.map(signatur); s.forEach((x) => inArbeit.add(x)); try { const aus = {}; for (const t of l) aus[PLATZ[t.kat]] = await dreiFuer(t); return aus; } finally { s.forEach((x) => inArbeit.delete(x)); } }
let kleidNr = 0;
async function ankleiden(wippen) { const nr = ++kleidNr; try { const d = await dreiAlle(ZONEN.map((z) => T(an[z]))); if (nr === kleidNr) A.anziehen(d, wippen); } catch (e) { if (nr === kleidNr) melde(e.message); } }
function tragen(neu) { verlauf.push(an); if (verlauf.length > 50) verlauf.shift(); an = sauber(neu); schreibe('ks_an', an); ankleiden(true); }

// Vorschaubilder am Avatar: einmal rechnen, dann auf dem Gerät behalten
const bilder = new Map(), schlange = new Map(); let rechnet = false;
const bildName = (l) => l.filter(Boolean).map(signatur).join('#');
function vorschau(l) { const k = bildName(l); if (!k) return LEER; const b = bilder.get(k); if (b) return b; if (!schlange.has(k)) { schlange.set(k, l.filter(Boolean)); rechnen(); } return LEER; }
async function rechnen() {
  if (rechnet || !A) return; rechnet = true;
  try {
    while (schlange.size) {
      const [k, l] = schlange.entries().next().value;
      try { let b = await hole('bilder', k); if (!b) { await new Promise((r) => setTimeout(r, 30)); const d = await dreiAlle(l); b = A.bild(d, 260, 480, { cx: .5, cy: .5, h: .97 }); await lege('bilder', k, b); } bilder.set(k, b); }
      catch (e) { console.warn('Vorschau:', e); bilder.set(k, bildVon(l[0])); }
      schlange.delete(k); for (const i of app.querySelectorAll('img[data-bild]')) if (i.dataset.bild === k) i.src = bilder.get(k);
    }
  } finally { rechnet = false; }
}
const vorschauImg = (l, kl = '') => { const s = vorschau(l); return `<img class="${kl}" data-bild="${esc(bildName(l))}" src="${s}" alt="">`; };
const outfitTeile = (o) => ZONEN.map((z) => T(o.an[z]));

// ── Abgleich mit Google Drive ──
const stoerung = (e) => { fortschritt = ''; zeichnen(); melde(e.message); };
// Erst Drive lesen, je Eintrag die neuere Fassung nehmen, dann zurückschreiben. Läuft nie doppelt.
function abgleichen() {
  return syncLauf ||= (async () => {
    try {
      const { ids, inhalt } = await drive.datenLesen(), fern = inhalt.map(pruefen).reduce(vereinen, pruefen({}));
      const vorher = daten; daten = vereinen(daten, fern); schreibe('ks_daten', daten);
      if (!gleichDaten(daten, fern) || ids.length === 0 && offen) { const stand = daten, kopie = JSON.stringify(daten); await drive.datenSchreiben(ids, daten); if (stand === daten && kopie === JSON.stringify(daten)) { offen = false; schreibe('ks_offen', false); } else syncUhr = setTimeout(() => abgleichen().then(() => zeichnen(), stoerung), 500); }
      else { offen = false; schreibe('ks_offen', false); }
      return !gleichDaten(vorher, daten);
    } finally { syncLauf = null; }
  })();
}
async function fotosHolen() {
  const liste = await drive.fotoListe(); if (!liste) throw new Error('In deinem Drive fehlt der Ordner «Kleiderschrank».');
  if (!liste.length && fotos.size) throw new Error('Der Ordner «Kleiderschrank» in deinem Drive ist leer.');
  const da = new Set(liste.map((f) => f.id)); for (const id of [...fotos.keys()]) if (!da.has(id)) { fotos.delete(id); await loesche('fotos', id); await loesche('pixel', id); }
  const neu = []; for (const f of liste) { const alt = fotos.get(f.id); if (!alt || alt.stand !== f.stand) neu.push(f); else if (alt.name !== f.name) { alt.name = f.name; await lege('fotos', f.id, alt); } }
  let n = 0, fehler = 0; const rest = [...neu];
  const eins = async () => { for (let f; (f = rest.shift());) { fortschritt = `Foto ${Math.min(++n, neu.length)} von ${neu.length} wird geladen …`; standZeigen(); const blob = await drive.fotoLaden(f.id); try { const { png, klein, form } = await aufbereiten(blob); const x = { ...f, klein, form }; await lege('pixel', f.id, png); await lege('fotos', f.id, x); fotos.set(f.id, x); } catch (e) { fehler++; console.warn(f.name, e); } } };
  try { await Promise.all([eins(), eins()]); } finally { fortschritt = ''; }
  return { neu: neu.length - fehler, fehler };
}
let ganzer = null;
function allesHolen(laut) {
  return ganzer ||= (async () => {
    try {
      fortschritt = 'Wird abgeglichen …'; standZeigen(); await abgleichen(); const r = await fotosHolen(); letzterSync = Date.now();
      an = sauber(an); zeichnen(); ankleiden(); aufraeumen();
      if (r.fehler) melde(r.fehler === 1 ? '1 Foto konnte nicht gelesen werden' : r.fehler + ' Fotos konnten nicht gelesen werden');
      else if (laut) melde(vorschlaege().length ? (vorschlaege().length === 1 ? '1 neues Teil gefunden' : vorschlaege().length + ' neue Teile gefunden') : 'Alles aktuell');
    } catch (e) { stoerung(e); } finally { ganzer = null; fortschritt = ''; standZeigen(); }
  })();
}
// Vorschaubilder löschen, die zu keinem Outfit mehr gehören
async function aufraeumen() { try { const da = new Set([...outfits().map((o) => bildName(outfitTeile(o))), ...teile().map((t) => bildName([t]))]); for (const k of await schluessel('bilder')) if (!da.has(k)) await loesche('bilder', k); } catch { /* nächstes Mal */ } }

// ── Bausteine ──
let tab = 'anziehen', kat = 'Outfits', filter = { outfits: 'Alle', schrank: 'Alle' }, breit = false, form = null, bereit = false;
const ok = (x, b) => filter[b] === 'Alle' || x.tags.includes(filter[b]), tg = (x) => esc(x.tags.join(', ') || 'Ohne Anlass'), B = (a, v, inn, kl = '', w = '') => `<button type="button" class="${kl}" data-a="${a}" data-v="${esc(v)}" ${w}>${inn}</button>`, P = (x) => `aria-pressed="${!!x}"`;
let uhr; const melde = (t) => { const h = $('#hinweis'); h.textContent = t; h.classList.add('an'); clearTimeout(uhr); uhr = setTimeout(() => h.classList.remove('an'), Math.max(1500, t.length * 65)); };
const stand = () => fortschritt ? ['laeuft', fortschritt] : !drive.verbunden() ? ['aus', offen ? 'Nicht verbunden, Änderungen nur auf diesem Gerät. Mit Google verbinden' : 'Nicht verbunden. Mit Google verbinden'] : offen ? ['laeuft', 'Wird gespeichert'] : ['an', 'Alles gespeichert. Neu abgleichen'];
const wolke = () => { const [k, t] = stand(); return B('wolke', '', I.wolke + '<i></i>', 'rund wolke ' + k, `aria-label="${esc(t)}" title="${esc(t)}"`); };
function standZeigen() { const [k, t] = stand(); for (const w of ui.querySelectorAll('.wolke')) { w.className = 'rund wolke ' + k; w.ariaLabel = w.title = t; } const f = $('#fortschritt'); f.textContent = fortschritt; f.classList.toggle('an', !!fortschritt); }
const leiste = () => `<nav class="leiste glas" aria-label="Bereiche">${TABS.map(([v, n]) => B('tab', v, `${I[v]}<span>${n}</span>`, '', `aria-label="${n}" ` + P(tab === v))).join('')}</nav>`;
const filterReihe = (b) => `<div class="filter reihe">${['Alle', ...anlaesse()].map((x) => B('filter', b + ':' + x, esc(x), 'chip glas', P(filter[b] === x))).join('')}</div>`;
const lookName = () => jetzt()?.name || (Object.keys(sauber(an)).length ? 'Neue Kombination' : 'Kleiderschrank'), undo = () => B('undo', '', I.zurueck, 'rund', 'aria-label="Letzte Änderung zurücknehmen"'), dreh = () => B('dreh', '', I.dreh, 'rund', 'aria-label="Vorder- oder Rückseite zeigen"');
// Horizontaler Reiter mit Liste
const balken = () => `<div class="balken reihe glas">${['Outfits', ...KATS.map(([k]) => k)].map((k) => B('kat', k, k, '', P(kat === k))).join('')}</div>`;
function auswahl() {
  const o = kat === 'Outfits', l = o ? outfits() : teile().filter((t) => t.kat === kat), sl = PLATZ[kat], at = l.findIndex((x) => o ? gleich(x.an, an) : an[sl] === x.id), v = vorschlaege().length;
  const html = l.map((x, i) => B(o ? 'outfit' : 'tragen', x.id, `<span>${esc(x.name)}</span>${o ? vorschauImg(outfitTeile(x)) : `<img src="${bildVon(x)}" alt="">`}`, '', P(i === at))).join('') + (!o && l.length ? B('leer', sl, '<span>Nichts</span>', '', P(!an[sl])) : '');
  const leer = v && !teile().length ? `<p>${v === 1 ? 'Ein neues Teil wartet' : v + ' neue Teile warten'} im Schrank.</p>${B('tab', 'schrank', '<span>Jetzt einordnen</span>')}` : o ? '<p>Noch keine Outfits. Zieh etwas an und tippe auf «Speichern».</p>' : `<p>Noch nichts in «${kat}».</p>`;
  return { akt: l[at], o, html: `<div class="liste glas scroll">${l.length ? `${html}<p>${at < 0 ? '–' : at + 1} / ${l.length}</p>` : leer}</div>` };
}
const outfitGitter = () => { const l = outfits().filter((o) => ok(o, 'outfits')); return l.length ? `<div class="gitter">${l.map((o) => `<div class="karte glas${gleich(o.an, an) ? ' an' : ''}">${B('outfit', o.id, `${vorschauImg(outfitTeile(o), 'bild')}<b>${esc(o.name)}</b><span>${tg(o)}</span>`, 'wahl', P(gleich(o.an, an)))}${B('aendern', o.id, I.mehr, 'mehr', `aria-label="${esc(o.name)} bearbeiten"`)}</div>`).join('')}</div>` : `<p class="satz">${filter.outfits === 'Alle' ? 'Noch keine Outfits. Zieh im Tab «Anziehen» etwas an und speichere es.' : 'Kein Outfit für diesen Anlass.'}</p>`; };
const neuListe = () => { const v = vorschlaege(); return !v.length || filter.schrank !== 'Alle' ? '' : `<h3>${v.length === 1 ? '1 neues Teil' : v.length + ' neue Teile'}</h3><div class="gruppe glas">${v.map(([a, b]) => B('neu', a.id, `<img src="${a.klein}" alt=""><b>${esc(schoenerName(a.name) || EINZAHL[a.form.kat])}</b><span>${b ? 'Vorne und hinten' : 'Nur ein Foto'}</span>`, 'teil')).join('')}${v.length > 1 ? B('alleNeu', '', 'Alle übernehmen', 'haupt breitknopf') : ''}</div>`; };
const schrankListe = () => { const l = teile(), g = KATS.map(([k]) => { const q = l.filter((t) => t.kat === k && ok(t, 'schrank')); return q.length ? `<h3>${k}</h3><div class="gruppe glas">${q.map((t) => B('teil', t.id, `<img src="${bildVon(t)}" alt=""><b>${esc(t.name)}</b><span>${tg(t)}</span>`, 'teil', P(an[PLATZ[t.kat]] === t.id))).join('')}</div>` : ''; }).join(''); return neuListe() + (g || (vorschlaege().length && filter.schrank === 'Alle' ? '' : `<p class="satz">${filter.schrank === 'Alle' ? 'Lege Fotos in Google Drive in den Ordner «Kleiderschrank» und tippe dann oben auf die Wolke.' : 'Nichts für diesen Anlass.'}</p>`)); };

function seite() {
  if (!fotos.size && !drive.verbunden()) return `<div class="willkommen"><section class="glas"><h1>Kleiderschrank</h1><p>Verbinde dich mit Google, damit deine Fotos aus dem Drive-Ordner «Kleiderschrank» erscheinen. Die App liest sie nur und verändert sie nie.</p>${B('wolke', '', 'Mit Google verbinden', 'haupt')}</section></div>`;
  if (breit) {
    const etwas = Object.keys(sauber(an)).length > 0;
    const kopf = `<header class="kopf"><h1>Kleiderschrank</h1>${leiste()}${undo()}${dreh()}${wolke()}</header>`;
    if (tab !== 'anziehen') return `${kopf}<div class="mitte"><div class="buehne"></div><div class="weit">${rest(tab)}</div></div>`;
    const j = jetzt();
    return `${kopf}${balken()}<div class="mitte">${auswahl().html}<div class="buehne"></div>${etwas ? `<aside class="trag glas scroll"><h2>${esc(lookName())}</h2><p>${j ? tg(j) : 'Noch nicht gespeichert'}</p>${ZONEN.map((z) => T(an[z])).filter(Boolean).map((t) => B('teil', t.id, `<img src="${bildVon(t)}" alt=""><div><b>${esc(t.name)}</b><span>${tg(t)}</span></div>`, 'zeile')).join('')}<div class="knoepfe">${j ? B('aendern', j.id, 'Bearbeiten', 'haupt') : B('speichern', '', 'Outfit speichern', 'haupt')}</div></aside>` : '<aside class="trag"></aside>'}</div>`;
  }
  return null; // Handy: drei Seiten nebeneinander, siehe handySeite
}
const rest = (b) => `${filterReihe(b)}<div class="inhalt scroll">${b === 'outfits' ? outfitGitter() : schrankListe()}</div>`;
function handySeite(b) {
  if (b !== 'anziehen') return `<header class="kopf"><h1>${TABS.find((x) => x[0] === b)[1]}</h1>${wolke()}</header>${rest(b)}`;
  const { akt, o, html } = auswahl(), j = jetzt(), etwas = Object.keys(sauber(an)).length > 0;
  return `<header class="kopf"><h1>${esc(lookName())}</h1>${undo()}${wolke()}</header>${balken()}<div class="mitte">${html}<div class="buehne"><div class="griff"></div>${dreh()}</div></div>
    <footer class="fuss glas"><div><b>${esc(akt?.name || (o ? (etwas ? 'Neue Kombination' : 'Noch nichts angezogen') : kat))}</b><span>${akt ? tg(akt) : o ? (etwas ? 'Noch nicht gespeichert' : 'Wähle oben eine Kategorie') : 'Nichts angezogen'}</span></div>${akt ? B(o ? 'aendern' : 'teil', akt.id, 'Bearbeiten', 'neben') : ''}${j || !etwas ? '' : B('speichern', '', 'Speichern', 'haupt')}</footer>`;
}
// ── Tableiste wie in FitTrack ──
// Startet minimiert. Runterscrollen und Tabwechsel minimieren, nur ein Tipp auf den leeren Hintergrund schaltet um.
const minimieren = (m) => app.classList.toggle('mini', m);
const scrollAlt = new WeakMap();
ui.addEventListener('scroll', (e) => { const el = e.target; if (!el.classList?.contains('scroll')) return; const y = el.scrollTop, d = y - (scrollAlt.get(el) || 0); scrollAlt.set(el, y); if (y >= 60 && d > 5) minimieren(true); }, { capture: true, passive: true });
let start = null; ui.addEventListener('pointerdown', (e) => { start = [e.clientX, e.clientY]; }, true);
ui.addEventListener('click', (e) => { if (!bereit || e.target.closest('button,.glas,.kopf,h3,p') || (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8)) return; minimieren(!app.classList.contains('mini')); });
minimieren(true);

// ── Wischen zwischen den Tabs wie in FitTrack ──
// Die Geste macht allein der Browser (CSS scroll-snap an #tabs, höchstens ein Tab pro Wisch). Hier wird nur die Position
// gelesen: Hintergrund und Statusleiste blenden mit dem Finger über, ab der Hälfte wechselt die Tableiste.
// Das Loslassen NICHT selbst führen, das ist in FitTrack zweimal gescheitert.
const FARBEN = { anziehen: [12, 74, 110], outfits: [30, 58, 138], schrank: [6, 78, 59] }, NR = (n) => TABS.findIndex(([v]) => v === n);
let tabs = null, wischt = false, finger = false, nachholen = false, fahrt = 0, ruheUhr;
function hintergrund(p) {
  p = Math.max(0, Math.min(TABS.length - 1, p)); const i = Math.floor(p), j = Math.ceil(p), t = p - i, a = $('#ha'), b = $('#hb'), va = TABS[i][0], vb = TABS[j][0];
  if (a.dataset.tab !== va) a.dataset.tab = va; if (b.dataset.tab !== vb) b.dataset.tab = vb; b.style.opacity = t;
  const f = `rgb(${FARBEN[va].map((x, k) => Math.round(x + (FARBEN[vb][k] - x) * t)).join(',')})`;
  if (document.body.style.backgroundColor !== f) { document.documentElement.style.backgroundColor = document.body.style.backgroundColor = f; $('meta[name=theme-color]').content = f; }
}
function tabSetzen(v) { tab = v; app.dataset.tab = v; for (const b of ui.querySelectorAll('.leiste button')) b.setAttribute('aria-pressed', b.dataset.v === v); for (const s of tabs?.children || []) s.inert = s.dataset.tab !== v; minimieren(true); }
function gewischt() {
  const w = tabs?.clientWidth; if (!w || breit) return; const p = tabs.scrollLeft / w, n = TABS[Math.max(0, Math.min(TABS.length - 1, Math.round(p)))][0];
  hintergrund(p); if (n !== tab) tabSetzen(n);
}
function ruhe() {
  clearTimeout(ruheUhr); ruheUhr = setTimeout(() => {
    if (finger) return ruhe();
    if (fahrt) return; wischt = false; if (!tabs || breit) return; const ziel = NR(tab) * tabs.clientWidth; if (Math.abs(tabs.scrollLeft - ziel) > 1) tabs.scrollLeft = ziel; hintergrund(NR(tab)); if (nachholen) zeichnen();
  }, 90);
}
// Von selbst hinüberfahren, zum Beispiel nach dem Tippen auf ein Outfit (320 ms, läuft weich aus)
function fahre(v) {
  if (!tabs || breit || tab === v) return; if (matchMedia('(prefers-reduced-motion:reduce)').matches) { tab = v; return; }
  cancelAnimationFrame(fahrt); const von = tabs.scrollLeft, weg = NR(v) * tabs.clientWidth - von, t0 = performance.now(), T0 = tabs; T0.style.scrollSnapType = 'none';
  const ende = () => { cancelAnimationFrame(fahrt); fahrt = 0; clearTimeout(not); T0.style.scrollSnapType = ''; T0.removeEventListener('pointerdown', ende); ruhe(); };
  const not = setTimeout(() => { T0.scrollLeft = von + weg; gewischt(); ende(); }, 720); T0.addEventListener('pointerdown', ende);
  const schritt = (z) => { const p = Math.max(0, Math.min(1, (z - t0) / 320)); T0.scrollLeft = von + weg * (1 - (1 - p) ** 3); if (p < 1) fahrt = requestAnimationFrame(schritt); else { gewischt(); ende(); } };
  fahrt = requestAnimationFrame(schritt);
}
function tabsBauen() {
  ui.innerHTML = `<div id="tabs">${TABS.map(([v]) => `<section class="tabseite" data-tab="${v}"><div class="innen"></div></section>`).join('')}</div><div id="unten"></div>`; tabs = $('#tabs');
  tabs.firstElementChild.prepend($('#gl')); let dran = false;
  tabs.addEventListener('scroll', () => { if (Math.abs(tabs.scrollLeft - NR(tab) * tabs.clientWidth) > 1 && !fahrt) wischt = true; ruhe(); if (dran) return; dran = true; requestAnimationFrame(() => { dran = false; gewischt(); }); }, { passive: true });
  tabs.addEventListener('touchstart', () => { finger = true; }, { passive: true }); for (const n of ['touchend', 'touchcancel']) tabs.addEventListener(n, (e) => { finger = e.touches.length > 0; }, { passive: true });
}

// ── Zeichnen ──
// Setzt nur neu, was sich geändert hat, und behält dabei die Scrollposition.
function fuelle(el, html) {
  if (el.altesHtml === html) return; const merk = [...el.querySelectorAll('.reihe,.scroll')].map((e) => [e.className, e.scrollLeft, e.scrollTop]);
  el.innerHTML = html; el.altesHtml = html;
  for (const e of el.querySelectorAll('.reihe,.scroll')) { const m = merk.find((x) => x[0] === e.className); if (m) { e.scrollLeft = m[1]; e.scrollTop = m[2]; } }
  // Der gewählte Eintrag bleibt in seitlich scrollbaren Reihen sichtbar
  for (const e of el.querySelectorAll('.reihe')) { const g = e.querySelector('[aria-pressed=true]'); if (!g) continue; const q = g.getBoundingClientRect(), p = e.getBoundingClientRect(); if (q.right > p.right - 4) e.scrollLeft += q.right - p.right + 24; else if (q.left < p.left) e.scrollLeft -= p.left - q.left + 24; }
}
function zeichnen() {
  if (wischt) { nachholen = true; return; } nachholen = false; // nie unter dem wischenden Finger neu zeichnen
  const fok = document.activeElement?.dataset?.a ? [document.activeElement.dataset.a, document.activeElement.dataset.v] : null;
  breit = app.clientWidth >= 820; app.classList.toggle('breit', breit); app.dataset.tab = tab;
  if (!bereit) return;
  const ganz = seite();
  if (ganz !== null) { if (tabs) { $('#hb').after($('#gl')); tabs = null; ui.innerHTML = ''; ui.altesHtml = null; } fuelle(ui, ganz); hintergrund(NR(tab)); }
  else {
    if (!tabs) { ui.altesHtml = null; tabsBauen(); }
    for (const s of tabs.children) { fuelle($('.innen', s), handySeite(s.dataset.tab)); s.inert = s.dataset.tab !== tab; } fuelle($('#unten'), leiste());
    if (!fahrt) { const z = NR(tab) * tabs.clientWidth; if (Math.abs(tabs.scrollLeft - z) > 1) tabs.scrollLeft = z; hintergrund(NR(tab)); }
  }
  if (fok && !document.activeElement?.dataset?.a) [...ui.querySelectorAll('button')].find((b) => b.dataset.a === fok[0] && b.dataset.v === fok[1] && !b.closest('[inert]'))?.focus({ preventScroll: true });
  lage(); standZeigen();
}
function lage() {
  const b = $('.buehne', ui); A.zeigen(!!b); if (!b) return;
  const W = app.clientWidth, H = app.clientHeight, p = (tabs?.firstElementChild || app).getBoundingClientRect(), r = b.getBoundingClientRect(), x = r.left - p.left, y = r.top - p.top, w = r.width, h = r.height;
  // Am Handy nutzt der Avatar die Breite bis fast an den Bildschirmrand
  const pf = Math.min(h - 6, breit ? w / .58 : (w + 8) / .47), cx = (x + w / 2 + (breit ? 0 : 3)) / W, cy = (y + h - 6 - pf / 2 - (h - 6 - pf) * (breit ? .5 : .35)) / H;
  A.buehne(W, H, { cx, cy, h: pf / H }); app.style.setProperty('--lx', cx * 100 + '%'); app.style.setProperty('--ly', cy * 100 + '%');
  // Nur auf der Figur selbst wird gedreht, daneben lässt sich der Tab wischen
  const g = $('.griff', b); if (g) { const gw = pf * .32; g.style.cssText = `left:${cx * W - x - gw / 2}px;width:${gw}px;top:${cy * H - y - pf / 2}px;height:${pf}px`; }
}

// ── Blätter ──
const chips = (l, ist, akt) => `<div class="chips">${l.map((x) => B(akt, x, esc(x), 'chip', P(ist(x)))).join('')}</div>`, eigener = '<form id="eigener"><input id="neuertag" aria-label="Eigener Anlass" placeholder="Eigener Anlass" maxlength="40" autocomplete="off"><button class="neben">Hinzufügen</button></form>';
const stufen = (n, i, wert) => `<div class="stufe"><span>${n}</span>${B('sitz', i + ':-1', I.minus, 'rund', `aria-label="${n} verringern"`)}<b>${wert}</b>${B('sitz', i + ':1', I.plus, 'rund', `aria-label="${n} erhöhen"`)}</div>`;
function zeigeBlatt() {
  blatt.classList.toggle('an', !!form); if (!form) { blatt.innerHTML = ''; return; }
  const zu = B('zu', '', I.zu, 'rund', 'aria-label="Schliessen"'); let h;
  if (form.art === 'teil') {
    const t = form.t, koerper = ['oben', 'unten'].includes(PLATZ[t.kat]), vz = (n) => (n > 0 ? '+' : '') + n, frei = freieFotos().filter((f) => f.id !== t.vorne && f.id !== t.hinten);
    h = `<div class="btitel"><h2>${form.id ? 'Teil bearbeiten' : 'Neues Teil'}</h2>${zu}</div>
      <div class="paar"><figure><img src="${bildVon(t)}" alt="Vorderseite">Vorne</figure>${t.hinten ? `<figure><img src="${fotos.get(t.hinten)?.klein || LEER}" alt="Rückseite">Hinten</figure>` : ''}${koerper ? `<figure>${vorschauImg([t])}Am Avatar</figure>` : ''}</div>
      ${t.hinten ? `<div class="chips">${B('tausch', '', 'Vorne und hinten tauschen', 'chip')}${B('hinten', '', 'Rückseite entfernen', 'chip')}</div>` : frei.length ? `<h3>Rückseite wählen</h3><div class="reihe wahlreihe">${frei.map((f) => B('hinten', f.id, `<img src="${f.klein}" alt="${esc(f.name)}">`)).join('')}</div>` : ''}
      <input id="tname" aria-label="Name des Teils" placeholder="Name, z. B. Basic-Tee" maxlength="60" value="${esc(t.name)}" autocomplete="off">
      <h3>Kategorie</h3>${chips(KATS.map(([k]) => k), (x) => t.kat === x, 'fkat')}<h3>Anlässe</h3>${chips(anlaesse(), (x) => t.tags.includes(x), 'ftag')}${eigener}
      ${koerper ? `<h3>Sitz am Avatar</h3><div class="stufenliste">${stufen('Grösse', 0, vz(t.sitz[0]))}${stufen('Höhe', 1, vz(t.sitz[1]))}${PLATZ[t.kat] === 'oben' ? stufen('Ausschnitt', 2, vz(t.sitz[2])) : ''}</div>` : '<p class="klein">Schuhe und Caps zeigt der Avatar als einfache 3D-Form in den Farben deines Fotos.</p>'}
      <div class="knoepfe">${form.id ? B('loesen', '', form.sicher ? 'Wirklich entfernen' : 'Entfernen', 'neben') + B('anzieh', form.id, an[PLATZ[t.kat]] === form.id ? 'Fertig' : 'Anziehen', 'haupt') : B('aufnehmen', '', 'In den Schrank', 'haupt')}</div>`;
  } else h = `<div class="btitel"><h2>${form.id ? 'Outfit bearbeiten' : 'Outfit speichern'}</h2>${zu}</div><p>${ZONEN.map((z) => T((form.id ? daten.outfits[form.id].an : an)[z])?.name).filter(Boolean).map(esc).join(', ')}</p><input id="oname" aria-label="Name des Outfits" placeholder="Name, z. B. Abendessen" maxlength="60" value="${esc(form.name)}" autocomplete="off"><h3>Anlässe</h3>${chips(anlaesse(), (x) => form.tags.includes(x), 'ftag')}${eigener}<div class="knoepfe">${form.id ? B('loeschen', form.id, form.sicher ? 'Wirklich löschen' : 'Löschen', 'neben') : ''}${B('sichern', '', 'Speichern', 'haupt')}</div>`;
  blatt.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${form.art === 'teil' ? 'Teil bearbeiten' : 'Outfit speichern'}">${h}</section>`;
}
// Bestehende Teile werden bei jeder Änderung sofort gespeichert
function teilMerken() { if (!form?.id || form.art !== 'teil') return; const { id, ...t } = form.t, alt = daten.teile[form.id]; merke('teile', form.id, { ...t, name: t.name.trim() || alt.name }); if (an[PLATZ[alt.kat]] === form.id && PLATZ[alt.kat] !== PLATZ[t.kat]) { an = { ...an }; delete an[PLATZ[alt.kat]]; an[PLATZ[t.kat]] = form.id; schreibe('ks_an', an); } if (Object.values(an).includes(form.id)) ankleiden(); }
const umschalten = (l, x) => l.includes(x) ? l.filter((y) => y !== x) : [...l, x], formTags = (f) => { if (form.art === 'teil') { form.t.tags = f(form.t.tags); teilMerken(); } else form.tags = f(form.tags); };
function aufnehmen(t) { const id = 't' + [t.vorne, t.hinten].filter(Boolean).sort()[0]; merke('teile', id, { ...t, name: t.name.trim() || EINZAHL[t.kat], neu: Date.now() }); const z = PLATZ[t.kat]; if (!T(an[z])) an = { ...an, [z]: id }; schreibe('ks_an', an); return id; }
const zuTeil = (id) => { $('#hinweis').classList.remove('an'); form = { art: 'teil', id, t: structuredClone(T(id)) }; };
const TUN = {
  tab(v) { if (tab === v && !breit) $(`.tabseite[data-tab=${v}] .inhalt`)?.scrollTo({ top: 0, behavior: 'smooth' }); clearTimeout(ruheUhr); wischt = false; tabSetzen(v); }, kat(v) { kat = v; }, filter(v) { const i = v.indexOf(':'); filter[v.slice(0, i)] = v.slice(i + 1); },
  tragen(v) { const s = PLATZ[T(v).kat]; tragen({ ...an, [s]: an[s] === v ? null : v }); }, leer(v) { tragen({ ...an, [v]: null }); },
  outfit(v) { tragen(daten.outfits[v].an); if (!breit) { kat = 'Outfits'; fahre('anziehen'); } },
  dreh() { A.wenden(); }, undo() { if (!verlauf.length) return melde('Nichts zum Zurücknehmen'); an = sauber(verlauf.pop()); schreibe('ks_an', an); ankleiden(true); },
  wolke() { if (drive.verbunden()) { allesHolen(true); return; } drive.anmelden().then(() => { zeichnen(); allesHolen(true); }, stoerung); },
  neu(v) { const p = vorschlaege().find(([a]) => a.id === v); if (p) form = { art: 'teil', t: entwurf(p) }; },
  alleNeu() { const l = [...vorschlaege()]; for (const p of l) aufnehmen(entwurf(p)); ankleiden(true); melde(l.length + ' Teile sind im Schrank'); },
  aufnehmen() { const t = form.t; aufnehmen(t); form = null; ankleiden(true); melde('«' + (t.name.trim() || EINZAHL[t.kat]) + '» ist im Schrank'); },
  teil(v) { zuTeil(v); }, zu() { form = null; },
  tausch() { [form.t.vorne, form.t.hinten] = [form.t.hinten, form.t.vorne]; teilMerken(); }, hinten(v) { form.t.hinten = v || null; teilMerken(); },
  sitz(v) { const [i, d] = v.split(':').map(Number); form.t.sitz = form.t.sitz.map((x, k) => k === i ? Math.max(-9, Math.min(9, x + d)) : x); teilMerken(); },
  loesen() { if (!form.sicher) { form.sicher = true; return; } const id = form.id; merke('teile', id, { weg: true }); daten.teile[id] = { weg: true, t: daten.teile[id].t }; schreibe('ks_daten', daten); an = sauber(an); schreibe('ks_an', an); ankleiden(); form = null; melde('Teil entfernt, das Foto bleibt in Drive'); },
  speichern() { const j = jetzt(); if (j) return melde('Schon gespeichert als «' + j.name + '»'); form = { art: 'outfit', name: '', tags: [] }; },
  fkat(v) { form.t.kat = v; teilMerken(); }, ftag(v) { formTags((l) => umschalten(l, v)); },
  anzieh(v) { const z = PLATZ[T(v).kat]; if (an[z] !== v) { tragen({ ...an, [z]: v }); if (!breit) { kat = T(v).kat; fahre('anziehen'); } } form = null; },
  aendern(v) { const o = daten.outfits[v]; $('#hinweis').classList.remove('an'); form = { art: 'outfit', id: v, name: o.name, tags: o.tags }; },
  loeschen(v) { if (!form.sicher) { form.sicher = true; return; } daten.outfits[v] = { t: daten.outfits[v].t }; merke('outfits', v, { weg: true }); form = null; melde('Outfit gelöscht'); },
  sichern() {
    const name = form.name.trim() || 'Outfit ' + (outfits().length + 1);
    if (form.id) merke('outfits', form.id, { ...daten.outfits[form.id], name, tags: form.tags });
    else { merke('outfits', 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { name, tags: form.tags, an: sauber(an), neu: Date.now() }); kat = 'Outfits'; }
    form = null; melde('«' + name + '» gespeichert');
  },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (e.target === blatt) { form = null; zeigeBlatt(); return; } if (!b) return; const vor = form; TUN[b.dataset.a](b.dataset.v); zeichnen(); if (form || vor) { const st = $('section', blatt)?.scrollTop; zeigeBlatt(); if (vor && form) { const s = $('section', blatt); s.style.animation = 'none'; s.scrollTop = st; } } aufleuchten(b.dataset.a, b.dataset.v); });
// Nach dem Neuzeichnen dasselbe Element wiederfinden und kurz aufleuchten lassen
function aufleuchten(a, v) { const n = [...app.querySelectorAll('button[data-a]')].filter((x) => x.dataset.a === a && x.dataset.v === v && !x.closest('[inert]')).pop(); if (!n) return; n.classList.add('tipp'); n.addEventListener('animationend', () => n.classList.remove('tipp'), { once: true }); }
document.addEventListener('input', (e) => { if (e.target.id === 'oname') form.name = e.target.value; if (e.target.id === 'tname') { form.t.name = e.target.value; if (form.id) teilMerken(); } });
document.addEventListener('submit', (e) => { e.preventDefault(); const t = $('#neuertag').value.trim(); if (!t) return; if (!anlaesse().includes(t)) { daten.anlaesse.push(t); gesichert(); } formTags((l) => l.includes(t) ? l : [...l, t]); zeichnen(); zeigeBlatt(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && form) { form = null; zeigeBlatt(); } if (!form && A && !/INPUT/.test(e.target.tagName) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) A.stoss(e.key === 'ArrowLeft' ? -.5 : .5); });
let zug = null; ui.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || !e.target.closest(breit ? '.buehne' : '.griff')) return; zug = e.clientX; A.halten(); e.target.setPointerCapture?.(e.pointerId); });
addEventListener('pointermove', (e) => { if (zug === null) return; A.drehen((e.clientX - zug) * .011); zug = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { zug = null; });
new ResizeObserver(() => zeichnen()).observe(app);
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !bereit) return; standZeigen(); if (drive.verbunden() && Date.now() - letzterSync > 60000) allesHolen(); });

// ── Start ──
try { sessionStorage.removeItem('ks_zugang'); } catch { /* egal */ }
await speicherOeffnen();
try { for (const f of await alle('fotos')) fotos.set(f.id, f); } catch (e) { console.warn(e); }
try {
  A = await avatarStarten($('#gl')); A.stil(LICHT); A.winkel(-.42); bereit = true; an = sauber(an); $('#start').remove(); zeichnen(); ankleiden(); rechnen();
  if (drive.verbunden()) allesHolen();
} catch (e) { console.error(e); $('#start').textContent = 'Der 3D-Avatar konnte auf diesem Gerät nicht starten.'; }

// Kleiderschrank: Oberfläche und Zustand.
import { stoffStarten } from './stoff.js?v=27';
import { avatarStarten, kleidBauen, entsorgen } from './avatar.js?v=27';
import { aufbereiten, alsBild, lage as passform, paare, schoenerName, offenMachen, aufklappen, oeffnungFinden, linien, HOEHEN } from './foto.js?v=27';
import { speicherOeffnen, hole, alle, schluessel, lege, loesche } from './speicher.js?v=27';
import * as drive from './drive.js?v=27';

const $ = (s, e = document) => e.querySelector(s), app = $('#app'), ui = $('#ui'), blatt = $('#blatt');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const svg = (d, g = 24) => `<svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  schichten: svg('<path d="m12 3 9 4.500-9 4.500-9-4.500z"/><path d="m3 12 9 4.500 9-4.500M3 16.500 12 21l9-4.500"/>'), runter: svg('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  kalender: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>'), haken: svg('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
  zurueck: svg('<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-1" transform="translate(0 -2)"/>'),
  wolke: svg('<path d="M7 18.500a4.500 4.500 0 0 1-.600-8.960 6 6 0 0 1 11.500 1.460h.350a3.750 3.750 0 0 1 0 7.500z"/>'), minus: svg('<path d="M5 12h14"/>'),
  neu: svg('<path d="M21 4v6h-6M3 20v-6h6"/><path d="M4.500 9A8 8 0 0 1 18 6.300L21 10M3 14l3 3.700A8 8 0 0 0 19.500 15"/>'), filter: svg('<path d="M4 7h16M7 12h10M10 17h4"/>'), links: svg('<path d="m15 5-7 7 7 7"/>'), hoch: svg('<path d="M12 19V5M6 11l6-6 6 6"/>'), korb: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
  rad: svg('<g stroke-width="1.7"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></g>', 22), // Zahnrad aus FitTrack
  vergleich: svg('<rect x="3.500" y="4" width="7" height="16" rx="2"/><rect x="13.500" y="4" width="7" height="16" rx="2"/>'), schieber: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 2v20"/>'), tausch: svg('<path d="M7 4 3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>'), griff: svg('<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>'),
  mehr: svg('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>'), l: svg('<path d="m15 5-7 7 7 7"/>'), r: svg('<path d="m9 5 7 7-7 7"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), zu: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  anziehen: svg('<path d="M8 4 3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 2-2.200 3-4 3S9 6 8 4z"/>'), outfits: svg('<path d="M9.700 6.300a2.300 2.300 0 1 1 3.500 2c-.800.500-1.200.900-1.200 1.700v.600l8.500 5.700c1.200.800.700 2.700-.800 2.700H4.300c-1.500 0-2-1.900-.800-2.700L12 10.600"/>'), schrank: svg('<rect x="4" y="3" width="16" height="17" rx="2"/><path d="M12 3v17M9.500 11v2M14.500 11v2M7 20v2M17 20v2"/>'),
};
const TABS = [['anziehen', 'Anziehen'], ['outfits', 'Outfits'], ['schrank', 'Schrank'], ['kalender', 'Kalender']];
// Körperstellen sind fest, die Kategorien und Anlässe selbst verwaltet man in den Einstellungen
// Der Oberkörper hat bis zu fünf Schichten, «oben» ist die innerste. an.auf nennt die Teile, die gerade offen getragen werden.
const OBEN = ['oben', 'oben2', 'oben3', 'oben4', 'oben5'], ZONEN = ['kopf', ...OBEN, 'unten', 'schuhe'], STELLEN = [['oben', 'Oberkörper'], ['unten', 'Beine'], ['schuhe', 'Füsse'], ['kopf', 'Kopf']], STELLE = Object.fromEntries(STELLEN);
const KATS0 = [['T-Shirts', 'oben'], ['Pullover', 'oben'], ['Hosen', 'unten'], ['Schuhe', 'schuhe'], ['Caps', 'kopf'], ['Jacken', 'oben', 1.5]], PLATZ0 = Object.fromEntries(KATS0.map(([k, p]) => [k, p])), ZEITEN = [['fruehling', 'Frühling'], ['sommer', 'Sommer'], ['herbst', 'Herbst'], ['winter', 'Winter']].map(([id, name]) => ({ id, name }));
const EINZAHL = { 'T-Shirts': 'T-Shirt', Pullover: 'Pullover', Jacken: 'Jacke', Hosen: 'Hose', Schuhe: 'Schuhe', Caps: 'Cap' }, ANLAESSE = ['Alltag', 'Arbeit', 'Elegant', 'Ausgang', 'Sport'];
// Farben für Anlässe. Mit 1 am Schluss ist die Schrift darauf dunkel, sonst weiss (Kontrast überall mindestens 4,5)
const FARBTOENE = { rot: ['Rot', '#dc2626'], orange: ['Orange', '#f97316', 1], gelb: ['Gelb', '#facc15', 1], hellgruen: ['Hellgrün', '#86efac', 1], gruen: ['Grün', '#15803d'], tuerkis: ['Türkis', '#2dd4bf', 1], petrol: ['Petrol', '#0e7490'], hellblau: ['Hellblau', '#7dd3fc', 1], blau: ['Blau', '#2563eb'], dunkelblau: ['Dunkelblau', '#1e3a8a'], violett: ['Violett', '#7c3aed'], flieder: ['Flieder', '#c4b5fd', 1], pink: ['Pink', '#be185d'], rosa: ['Rosa', '#f9a8d4', 1], beige: ['Beige', '#e0c9a6', 1], braun: ['Braun', '#854d0e'], hellgrau: ['Hellgrau', '#cbd5e1', 1], grau: ['Grau', '#475569'], schwarz: ['Schwarz', '#0f172a'] };
const LEER = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const LICHT = { licht: [1.5, 1.9, 2.4, 1], hautton: '#cdc4b8', schatten: .9 };

// ── Daten ──
// Teile, Outfits, Kategorien (kats) und Anlässe (anl). Jeder Eintrag trägt den Zeitpunkt der letzten Änderung (t). Beim Abgleich
// zwischen Handy und Laptop gewinnt je Eintrag die neuere Fassung. Gelöschtes bleibt als «weg» stehen.
const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k)) ?? sonst; } catch { return sonst; } };
const schreibe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Speicher gesperrt */ } };
const texte = (l) => Array.isArray(l) ? [...new Set(l.filter((x) => typeof x === 'string' && x).map((x) => x.slice(0, 40)))] : [];
const anPruefen = (o) => Object.fromEntries([...ZONEN, 'auf'].filter((z) => typeof o?.[z] === 'string' && o[z]).map((z) => [z, o[z].slice(0, 600)]));
const offenPruefen = (o) => { if (!o || !['foto', 'mitte'].includes(o.art)) return null; const p = (l) => Array.isArray(l) && l.length === 3 && l.every((x) => Number.isFinite(x) && x >= 0 && x <= 1); return { art: o.art, ...(p(o.l) && p(o.r) && { l: o.l, r: o.r }) }; };
const zahl = (x) => Number.isFinite(x) ? x : 0, str = (x) => typeof x === 'string' ? x : '';
// Papierkorb: Ein gelöschtes Teil oder Outfit behält seine Angaben 30 Tage lang in «korb», gezählt ab dem Löschen (t). Danach bleibt nur «weg».
const KORBTAGE = 30, korbRest = (x) => Math.min(KORBTAGE, Math.ceil(KORBTAGE - (Date.now() - zahl(x.t)) / 864e5));
const teilPruefen = (x) => ({ name: str(x.name).slice(0, 60) || 'Ohne Name', kat: str(x.kat) || 'T-Shirts', vorne: str(x.vorne), hinten: str(x.hinten) || null, tags: texte(x.tags), ...(ZEITEN.some((z) => texte(x.zeiten).includes(z.id)) && { zeiten: ZEITEN.map((z) => z.id).filter((z) => x.zeiten.includes(z)) }), sitz: [0, 1, 2].map((i) => Math.max(-9, Math.min(9, zahl(x.sitz?.[i])))), ...(offenPruefen(x.offen) && { offen: offenPruefen(x.offen) }), neu: zahl(x.neu), t: zahl(x.t) });
const outfitPruefen = (x) => ({ name: str(x.name).slice(0, 60) || 'Ohne Name', tags: texte(x.tags), an: anPruefen(x.an), neu: zahl(x.neu), t: zahl(x.t) }), korbPruefen = (x, f) => x.korb && typeof x.korb === 'object' && korbRest(x) > 0 ? { korb: f(x.korb) } : {};
function pruefen(d) {
  const aus = { app: 'kleiderschrank', v: 1, teile: {}, outfits: {}, kats: {}, anl: {}, trag: {} };
  for (const [id, x] of Object.entries(d?.teile || {})) if (x && typeof x === 'object') aus.teile[id] = x.weg ? { weg: true, vorne: str(x.vorne), hinten: str(x.hinten) || null, ...korbPruefen(x, teilPruefen), t: zahl(x.t) } : teilPruefen(x);
  for (const [id, x] of Object.entries(d?.outfits || {})) if (x && typeof x === 'object') aus.outfits[id] = x.weg ? { weg: true, ...korbPruefen(x, outfitPruefen), t: zahl(x.t) } : outfitPruefen(x);
  // Trage-Tagebuch: ein Eintrag je Tag und Kombination. Namen werden mitgeschrieben, falls Teil oder Outfit später gelöscht wird.
  for (const [id, x] of Object.entries(d?.trag || {})) if (x && typeof x === 'object') { if (x.weg) aus.trag[id] = { weg: true, t: zahl(x.t) }; else if (/^\d{4}-\d\d-\d\d$/.test(x.tag) && ZONEN.some((z) => typeof x.an?.[z] === 'string')) aus.trag[id] = { tag: x.tag, an: anPruefen(x.an), namen: anPruefen(x.namen), outfit: str(x.outfit), name: str(x.name).slice(0, 60), t: zahl(x.t) }; }
  // Gelöschte Kategorien behalten Name und Stelle, falls ein anderes Gerät ihnen noch ein Teil zuordnet
  for (const k of ['kats', 'anl']) for (const [id, x] of Object.entries(d?.[k] || {})) if (x && typeof x === 'object') aus[k][id] = { name: str(x.name).slice(0, 40) || id, ord: zahl(x.ord), t: zahl(x.t), ...(k === 'kats' && { platz: STELLE[x.platz] ? x.platz : 'oben' }), ...(k === 'anl' && (Object.hasOwn(FARBTOENE, x.farbe) || x.farbe === 'oliv') && { farbe: x.farbe === 'oliv' ? 'gruen' : x.farbe }), ...(x.weg && { weg: true }) };
  KATS0.forEach(([id, platz, ord], i) => { if (!Object.values(aus.kats).some((x) => !x.weg && x.name === id)) aus.kats[id] ||= { name: id, platz, ord: ord ?? i, t: 0 }; }); ANLAESSE.forEach((id, ord) => { aus.anl[id] ||= { name: id, ord, t: 0 }; });
  const lebt = [...Object.values(aus.teile), ...Object.values(aus.outfits)].filter((x) => !x.weg);
  for (const id of [...texte(d?.anlaesse), ...lebt.flatMap((x) => x.tags)]) aus.anl[id] ||= { name: id, ord: 50, t: 0 };
  for (const x of lebt) if (x.kat) aus.kats[x.kat] ||= { name: x.kat, platz: 'oben', ord: 50, t: 0 };
  return aus;
}
const ARTEN = ['teile', 'outfits', 'kats', 'anl', 'trag'];
function vereinen(a, b) {
  const aus = { ...a }; for (const k of ARTEN) aus[k] = { ...a[k] };
  for (const k of ARTEN) for (const [id, x] of Object.entries(b[k])) if (!aus[k][id] || x.t > aus[k][id].t) aus[k][id] = x;
  return aus;
}
const gleichDaten = (a, b) => { const f = (d) => JSON.stringify(ARTEN.map((k) => Object.entries(d[k]).sort((x, y) => x[0] < y[0] ? -1 : 1).map(([i, x]) => [i, x.t, !!x.weg]))); return f(a) === f(b); };
let daten = pruefen(lies('ks_daten', {})), offen = lies('ks_offen', false), fotos = new Map();
let an = lies('ks_an', {}) || {};
let syncUhr, syncLauf = null, letzterSync = 0, fortschritt = '';
let aenderung = 0; function merke(k, id, x) { aenderung++; daten[k][id] = { ...x, t: Math.max(Date.now(), (daten[k][id]?.t || 0) + 1) }; gesichert(); }
function gesichert() { offen = true; schreibe('ks_daten', daten); schreibe('ks_offen', true); clearTimeout(syncUhr); syncUhr = setTimeout(() => { if (drive.verbunden()) abgleichen().then(() => zeichnen(), stoerung); }, 1500); }

const eintraege = (k) => Object.entries(daten[k]).filter(([, x]) => !x.weg).map(([id, x]) => ({ ...x, id })).sort((a, b) => a.neu - b.neu);
const teile = () => eintraege('teile').filter((t) => fotos.has(t.vorne)), outfits = () => eintraege('outfits').reverse();
const T = (id) => { const x = id && daten.teile[id]; return x && !x.weg && fotos.has(x.vorne) ? { ...x, id } : null; };
const korb = () => ['teile', 'outfits'].flatMap((k) => Object.entries(daten[k]).filter(([, x]) => x.weg && x.korb && korbRest(x) > 0).map(([id, x]) => ({ ...x.korb, k, id, v: k + ':' + id, t: x.t, rest: korbRest(x) }))).sort((a, b) => b.t - a.t);
const bildVon = (t) => fotos.get(t.vorne)?.klein || LEER;
// Schichten am Oberkörper als Liste, innerste zuerst. Fehlt ein Teil, rücken die äusseren nach.
const schichten = (x) => [...new Set(OBEN.map((z) => x[z]).filter((id) => T(id)))], mitSchichten = (x, l) => ({ ...Object.fromEntries(Object.entries(x).filter(([z]) => !OBEN.includes(z))), ...Object.fromEntries(l.slice(0, OBEN.length).map((id, i) => [OBEN[i], id])) });
const aufListe = (x) => (x.auf || '').split(',').filter(Boolean), klappbar = (id) => T(id)?.offen?.art === 'mitte';
const sauber = (x) => { const l = schichten(x), auf = aufListe(x).filter((id) => l.includes(id) && klappbar(id)).sort().join(), rest = Object.fromEntries(['kopf', 'unten', 'schuhe'].filter((z) => T(x[z])).map((z) => [z, x[z]])); return { ...mitSchichten(rest, l), ...(auf && { auf }) }; };
const traegt = (id, x = an) => ZONEN.some((z) => x[z] === id), ohne = (x, id) => sauber(OBEN.some((z) => x[z] === id) ? mitSchichten(x, schichten(x).filter((y) => y !== id)) : Object.fromEntries(Object.entries(x).filter(([, y]) => y !== id)));
// Übliche Stelle eines Teils: T-Shirt innen, Jacke aussen. Nur ein Vorschlag, umordnen geht jederzeit.
const istJacke = (k) => k === 'Jacken' || /jacke|mantel|blazer|weste|parka|coat|sakko/i.test(katName(k)), rang = (k) => istJacke(k) ? 5 : k === 'T-Shirts' || /shirt|top|unter/i.test(katName(k)) ? 1 : k === 'Pullover' || /pull|sweat|hoodie|strick/i.test(katName(k)) ? 3 : 2;
function mit(x, id) {
  const t = T(id), z = platz(t.kat); if (z !== 'oben') return { ...x, [z]: id }; const l = schichten(x).filter((y) => y !== id), alt = l.findLastIndex((y) => T(y).kat === t.kat);
  if (alt >= 0) l[alt] = id; else if (l.length >= OBEN.length) { melde('Mehr als fünf Schichten gehen nicht'); return x; } else { const i = l.findIndex((y) => rang(T(y).kat) > rang(t.kat)); l.splice(i < 0 ? l.length : i, 0, id); } return mitSchichten(x, l);
}
// Alle getragenen Teile mit ihrer Schicht, so wie sie in 3D gebaut werden
const kleiderVon = (x) => { const l = schichten(x), auf = aufListe(x); return ZONEN.map((z) => OBEN.includes(z) ? l[OBEN.indexOf(z)] : x[z]).map(T).filter(Boolean).map((t) => { const i = l.indexOf(t.id); return i < 0 ? t : { ...t, schicht: i, aufJetzt: klappbar(t.id) && auf.includes(t.id) }; }); };
const gleich = (x, y) => { const p = sauber(x), q = sauber(y); return Object.keys(p).length > 0 && [...ZONEN, 'auf'].every((z) => p[z] === q[z]); }, jetzt = () => outfits().find((o) => gleich(o.an, an));
// ── Trage-Tagebuch ──
// Die Kennung besteht aus Tag und Teilen. So entsteht derselbe Eintrag auf zwei Geräten nicht doppelt. Gezählt werden Tage.
const tagText = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, tagDatum = (s) => { const [j, m, d] = s.split('-').map(Number); return new Date(j, m - 1, d, 12); };
const vorTagen = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return tagText(d); }, heute = () => vorTagen(0), her = (s) => Math.round((tagDatum(heute()) - tagDatum(s)) / 864e5);
const datumLang = (s) => tagDatum(s).toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long', ...(s.slice(0, 4) !== heute().slice(0, 4) && { year: 'numeric' }) }), datumKurz = (s) => tagDatum(s).toLocaleDateString('de-CH', { day: 'numeric', month: 'short', ...(s.slice(0, 4) !== heute().slice(0, 4) && { year: '2-digit' }) });
const wannText = (s) => { const n = her(s); return n <= 0 ? 'heute' : n === 1 ? 'gestern' : n < 14 ? `vor ${n} Tagen` : n < 61 ? `vor ${Math.floor(n / 7)} Wochen` : n < 730 ? `vor ${Math.floor(n / 30.4)} Monaten` : `vor ${Math.floor(n / 365)} Jahren`; };
const kombi = (x) => ZONEN.map((z) => x[z]).filter(Boolean).join('+');
let tStand = null;
function tragStand() {
  if (tStand?.von === daten && tStand.nr === aenderung) return tStand; const s = { von: daten, nr: aenderung, tage: new Map(), teil: new Map(), kombi: new Map(), outfit: new Map() }, dazu = (m, k, x) => { if (!k) return; if (!m.has(k)) m.set(k, new Set()); m.get(k).add(x); };
  for (const [id, x] of Object.entries(daten.trag).sort((a, b) => a[1].t - b[1].t)) { if (x.weg) continue; if (!s.tage.has(x.tag)) s.tage.set(x.tag, []); s.tage.get(x.tag).push({ ...x, id }); for (const z of ZONEN) dazu(s.teil, x.an[z], x.tag); dazu(s.kombi, kombi(x.an), x.tag); dazu(s.outfit, x.outfit, x.tag); }
  return tStand = s;
}
const neuste = (s) => [...s].sort().reverse(), teilTage = (id) => neuste(tragStand().teil.get(id) || []);
const outfitTage = (o) => { const s = tragStand(); return neuste(new Set([...(s.outfit.get(o.id) || []), ...(s.kombi.get(kombi(o.an)) || []), ...(s.kombi.get(kombi(sauber(o.an))) || [])])); };
const oftText = (l) => l.length ? `${l.length}× · ${wannText(l[0])}` : 'Noch nie getragen', oft = (l) => `<small class="oft">${oftText(l)}</small>`;
// Was eingetragen wird: ein gespeichertes Outfit (Kennung) oder das, was der Avatar gerade trägt ('')
const quelle = (v) => { const o = v ? { ...daten.outfits[v], id: v } : jetzt(), a = sauber(v ? o.an : an); return { an: a, outfit: o?.id || '', name: o?.name || '' }; };
const istGetragen = (tag, v) => { const k = kombi(quelle(v).an); return !!k && (tragStand().tage.get(tag) || []).some((x) => kombi(x.an) === k); };
const tagWort = (tag) => her(tag) === 0 ? 'heute' : her(tag) === 1 ? 'gestern' : datumLang(tag);
function eintragen(tag, v, mitDatum) {
  const q = quelle(v), k = kombi(q.an); if (!k) return melde('Zieh dem Avatar zuerst etwas an'); if (tag > heute()) return melde('Dieser Tag liegt in der Zukunft');
  const da = (tragStand().tage.get(tag) || []).find((x) => kombi(x.an) === k); if (da) return austragen(da.id);
  const id = tag + '|' + k; merke('trag', id, { tag, ...q, namen: Object.fromEntries(ZONEN.filter((z) => q.an[z]).map((z) => [z, daten.teile[q.an[z]].name])) });
  if (mitDatum) melde('Für heute eingetragen', () => { merke('trag', id, { weg: true }); form = { art: 'wann', v, vor: form }; zeigeBlatt(); }, 'Anderer Tag'); else melde(`Für ${tagWort(tag)} eingetragen`);
}
function austragen(id) { const x = daten.trag[id]; merke('trag', id, { weg: true }); melde(`Eintrag für ${tagWort(x.tag)} entfernt`, () => merke('trag', id, x)); }
const eintragOutfit = (x) => outfits().find((o) => o.id === x.outfit) || outfits().find((o) => kombi(o.an) === kombi(x.an)), eintragTeile = (x) => kleiderVon(x.an);
const eintragWas = (x) => ZONEN.filter((z) => x.an[z]).map((z) => daten.teile[x.an[z]]?.name || x.namen[z] || 'Gelöschtes Teil');
// Sortierung im Tab Outfits und im Schrank
// Jahreszeiten sind fest und gehören nur zu Kleidungsstücken
const zeitText = (t) => { const l = ZEITEN.filter((z) => t.zeiten?.includes(z.id)); return l.length === 4 ? 'Ganzes Jahr' : l.map((z) => z.name).join(', '); };
const SORTEN = [['', 'Normal'], ['oft', 'Meist getragen'], ['lange', 'Lange nicht getragen']]; let sorte = lies('ks_sorte', {}) || {};
const sortiert = (l, b) => { const s = sorte[b], f = b === 'outfits' ? outfitTage : (t) => teilTage(t.id); if (!s) return l; const m = l.map((x) => [x, f(x)]); return m.sort((p, q) => s === 'oft' ? q[1].length - p[1].length || ((q[1][0] || '') > (p[1][0] || '') ? 1 : -1) : (p[1][0] || '') < (q[1][0] || '') ? -1 : (p[1][0] || '') > (q[1][0] || '') ? 1 : 0).map(([x]) => x); };
// Kategorien und Anlässe in der gewählten Reihenfolge. Eine gelöschte Kategorie bleibt sichtbar, solange noch ein Teil darin liegt.
const nachOrd = (a, b) => a.ord - b.ord || a.t - b.t || (a.name < b.name ? -1 : 1), liste = (k, auch) => Object.entries(daten[k]).filter(([id, x]) => !x.weg || auch?.has(id)).map(([id, x]) => ({ ...x, id })).sort(nachOrd);
const anlaesse = () => liste('anl'), kats = () => liste('kats', new Set(eintraege('teile').map((t) => t.kat)));
const platz = (k) => daten.kats[k]?.platz || 'oben', katName = (k) => daten.kats[k]?.name || k, tagsVon = (x) => anlaesse().filter((a) => x.tags.includes(a.id));
const farbStil = (a) => a.farbe ? ` style="--f:${FARBTOENE[a.farbe][1]}${FARBTOENE[a.farbe][2] ? ';--ft:var(--ink)' : ''}"` : '', farbKl = (a) => a.farbe ? ' farbig' : '';
const katFuer = (k) => { const l = kats(); return (l.find((x) => x.id === k) || l.find((x) => x.platz === PLATZ0[k]) || l[0]).id; }, einzahl = (k) => EINZAHL[katName(k)] || katName(k);
// Fotos, die noch zu keinem Teil gehören, als Vorschläge aus Vorder- und Rückseite
// Gelöschte Teile merken sich ihre Fotos, damit diese nicht als neue Teile zurückkommen
const freieFotos = () => { const weg = new Set(Object.values(daten.teile).flatMap((t) => [t.vorne, t.hinten])); return [...fotos.values()].filter((f) => f.form && !weg.has(f.id)); };
let vorschlagStand = '', vorschlagListe = [];
function vorschlaege() { const f = freieFotos(), s = f.map((x) => x.id + x.stand).sort().join(); if (s !== vorschlagStand) { vorschlagStand = s; vorschlagListe = paare(f); } return vorschlagListe; }
function entwurf([v, h]) { const kat = katFuer(istJacke(v.name) ? 'Jacken' : v.form.kat); let n = 1; const namen = new Set(eintraege('teile').map((t) => t.name)), basis = schoenerName(v.name); let name = basis || einzahl(kat) + ' 1'; while (namen.has(name)) name = (basis || einzahl(kat)) + ' ' + ++n; return { name, kat, vorne: v.id, hinten: h?.id || null, tags: [], sitz: [0, 0, 0], ...(istJacke(kat) && { offen: { art: 'foto' } }) }; }

// ── Kleider in 3D: werden bei Bedarf gebaut, die zuletzt gebrauchten bleiben im Speicher ──
let A = null; const gebaut = new Map(), HALTEN = 14;
const signatur = (t) => [platz(t.kat), t.vorne, fotos.get(t.vorne)?.stand, t.hinten, fotos.get(t.hinten)?.stand, ...t.sitz, ...(t.schicht ? ['s' + t.schicht] : []), ...(t.offen?.art === 'foto' ? ['o', ...(t.offen.l || []), ...(t.offen.r || [])] : t.aufJetzt ? ['auf'] : [])].join('|');
function dreiFuer(t) {
  const s = signatur(t); let p = gebaut.get(s); if (p) { gebaut.delete(s); gebaut.set(s, p); return p; }
  p = (async () => {
    const f = fotos.get(t.vorne).form, stelle = platz(t.kat);
    if (stelle === 'schuhe') return A.schuhe(f.ober, f.sohle, f.sohle);
    if (stelle === 'kopf') return A.muetze(f.ober);
    const [v, h] = await Promise.all([t.vorne, t.hinten].map(async (id) => { const x = id && fotos.has(id) && await hole('pixel', id); return x ? alsBild(x) : null; }));
    if (!v) throw new Error('Das Foto fehlt auf diesem Gerät. Bitte mit Google verbinden.');
    if (stelle === 'oben' && t.offen?.art === 'foto') { const o = offenMachen(v, t.offen); return kleidBauen({ hinten: h || o.ersatz, schicht: t.schicht, ...passform(o.form, false, t.sitz, t.schicht), vorne: o.vorne, oeffnung: o.oeffnung, futter: o.futter, kragen: null }); }
    if (stelle === 'oben' && t.aufJetzt) return kleidBauen({ hinten: h || v, schicht: t.schicht, ...passform(f, false, t.sitz, t.schicht), ...aufklappen(v, f) });
    return kleidBauen({ vorne: v, hinten: h || v, schicht: t.schicht, ...passform(f, stelle === 'unten', t.sitz, t.schicht) });
  })();
  gebaut.set(s, p); p.catch(() => gebaut.delete(s));
  const fest = new Set(kleiderVon(an).map(signatur));
  for (const [k, q] of gebaut) { if (gebaut.size <= HALTEN) break; if (k === s || fest.has(k) || inArbeit.has(k)) continue; gebaut.delete(k); q.then((g) => { if (!A.traegt(g)) entsorgen(g); }, () => {}); }
  return p;
}
const inArbeit = new Set();
async function dreiAlle(l) { l = l.filter(Boolean); const s = l.map(signatur); s.forEach((x) => inArbeit.add(x)); try { const aus = { oben: [] }; for (const t of l) { const g = await dreiFuer(t), z = platz(t.kat); if (z === 'oben') aus.oben.push(g); else aus[z] = g; } return aus; } finally { s.forEach((x) => inArbeit.delete(x)); } }
let kleidNr = 0;
async function ankleiden(wippen) { const nr = ++kleidNr; try { const d = await dreiAlle(kleiderVon(an)); if (nr === kleidNr) A.anziehen(d, wippen); } catch (e) { if (nr === kleidNr) melde(e.message); } }
// Jede Änderung am Avatar merkt sich den Stand davor. «Rückgängig» geht Schritt für Schritt zurück, auch nach einem Neustart.
let verlauf = lies('ks_verlauf', []); if (!Array.isArray(verlauf)) verlauf = [];
const anders = (x) => { if (!x || typeof x !== 'object') return false; const p = sauber(x), q = sauber(an); return [...ZONEN, 'auf'].some((z) => p[z] !== q[z]); };
function tragen(neu) { if (anders(neu)) { verlauf = [...verlauf, sauber(an)].slice(-30); schreibe('ks_verlauf', verlauf); } an = sauber(neu); schreibe('ks_an', an); ankleiden(true); }

// Vorschaubilder am Avatar: einmal rechnen, dann auf dem Gerät behalten
const bilder = new Map(), schlange = new Map(), ersatz = new Set(); // ersatz: Foto fehlte, nach dem nächsten Abgleich neu versuchen
let rechnet = false;
const FORM = 'f2#', bildName = (l) => { const s = l.filter(Boolean).map(signatur).join('#'); return s && FORM + s; }; // FORM ändern, wenn der Avatar anders aussieht: rechnet alle Vorschaubilder neu
function vorschau(l) { const k = bildName(l); if (!k) return LEER; const b = bilder.get(k); if (b) return b; if (!schlange.has(k)) { schlange.set(k, l.filter(Boolean)); rechnen(); } return LEER; }
async function rechnen() {
  if (rechnet || !A) return; rechnet = true;
  try {
    while (schlange.size) {
      const [k, l] = schlange.entries().next().value;
      try { let b = await hole('bilder', k); if (!b) { await new Promise((r) => setTimeout(r, 30)); const d = await dreiAlle(l); b = A.bild(d, 260, 480, { cx: .5, cy: .5, h: .97 }); await lege('bilder', k, b); } bilder.set(k, b); }
      catch (e) { console.warn('Vorschau:', e); ersatz.add(k); bilder.set(k, bildVon(l[0])); }
      schlange.delete(k); for (const i of app.querySelectorAll('img[data-bild]')) if (i.dataset.bild === k) i.src = bilder.get(k);
    }
  } finally { rechnet = false; }
}
const vorschauImg = (l, kl = '') => { const s = vorschau(l); return `<img class="${kl}" data-bild="${esc(bildName(l))}" src="${s}" alt="">`; };
const outfitTeile = (o) => kleiderVon(o.an);
// Grosse Bilder für den Vergleich, gleicher Winkel und Ausschnitt wie die Vorschau. Nacheinander gerechnet, die letzten bleiben im Speicher.
const grosse = new Map(); let kette = Promise.resolve();
function grossBild(l, hinten) {
  const k = bildName(l) + (hinten ? '|h' : '|v'); let p = grosse.get(k); if (p) return p;
  p = kette.then(async () => A.bild(await dreiAlle(l), 650, 1200, { cx: .5, cy: .5, h: .97 }, hinten ? Math.PI - .35 : -.35)); kette = p.catch(() => {}); p.catch(() => grosse.delete(k));
  grosse.set(k, p); if (grosse.size > 14) grosse.delete(grosse.keys().next().value); return p;
}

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
      fortschritt = 'Wird abgeglichen …'; standZeigen(); await abgleichen(); const r = await fotosHolen(); letzterSync = Date.now(); for (const k of ersatz) bilder.delete(k); ersatz.clear();
      an = sauber(an); zeichnen(); ankleiden(); aufraeumen();
      if (r.fehler) melde(r.fehler === 1 ? '1 Foto konnte nicht gelesen werden' : r.fehler + ' Fotos konnten nicht gelesen werden');
      else if (laut) melde(vorschlaege().length ? (vorschlaege().length === 1 ? '1 neues Teil gefunden' : vorschlaege().length + ' neue Teile gefunden') : 'Alles aktuell');
    } catch (e) { stoerung(e); } finally { ganzer = null; fortschritt = ''; standZeigen(); }
  })();
}
// Vorschaubilder löschen, die zu keinem Outfit mehr gehören
async function aufraeumen() { try { const da = new Set([...outfits().map((o) => bildName(outfitTeile(o))), ...teile().map((t) => bildName([t])), ...[...tragStand().tage.values()].flat().map((x) => bildName(eintragTeile(x)))]); for (const k of await schluessel('bilder')) if (!da.has(k)) await loesche('bilder', k); } catch { /* nächstes Mal */ } }

// ── Bausteine ──
let tab = 'anziehen', kat = 'Outfits', filter = { outfits: { anl: [], kats: [], zeit: [] }, schrank: { anl: [], kats: [], zeit: [] } }, breit = false, form = null, bereit = false;
// Filter: innerhalb von Kategorien und Anlässen genügt ein Treffer, beides zusammen muss passen
const gewaehlt = (b) => ({ kats: kats().filter((k) => filter[b].kats.includes(k.id)), anl: anlaesse().filter((a) => filter[b].anl.includes(a.id)) }), anzahl = (b) => { const g = gewaehlt(b); return g.kats.length + g.anl.length + filter[b].zeit.length; };
const ok = (x, b) => { const g = gewaehlt(b), z = filter[b].zeit; return (!z.length || z.some((y) => x.zeiten?.includes(y))) && (!g.kats.length || g.kats.some((k) => k.id === x.kat)) && (!g.anl.length || g.anl.some((a) => x.tags.includes(a.id))); }, tg = (x) => { const l = tagsVon(x); return l.length ? `<span class="anlaesse">${l.map((a) => `<i class="anlass${farbKl(a)}"${farbStil(a)}>${esc(a.name)}</i>`).join('')}</span>` : 'Ohne Anlass'; }, B = (a, v, inn, kl = '', w = '') => `<button type="button" class="${kl}" data-a="${a}" data-v="${esc(v)}" ${w}>${inn}</button>`, P = (x) => `aria-pressed="${!!x}"`;
// Hinweis oben, auf Wunsch mit «Rückgängig»
let uhr, rueck = null; const melde = (t, f = null, wort = 'Rückgängig') => { const h = $('#hinweis'); rueck = f; h.textContent = t; if (f) h.insertAdjacentHTML('beforeend', B('zurueck', '', wort)); h.classList.toggle('klickbar', !!f); h.classList.add('an'); clearTimeout(uhr); uhr = setTimeout(() => h.classList.remove('an'), f ? 6000 : Math.max(1500, t.length * 65)); };
const stand = () => fortschritt ? ['laeuft', fortschritt] : !drive.verbunden() ? ['aus', offen ? 'Nicht verbunden, Änderungen nur auf diesem Gerät. Mit Google verbinden' : 'Nicht verbunden. Mit Google verbinden'] : offen ? ['laeuft', 'Wird gespeichert'] : ['an', 'Alles gespeichert. Neu abgleichen'];
const wolke = () => { const [k, t] = stand(); return B('wolke', '', I.wolke + '<i></i>', 'rund wolke ' + k, `aria-label="${esc(t)}" title="${esc(t)}"`); };
function standZeigen() { const [k, t] = stand(); for (const w of ui.querySelectorAll('.wolke')) { w.className = 'rund wolke ' + k; w.ariaLabel = w.title = t; } const f = $('#fortschritt'); f.textContent = fortschritt; f.classList.toggle('an', !!fortschritt && !fotos.size); } // Text nur beim allerersten Laden, sonst pulsiert der Punkt an der Wolke
const leiste = () => `<nav class="leiste glas" aria-label="Bereiche"><i class="gleiter"></i>${TABS.map(([v, n]) => B('tab', v, `${I[v]}<span>${n}</span>`, '', `aria-label="${n}"`)).join('')}</nav>`;
// Wie in FitTrack gleitet die gefüllte Pille per CSS an die Stelle --i: beim Wischen ab der Hälfte, beim Antippen sofort.
// Wurde die Leiste neu gezeichnet (Laptop), startet sie an der alten Stelle.
let leisteAlt = null, leisteI = 0;
function leisteMarkieren() {
  const l = $('.leiste', ui), i = NR(tab); if (!l) return; if (l !== leisteAlt) { l.style.setProperty('--i', leisteAlt ? leisteI : i); if (leisteAlt) l.firstElementChild.getBoundingClientRect(); leisteAlt = l; }
  l.style.setProperty('--i', i); leisteI = i; for (const b of l.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === tab);
}
const filterKnopf = (b) => { const n = anzahl(b); return B('filter', b, I.filter + (n ? `<em>${n}</em>` : ''), 'rund' + (n || sorte[b] ? ' aktiv' : ''), `aria-label="${n ? 'Filter, ' + n + ' aktiv' : 'Filtern'}"`); }, einstKnopf = () => B('einst', '', I.rad, 'rund', 'aria-label="Einstellungen"');
const nichts = (b) => `<p class="satz">Nichts passt zu diesem Filter.</p>${B('fleer', b, 'Filter zurücksetzen', 'neben')}`;
const lookName = () => jetzt()?.name || (Object.keys(sauber(an)).length ? 'Neue Kombination' : 'Kleiderschrank'), rueckKnopf = () => {
  const zurueck = verlauf.some(anders), etwas = Object.keys(sauber(an)).length > 0, da = etwas && istGetragen(heute(), ''); if (!zurueck && !etwas) return '';
  return `<div class="ueber">${zurueck ? B('vorher', '', I.zurueck + (breit || !etwas ? 'Rückgängig' : ''), 'leeren glas' + (breit || !etwas ? '' : ' nursymbol'), 'aria-label="Rückgängig"') : ''}${etwas ? B('heute', '', da ? I.haken + 'Getragen' : 'Heute getragen', 'leeren glas trugknopf' + (da ? ' da' : ''), `aria-label="${da ? 'Heute getragen, Eintrag entfernen' : 'Als heute getragen eintragen'}" ${P(da)}`) : ''}</div>`; };
// Horizontaler Reiter mit Liste
const schichtKnopf = () => { const n = schichten(an).length; return n ? B('schichten', '', I.schichten + (n > 1 ? `<em>${n}</em>` : ''), 'rund', `aria-label="Schichten, ${n} am Oberkörper"`) : ''; };
const balken = () => `<div class="balken reihe glas"><i class="feld"></i>${[{ id: 'Outfits', name: 'Outfits' }, ...kats()].map((k) => B('kat', k.id, esc(k.name), '', P(kat === k.id))).join('')}</div>`;
function auswahl() {
  if (kat !== 'Outfits' && !kats().some((k) => k.id === kat)) kat = 'Outfits';
  const o = kat === 'Outfits', l = o ? outfits() : teile().filter((t) => t.kat === kat), da = (x) => o ? gleich(x.an, an) : traegt(x.id), at = l.findIndex(da), v = vorschlaege().length;
  const html = l.map((x) => B(o ? 'outfit' : 'tragen', x.id, `<span>${esc(x.name)}</span>${o ? vorschauImg(outfitTeile(x)) : `<img src="${bildVon(x)}" alt="">`}`, '', P(o ? x === l[at] : da(x)))).join('') + (!o && l.length ? B('leer', kat, '<span>Nichts</span>', '', P(at < 0)) : '');
  const leer = v && !teile().length ? `<p>${v === 1 ? 'Ein neues Teil wartet' : v + ' neue Teile warten'} im Schrank.</p>${B('tab', 'schrank', '<span>Jetzt einordnen</span>')}` : o ? '<p>Noch keine Outfits. Zieh etwas an und tippe auf «Speichern».</p>' : `<p>Noch nichts in «${esc(katName(kat))}».</p>`;
  return { akt: l[at], o, html: `<div class="liste glas scroll">${l.length ? `${html}<p>${at < 0 ? '–' : at + 1} / ${l.length}</p>` : leer}</div>` };
}
// Vergleich: vWahl sammelt zwei Outfits, vgl ist die offene Vergleichsseite
let vWahl = null, vgl = null; const vListe = () => outfits().filter((o) => Object.keys(sauber(o.an)).length);
const vKnopf = () => vListe().length > 1 ? B('vstart', '', I.vergleich, 'rund', 'aria-label="Outfits vergleichen"') : '', outfitKnoepfe = () => vWahl ? B('vab', '', 'Abbrechen', 'kopfsichern') : vKnopf() + filterKnopf('outfits');
const vLos = () => vWahl ? `<div class="vunten">${B('vlos', '', 'Vergleichen', 'haupt', vWahl.length < 2 ? 'disabled' : '')}</div>` : '';
const vGitter = () => { const l = vListe().filter((o) => ok(o, 'outfits') || vWahl.includes(o.id)); return `<h3>${vWahl.length === 2 ? 'Bereit zum Vergleichen' : vWahl.length ? 'Noch ein Outfit antippen' : 'Zwei Outfits antippen'}</h3><div class="gitter">${l.map((o) => { const n = vWahl.indexOf(o.id) + 1; return `<div class="karte glas${n ? ' an' : ''}">${B('vwahl', o.id, `${vorschauImg(outfitTeile(o), 'bild')}<b>${esc(o.name)}</b><span>${tg(o)}</span><i class="vnr">${n || ''}</i>`, 'wahl', P(!!n))}</div>`; }).join('')}</div>`; };
const outfitGitter = () => { if (vWahl) return vGitter(); const l = sortiert(outfits().filter((o) => ok(o, 'outfits')), 'outfits'); return l.length ? `<div class="gitter">${l.map((o) => `<div class="karte glas${gleich(o.an, an) ? ' an' : ''}">${B('outfit', o.id, `${vorschauImg(outfitTeile(o), 'bild')}<b>${esc(o.name)}</b>${oft(outfitTage(o))}<span>${tg(o)}</span>`, 'wahl', P(gleich(o.an, an)))}${B('aendern', o.id, I.mehr, 'mehr', `aria-label="${esc(o.name)} bearbeiten"`)}</div>`).join('')}</div>` : anzahl('outfits') ? nichts('outfits') : '<p class=\"satz\">Noch keine Outfits. Zieh im Tab «Anziehen» etwas an und speichere es.</p>'; };
const neuListe = () => { const v = vorschlaege(); return !v.length || anzahl('schrank') ? '' : `<h3>${v.length === 1 ? '1 neues Teil' : v.length + ' neue Teile'}</h3><div class="gruppe glas">${v.map(([a, b]) => B('neu', a.id, `<img src="${a.klein}" alt=""><b>${esc(schoenerName(a.name) || einzahl(katFuer(a.form.kat)))}</b><span>${b ? 'Vorne und hinten' : 'Nur ein Foto'}</span>`, 'teil')).join('')}${v.length > 1 ? B('alleNeu', '', 'Alle übernehmen', 'haupt breitknopf') : ''}</div>`; };
const schrankListe = () => { const l = sortiert(teile(), 'schrank'), g = kats().map(({ id: k, name }) => { const q = l.filter((t) => t.kat === k && ok(t, 'schrank')); return q.length ? `<h3>${esc(name)}</h3><div class="gruppe glas">${q.map((t) => B('teil', t.id, `<img src="${bildVon(t)}" alt=""><b>${esc(t.name)}</b>${oft(teilTage(t.id))}${zeitText(t) ? `<small class="oft">${zeitText(t)}</small>` : ''}<span>${tg(t)}</span>`, 'teil', P(traegt(t.id)))).join('')}</div>` : ''; }).join(''); return neuListe() + (g || (anzahl('schrank') ? nichts('schrank') : vorschlaege().length ? '' : '<p class=\"satz\">Lege Fotos in Google Drive in den Ordner «Kleiderschrank» und tippe dann oben auf die Wolke.</p>')); };

function seite() {
  if (!fotos.size && !drive.verbunden()) return `<div class="willkommen"><section class="glas"><h1>Kleiderschrank</h1><p>Verbinde dich mit Google, damit deine Fotos aus dem Drive-Ordner «Kleiderschrank» erscheinen. Die App liest sie nur und verändert sie nie.</p>${B('wolke', '', 'Mit Google verbinden', 'haupt')}</section></div>`;
  if (breit) {
    const etwas = Object.keys(sauber(an)).length > 0;
    const kopf = `<header class="kopf"><h1>Kleiderschrank</h1>${leiste()}${tab === 'anziehen' ? schichtKnopf() : tab === 'outfits' ? outfitKnoepfe() : tab === 'schrank' ? filterKnopf(tab) : ''}${tab === 'schrank' ? einstKnopf() : ''}${wolke()}</header>`;
    if (tab === 'kalender') return `${kopf}<div class="mitte voll">${rest(tab)}</div>`;
    if (tab !== 'anziehen') return `${kopf}<div class="mitte"><div class="buehne"></div><div class="weit">${rest(tab)}</div></div>`;
    const j = jetzt();
    return `${kopf}${balken()}<div class="mitte">${auswahl().html}<div class="buehne">${rueckKnopf()}</div>${etwas ? `<aside class="trag glas scroll"><h2>${esc(lookName())}</h2><p>${j ? tg(j) : 'Noch nicht gespeichert'}</p>${j ? oft(outfitTage(j)) : ''}${kleiderVon(an).map((t) => B('teil', t.id, `<img src="${bildVon(t)}" alt=""><div><b>${esc(t.name)}</b><span>${tg(t)}</span></div>`, 'zeile')).join('')}<div class="knoepfe">${j ? B('aendern', j.id, 'Bearbeiten', 'haupt') : B('speichern', '', 'Outfit speichern', 'haupt')}</div></aside>` : '<div class="freiraum"></div>'}</div>`;
  }
  return null; // Handy: vier Seiten nebeneinander, siehe handySeite
}
const rest = (b) => b === 'kalender' ? kalSeite() : `<div class="inhalt scroll">${b === 'outfits' ? outfitGitter() : schrankListe()}</div>${b === 'outfits' ? vLos() : ''}`;
// Kopfzeile wie in FitTrack: Symbol des Tabs links, Knöpfe rechts in jedem Tab an derselben Stelle
const kopf = (b, knoepfe) => `<header class="kopf"><h1>${I[b]}<span class="nur-vorlesen">${TABS[NR(b)][1]}</span></h1>${knoepfe}${wolke()}</header>`;
function handySeite(b) {
  if (b !== 'anziehen') return `${kopf(b, b === 'outfits' ? outfitKnoepfe() : b === 'schrank' ? filterKnopf(b) + einstKnopf() : '')}${rest(b)}`;
  const { html } = auswahl(), etwas = Object.keys(sauber(an)).length > 0;
  return `${kopf(b, (etwas && !jetzt() ? B('speichern', '', 'Speichern', 'kopfsichern') : '') + schichtKnopf())}${balken()}<div class="mitte">${html}<div class="buehne"><div class="griff"></div>${rueckKnopf()}</div></div>`;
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
// Stofffarben: Jeansblau, Weinrot, Olivgrün, Cognac. Je dunkel und hell, dieselben wie --v1 und --v2 in style.css.
const SEIDE = { anziehen: [[27, 47, 82], [91, 131, 184]], outfits: [[74, 15, 38], [178, 58, 88]], schrank: [[38, 53, 31], [125, 143, 78]], kalender: [[90, 42, 14], [201, 119, 47]] }, FARBEN = Object.fromEntries(Object.entries(SEIDE).map(([k, [f]]) => [k, f])), NR = (n) => TABS.findIndex(([v]) => v === n);
let tabs = null, wischt = false, finger = false, nachholen = false, fahrt = 0, ruheUhr;
const stoff = stoffStarten($('#stoff canvas'), TABS.map(([v]) => SEIDE[v]), () => einstOffen || !!vgl); if (!stoff) $('#stoff canvas').remove();
function hintergrund(p) {
  p = Math.max(0, Math.min(TABS.length - 1, p)); stoff?.stelle(p); const i = Math.floor(p), j = Math.ceil(p), t = p - i, a = $('#ha'), b = $('#hb'), va = TABS[i][0], vb = TABS[j][0];
  if (a.dataset.tab !== va) a.dataset.tab = va; if (b.dataset.tab !== vb) b.dataset.tab = vb; b.style.opacity = t;
  const f = `rgb(${FARBEN[va].map((x, k) => Math.round(x + (FARBEN[vb][k] - x) * t)).join(',')})`;
  if (app.classList.contains('festbalken') || app.classList.contains('streifen')) { document.documentElement.style.backgroundColor = ''; $('meta[name=theme-color]').content = RAND; }
  else if (document.documentElement.style.backgroundColor !== f) { document.documentElement.style.backgroundColor = f; $('meta[name=theme-color]').content = f; }
}
function tabSetzen(v) { tab = v; if (vWahl && v !== 'outfits') { vWahl = null; zeichnen(); } app.dataset.tab = v; leisteMarkieren(); for (const s of tabs?.children || []) s.inert = s.dataset.tab !== v; minimieren(true); }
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
  tabs.addEventListener('scroll', () => { if (!tabs) return; if (Math.abs(tabs.scrollLeft - NR(tab) * tabs.clientWidth) > 1 && !fahrt) wischt = true; ruhe(); if (dran) return; dran = true; requestAnimationFrame(() => { dran = false; gewischt(); }); }, { passive: true });
  tabs.addEventListener('touchstart', () => { finger = true; }, { passive: true }); for (const n of ['touchend', 'touchcancel']) tabs.addEventListener(n, (e) => { finger = e.touches.length > 0; }, { passive: true });
}

// ── Zeichnen ──
// Setzt nur neu, was sich geändert hat, und behält dabei die Scrollposition.
function fuelle(el, html) {
  if (el.altesHtml === html) return; const merk = [...el.querySelectorAll('.reihe,.scroll')].map((e) => [e.className, e.scrollLeft, e.scrollTop]);
  el.innerHTML = html; el.altesHtml = html;
  for (const e of el.querySelectorAll('.reihe,.scroll')) { const m = merk.find((x) => x[0] === e.className); if (m) { e.scrollLeft = m[1]; e.scrollTop = m[2]; } }
  // Der gewählte Eintrag bleibt in seitlich scrollbaren Reihen sichtbar
  for (const e of el.querySelectorAll('.reihe')) { const g = e.querySelector('[aria-pressed=true]'); if (!g) continue; const q = g.getBoundingClientRect(), p = e.getBoundingClientRect(); const d = q.right > p.right - 4 ? q.right - p.right + 24 : q.left < p.left ? q.left - p.left - 24 : 0; if (d) e.scrollBy({ left: d, behavior: e.matches('.balken') ? 'smooth' : 'auto' }); }
}
// Das weisse Feld der Kategorienleiste gleitet zur gewählten Kategorie. Die Leiste wird dabei neu gezeichnet, darum startet
// das neue Feld dort, wo das alte gerade stand, auch mitten in einer Bewegung.
let feldKat = '', feldBis = 0;
const feldStand = () => { const f = $('.feld', ui), b = f?.parentElement; if (!f) return null; const q = f.getBoundingClientRect(); return { f, l: q.left - b.getBoundingClientRect().left - b.clientLeft + b.scrollLeft, w: q.width }; };
function feldSetzen(vor) {
  const f = $('.feld', ui), g = f?.parentElement.querySelector('[aria-pressed=true]'); if (!g) return;
  const l = g.offsetLeft, w = g.offsetWidth, neu = feldKat !== kat, jetzt = performance.now(); f.style.left = l + 'px'; f.style.width = w + 'px'; feldKat = kat;
  if (!vor?.w || !(neu || (vor.f !== f && jetzt < feldBis)) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if (neu) feldBis = jetzt + 300; for (const a of f.getAnimations()) a.cancel();
  f.animate([{ left: vor.l + 'px', width: vor.w + 'px' }, { left: l + 'px', width: w + 'px' }], { duration: Math.max(60, feldBis - jetzt), easing: neu ? 'cubic-bezier(.4,0,.2,1)' : 'ease-out' });
}
let gezeichnet = '';
function zeichnen() {
  if (gezeichnet && gezeichnet !== heute() && kal.tag === gezeichnet) kal.tag = heute();
  if (wischt) { nachholen = true; return; } nachholen = false; // nie unter dem wischenden Finger neu zeichnen
  const fok = document.activeElement?.dataset?.a ? [document.activeElement.dataset.a, document.activeElement.dataset.v] : null;
  const feldVor = feldStand(); breit = app.clientWidth >= 820; app.classList.toggle('breit', breit); app.dataset.tab = tab;
  if (!bereit) return;
  const ganz = seite();
  if (ganz !== null) { if (tabs) { app.prepend($('#gl')); tabs = null; ui.innerHTML = ''; ui.altesHtml = null; } fuelle(ui, ganz); hintergrund(NR(tab)); }
  else {
    if (!tabs) { ui.altesHtml = null; tabsBauen(); }
    for (const s of tabs.children) { fuelle($('.innen', s), handySeite(s.dataset.tab)); s.inert = s.dataset.tab !== tab; } fuelle($('#unten'), leiste());
    if (!fahrt) { const z = NR(tab) * tabs.clientWidth; if (Math.abs(tabs.scrollLeft - z) > 1) tabs.scrollLeft = z; hintergrund(NR(tab)); }
  }
  if (fok && !document.activeElement?.dataset?.a) [...ui.querySelectorAll('button')].find((b) => b.dataset.a === fok[0] && b.dataset.v === fok[1] && !b.closest('[inert]'))?.focus({ preventScroll: true });
  app.classList.toggle('waehlt', !!vWahl); if (vgl && !vgl.paar.every((id) => vListe().some((o) => o.id === id))) { vgl = null; vglZeigen(); }
  leisteMarkieren(); feldSetzen(feldVor); lage(); standZeigen(); gezeichnet = heute(); if (einstOffen && !/INPUT/.test(document.activeElement?.tagName)) einstZeigen();
}
function lage() {
  const b = $('.buehne', ui); A.zeigen(!!b); if (!b) return;
  const W = app.clientWidth, H = app.clientHeight, p = (tabs?.firstElementChild || app).getBoundingClientRect(), r = b.getBoundingClientRect(), x = r.left - p.left, y = r.top - p.top, w = r.width, h = r.height;
  // Am Handy nutzt der Avatar die Breite bis fast an den Bildschirmrand
  const oben = tab === 'anziehen' || !breit ? 58 : 0, pf = Math.min(h - 6 - oben, breit ? w / .58 : (w + 8) / .47), cx = (x + w / 2 + (breit ? 0 : 3)) / W, cy = (y + h - 6 - pf / 2 - (h - 6 - oben - pf) * (breit ? .5 : .35)) / H;
  A.buehne(W, H, { cx, cy, h: pf / H });
  const l = $('.ueber', b); if (l) { l.style.left = cx * W - x + 'px'; l.style.top = cy * H - y - pf / 2 - 56 + 'px'; }
  // Nur auf der Figur selbst wird gedreht, daneben lässt sich der Tab wischen
  const g = $('.griff', b); if (g) { const gw = pf * .32; g.style.cssText = `left:${cx * W - x - gw / 2}px;width:${gw}px;top:${cy * H - y - pf / 2}px;height:${pf}px`; }
}

// ── Blätter ──
const chips = (l, ist, akt) => `<div class="chips">${l.map((x) => B(akt, x.id, esc(x.name), 'chip' + farbKl(x), P(ist(x.id)) + farbStil(x))).join('')}</div>`, tagWahl = (ist, akt) => anlaesse().length ? `<h3>Anlässe</h3>${chips(anlaesse(), ist, akt)}` : ''; // neue Anlässe nur in den Einstellungen
const tageListe = (l) => `<h3>Getragen</h3><div class="tage"><b>${oftText(l)}</b>${l.slice(0, 12).map((d) => B('ktag', d, datumKurz(d), 'tagpille', `aria-label="${datumLang(d)} im Kalender zeigen"`)).join('')}${l.length > 12 ? `<span>und ${l.length - 12} weitere</span>` : ''}</div>`;
// Grossansicht über dem Blatt: Vorder- und Rückseite wie eine Karte, antippen oder ziehen dreht sie um. Sie bleibt beim
// Neuzeichnen des Blatts stehen, solange die Fotos dieselben sind. Zuerst das kleine Bild, dann das scharfe vom Gerät.
const grossKey = (t) => [t.vorne, t.hinten].join('|');
function grossBauen(t) {
  const g = document.createElement('div'); g.className = 'gross'; g.dataset.key = grossKey(t);
  g.innerHTML = `<div class="wende">${[t.vorne, t.hinten].filter(Boolean).map((id, i) => `<img class="${i ? 'hinten' : 'vorne'}" src="${fotos.get(id)?.klein || LEER}" alt="${i ? 'Rückseite' : 'Vorderseite'}" draggable="false">`).join('')}</div>${t.hinten ? `<div class="seiten glas">${B('seite', 'vorne', 'Vorne')}${B('seite', 'hinten', 'Hinten')}</div>` : ''}${B('zu', '', I.zu, 'rund', 'aria-label="Schliessen"')}`;
  [t.vorne, t.hinten].filter(Boolean).forEach(async (id, i) => { try { const x = await hole('pixel', id); if (!x) return; const u = URL.createObjectURL(new Blob([x], { type: 'image/png' })), b = new Image(); b.src = u; await b.decode(); const ziel = g.querySelectorAll('img')[i]; ziel.onload = () => URL.revokeObjectURL(u); ziel.src = u; } catch (e) { console.warn('Grossansicht:', e); } });
  return g;
}
let wendung = 0; // Grad, wächst beim Weiterdrehen in dieselbe Richtung
const wenden = (grad, weich = true) => { const w = $('.wende', blatt); if (!w) return; w.style.transition = weich ? '' : 'none'; w.style.transform = `perspective(1400px) rotateY(${grad}deg)`; };
function seiteZeigen() { const h = Math.abs(Math.round(wendung / 180)) % 2 === 1; for (const b of blatt.querySelectorAll('.seiten button')) b.setAttribute('aria-pressed', (b.dataset.v === 'hinten') === h); wenden(wendung); }
function zeigeBlatt() {
  blatt.classList.toggle('an', !!form); blatt.classList.toggle('mitgross', form?.art === 'teil'); if (!form) { blatt.innerHTML = ''; return; }
  const zu = B('zu', '', I.zu, 'rund', 'aria-label="Schliessen"'); let h;
  if (form.art === 'teil') {
    const t = form.t, frei = [...freieFotos(), fotos.get(form.alt?.hinten), fotos.get(form.alt?.vorne)].filter(Boolean).filter((f) => f.id !== t.vorne && f.id !== t.hinten);
    h = `<input id="tname" aria-label="Name des Teils" placeholder="Name, z. B. Basic-Tee" maxlength="60" value="${esc(t.name)}" autocomplete="off">
      <h3>Kategorie</h3>${chips(kats(), (x) => t.kat === x, 'fkat')}${platz(t.kat) === 'oben' ? `<h3>Vorderseite</h3><div class="chips">${[['', 'Bleibt zu'], ['foto', 'Offen fotografiert'], ['mitte', 'Zu, lässt sich öffnen']].map(([v, n]) => B('foffen', v, n, 'chip', P((t.offen?.art || '') === v))).join('')}${t.offen?.art === 'foto' ? B('oeffnung', '', 'Öffnung anpassen', 'chip') : ''}</div>` : ''}${tagWahl((x) => t.tags.includes(x), 'ftag')}<h3>Jahreszeiten</h3>${chips(ZEITEN, (x) => !!t.zeiten?.includes(x), 'fzeit')}${form.id ? tageListe(teilTage(form.id)) : ''}
      ${t.hinten ? `<h3>Fotos</h3><div class="chips">${B('tausch', '', 'Vorne und hinten tauschen', 'chip')}${B('hinten', '', 'Rückseite entfernen', 'chip')}</div>` : frei.length ? `<h3>Rückseite wählen</h3><div class="reihe wahlreihe">${frei.map((f) => B('hinten', f.id, `<img src="${f.klein}" alt="${esc(f.name)}">`)).join('')}</div>` : ''}
      ${form.id && !traegt(form.id) ? B('anzieh', form.id, 'Anziehen', 'neben') : ''}
      <div class="knoepfe fest">${!form.id ? B('aufnehmen', '', 'In den Schrank', 'haupt') : form.sicher ? B('behalten', '', 'Nicht löschen', 'neben') + B('loesen', '', 'Wirklich löschen', 'neben loeschrot') : B('loesen', '', 'Löschen', 'neben loeschrot') + B('abbrechen', '', 'Abbrechen', 'neben') + B('tsichern', '', 'Speichern', 'haupt')}</div>`;
  } else if (form.art === 'filter') {
    const b = form.tab, f = filter[b], n = (b === 'schrank' ? teile() : outfits()).filter((x) => ok(x, b)).length, was = b === 'schrank' ? (n === 1 ? 'Teil' : 'Teile') : n === 1 ? 'Outfit' : 'Outfits';
    h = `<div class="btitel"><h2>${b === 'schrank' ? 'Kleider filtern' : 'Outfits filtern'}</h2>${zu}</div>${b === 'schrank' ? `<h3>Kategorien</h3>${chips(kats(), (x) => f.kats.includes(x), 'fkats')}` : ''}${tagWahl((x) => f.anl.includes(x), 'fanl')}${b === 'schrank' ? `<h3>Jahreszeiten</h3>${chips(ZEITEN, (x) => f.zeit.includes(x), 'fzeiten')}` : ''}<h3>Sortieren</h3><div class="chips">${SORTEN.map(([v, n]) => B('sorte', v, n, 'chip', P((sorte[b] || '') === v))).join('')}</div><div class="knoepfe">${anzahl(b) || sorte[b] ? B('fleer', b, 'Zurücksetzen', 'neben') : ''}${B('zu', '', n ? `${n} ${was} anzeigen` : 'Nichts gefunden', 'haupt')}</div>`;
  } else if (form.art === 'schichten') {
    const l = schichten(an).reverse(), auf = aufListe(an), mehr = teile().filter((t) => platz(t.kat) === 'oben' && !l.includes(t.id));
    h = `<div class="btitel"><h2>Schichten</h2>${zu}</div>${l.length ? `<div class="schichten">${l.length > 1 ? '<span>Aussen</span>' : ''}${l.map((id, i) => { const t = T(id); return `<div class="kzeile"><img src="${bildVon(t)}" alt=""><div><b>${esc(t.name)}</b>${klappbar(id) ? B('sauf', id, auf.includes(id) ? 'Offen' : 'Zu', 'tagpille', `aria-label="${esc(t.name)} ${auf.includes(id) ? 'schliessen' : 'öffnen'}"`) : ''}</div>${i ? B('shoch', id, I.hoch, 'eknopf', `aria-label="${esc(t.name)} weiter nach aussen"`) : ''}${i < l.length - 1 ? B('srunter', id, I.runter, 'eknopf', `aria-label="${esc(t.name)} weiter nach innen"`) : ''}${B('sweg', id, I.zu, 'eknopf', `aria-label="${esc(t.name)} ausziehen"`)}</div>`; }).join('')}${l.length > 1 ? '<span>Innen</span>' : ''}</div>` : '<p>Der Avatar trägt nichts am Oberkörper.</p>'}${mehr.length && l.length < OBEN.length ? `<h3>Zusätzlich anziehen</h3><div class="reihe wahlreihe">${mehr.map((t) => B('sdazu', t.id, `<img src="${bildVon(t)}" alt="${esc(t.name)}">`)).join('')}</div>` : ''}${B('zu', '', 'Fertig', 'haupt')}`;
  } else if (form.art === 'oeffnung') {
    h = `<div class="btitel"><h2>Öffnung anpassen</h2>${zu}</div><p>Zieh die Punkte auf die Kanten der Jacke. Der helle Bereich dazwischen wird am Avatar ausgeschnitten.</p><div class="oebox" style="aspect-ratio:${form.b}/${form.h};width:min(100%,${(52 * form.b / form.h).toFixed(1)}vh)"><img src="${form.bild}" alt="" draggable="false"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path/></svg>${['l', 'r'].flatMap((s) => [0, 1, 2].map((i) => `<i data-p="${s}${i}"></i>`)).join('')}</div><div class="knoepfe">${B('oeneu', '', 'Neu vorschlagen', 'neben')}${B('oefertig', '', 'Übernehmen', 'haupt')}</div>`;
  } else if (form.art === 'wann') {
    const q = quelle(form.v); h = `<div class="btitel"><h2>Wann getragen?</h2>${zu}</div><p>${esc(q.name || eintragWas({ an: q.an, namen: {} }).join(', '))}</p><div class="chips">${[0, 1, 2, 3, 4, 5, 6].map((n) => { const d = vorTagen(n), da = istGetragen(d, form.v); return B('wtag', d, (da ? I.haken : '') + (n ? n === 1 ? 'Gestern' : tagDatum(d).toLocaleDateString('de-CH', { weekday: 'long' }) : 'Heute'), 'chip tagchip', P(da)); }).join('')}</div><h3>Anderes Datum</h3><div class="knoepfe datumzeile"><input id="wdatum" type="date" aria-label="Datum" max="${heute()}" value="${form.datum || vorTagen(7)}">${B('wdatum', '', 'Eintragen', 'haupt')}</div>`;
  } else if (form.art === 'dazu') {
    const akt = Object.keys(sauber(an)).length && !jetzt(); h = `<div class="btitel"><h2>${esc(datumLang(form.tag))}</h2>${zu}</div><p>Was hast du getragen?</p><div class="dazu">${akt ? B('dazu', '', `${vorschauImg(ZONEN.map((z) => T(an[z])))}<b>Aktuell am Avatar</b>`, '', P(istGetragen(form.tag, ''))) : ''}${vListe().map((o) => B('dazu', o.id, `${vorschauImg(outfitTeile(o))}<b>${esc(o.name)}</b>`, '', P(istGetragen(form.tag, o.id)))).join('') || (akt ? '' : '<p>Speichere zuerst ein Outfit oder zieh dem Avatar etwas an.</p>')}</div>`;
  } else h = `<div class="btitel"><h2>${form.id ? 'Outfit bearbeiten' : 'Outfit speichern'}</h2>${zu}</div><p>${kleiderVon(form.id ? daten.outfits[form.id].an : an).map((t) => esc(t.name)).join(', ')}</p><input id="oname" aria-label="Name des Outfits" placeholder="Name, z. B. Abendessen" maxlength="60" value="${esc(form.name)}" autocomplete="off">${tagWahl((x) => form.tags.includes(x), 'ftag')}${form.id ? `${tageListe(outfitTage({ ...daten.outfits[form.id], id: form.id }))}<div class="chips">${B('heute', form.id, (istGetragen(heute(), form.id) ? I.haken : '') + 'Heute getragen', 'chip tagchip', P(istGetragen(heute(), form.id)))}${B('wann', form.id, 'Anderer Tag', 'chip')}</div>` : ''}<div class="knoepfe">${form.id ? B('loeschen', form.id, form.sicher ? 'Wirklich löschen' : 'Löschen', 'neben') : ''}${B('sichern', '', 'Speichern', 'haupt')}</div>`;
  const alt = $('.gross', blatt); blatt.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${{ teil: 'Teil bearbeiten', filter: 'Filter', wann: 'Wann getragen', dazu: 'Outfit eintragen', schichten: 'Schichten', oeffnung: 'Öffnung anpassen' }[form.art] || 'Outfit speichern'}">${h}</section>`;
  if (form.art === 'oeffnung') return oeZeichnen(); if (form.art !== 'teil') return; const gleiche = alt?.dataset.key === grossKey(form.t); if (!gleiche) wendung = 0; blatt.prepend(gleiche ? alt : grossBauen(form.t)); seiteZeigen();
}
// Öffnung einer offen fotografierten Jacke: sechs ziehbare Punkte auf dem Foto
function oeZeichnen() {
  const f = linien(form, form.form), hoehen = HOEHEN(form.form), p = Array.from({ length: 31 }, (_, i) => hoehen[0] + (hoehen[2] - hoehen[0]) * i / 30), box = $('.oebox', blatt); if (!box) return;
  $('path', box).setAttribute('d', 'M' + [...p.map((y) => [f(y)[0], y]), ...p.reverse().map((y) => [f(y)[1], y])].map(([x, y]) => (x * 100).toFixed(2) + ' ' + (y * 100).toFixed(2)).join('L') + 'Z');
  for (const i of box.querySelectorAll('i')) { i.style.left = form[i.dataset.p[0]][i.dataset.p[1]] * 100 + '%'; i.style.top = hoehen[i.dataset.p[1]] * 100 + '%'; }
}
async function oeOeffnen() {
  const vor = form, t = form.t; try { const x = await hole('pixel', t.vorne); if (!x) throw new Error('Das Foto fehlt auf diesem Gerät. Bitte mit Google verbinden.'); const c = await alsBild(x); if (form !== vor) return; const v = oeffnungFinden(c), m = fotos.get(t.vorne).form; form = { art: 'oeffnung', vor, bild: c.toDataURL('image/png'), b: c.width, h: c.height, form: m, vorschlag: v, l: [...(t.offen.l || v.l)], r: [...(t.offen.r || v.r)] }; zeigeBlatt(); } catch (e) { melde(e.message); }
}
{ let p = null; const zieh = (e) => { const b = $('.oebox', blatt)?.getBoundingClientRect(); if (!b || form?.art !== 'oeffnung') return; const [s, i] = p; let x = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width - p[2])); x = s === 'l' ? Math.min(x, form.r[i] - .02) : Math.max(x, form.l[i] + .02); form[s][i] = Math.round(x * 1e4) / 1e4; oeZeichnen(); };
  blatt.addEventListener('pointerdown', (e) => { const box = e.isPrimary && e.target.closest('.oebox'); if (!box) return; const b = box.getBoundingClientRect(), hh = HOEHEN(form.form); let best = 60; for (const s of ['l', 'r']) for (const i of [0, 1, 2]) { const d = Math.hypot(e.clientX - b.left - form[s][i] * b.width, e.clientY - b.top - hh[i] * b.height); if (d < best) { best = d; p = [s, i, (e.clientX - b.left) / b.width - form[s][i]]; } } });
  addEventListener('pointermove', (e) => { if (p && e.isPrimary) zieh(e); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (!p || !e.isPrimary) return; p = null; }); }
// Gesten im Teil-Blatt: Bild seitlich ziehen oder antippen dreht um, nach unten wischen schliesst. Im Fenster darunter
// schliesst der Wisch nur, wenn es ganz oben steht, sonst wird normal gescrollt.
{ let g = null, uhrZu; // g: laufende Geste, achse 'x' dreht, 'y' schiebt das Blatt
  const schiebe = (y, weich) => { blatt.style.transition = weich ? 'transform .24s cubic-bezier(.3,.7,.2,1)' : 'none'; blatt.style.transform = y ? `translateY(${y}px)` : ''; };
  const beginn = (e, bild) => { g = { x: e.clientX, y: e.clientY, bild, achse: '', vy: 0, ly: e.clientY, lt: e.timeStamp }; };
  const weiter = (e) => {
    const dx = e.clientX - g.x, dy = e.clientY - g.y, dt = e.timeStamp - g.lt; if (dt > 0) { g.vy = (e.clientY - g.ly) / dt; g.ly = e.clientY; g.lt = e.timeStamp; }
    if (!g.achse && Math.hypot(dx, dy) > 8) g.achse = Math.abs(dx) >= Math.abs(dy) ? 'x' : dy > 0 ? 'y' : 'nichts';
    if (g.achse === 'y') schiebe(Math.max(0, dy)); else if (g.achse === 'x' && g.bild && form?.t?.hinten) wenden(wendung + dx * .6, false);
  };
  const ende = (e, abbruch) => {
    const { achse, bild, vy, x, y, lt } = g, dx = e.clientX - x, dy = e.clientY - y; g = null;
    if (achse === 'y') {
      if (abbruch || !(dy > 110 || (dy > 30 && vy > .5 && e.timeStamp - lt < 80))) return schiebe(0, true);
      document.activeElement?.blur?.(); schiebe(blatt.clientHeight, true); const f = form; clearTimeout(uhrZu);
      uhrZu = setTimeout(() => { schiebe(0); if (form === f) { schliessen(); zeichnen(); zeigeBlatt(); } }, 240); return;
    }
    if (!bild || !form?.t?.hinten) return; if (!abbruch) wendung += !achse ? 180 : achse === 'x' && Math.abs(dx) > 40 ? Math.sign(dx) * 180 : 0; seiteZeigen();
  };
  blatt.addEventListener('pointerdown', (e) => { if (!g && e.isPrimary && form?.art === 'teil' && e.target.closest('.gross') && !e.target.closest('button')) beginn(e, true); });
  addEventListener('pointermove', (e) => { if (g?.bild && e.isPrimary) weiter(e); });
  addEventListener('pointerup', (e) => { if (g?.bild && e.isPrimary) ende(e); });
  addEventListener('pointercancel', (e) => { if (g?.bild && e.isPrimary) ende(e, true); });
  const finger = (e) => ({ clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY, timeStamp: e.timeStamp });
  blatt.addEventListener('touchstart', (e) => { const s = e.target.closest('section'); if (!g && s && form?.art === 'teil' && e.touches.length === 1 && s.scrollTop <= 0) beginn(finger(e), false); }, { passive: true });
  blatt.addEventListener('touchmove', (e) => { if (!g || g.bild) return; weiter(finger(e)); if (g.achse === 'y') { if (e.cancelable) e.preventDefault(); } else if (g.achse) g = null; }, { passive: false });
  blatt.addEventListener('touchend', (e) => { if (g && !g.bild) ende(finger(e)); }); blatt.addEventListener('touchcancel', (e) => { if (g && !g.bild) ende(finger(e), true); }); }

// ── Einstellungen: Vollbildseite von rechts wie in FitTrack ──
// ── App-Version wie in FitTrack ──
// Die laufende Version steht als ?v= an app.js, die neueste in der index.html auf GitHub. Beim Aktualisieren werden zuerst
// alle neuen Dateien am Zwischenspeicher vorbei geholt, dann startet die App neu. Ohne Netz bleibt alles, wie es ist.
const VERSION = Number(new URL(import.meta.url).searchParams.get('v')) || 0; let versionStand = 'Auf GitHub: wird geprüft …', laedt = false;
const versionZeigen = (text, l = false) => { versionStand = text; laedt = l; const s = $('#vstand'), b = $('.vknopf'); if (s) s.textContent = text; if (b) { b.disabled = l; b.classList.toggle('dreht', l); } };
const holeNeu = async (u, cache) => { const r = await fetch(u, { cache, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error('Status ' + r.status); return r.text(); };
const neuesteVersion = async () => { const n = Number(/app\.js\?v=(\d+)/.exec(await holeNeu('./index.html?neu=' + Date.now(), 'no-store'))?.[1]); if (!n) throw new Error('Keine Version gefunden'); return n; };
const aufGithub = (n) => `Auf GitHub: Version ${n}`;
async function versionPruefen() { if (laedt) return; try { const n = await neuesteVersion(); if (!laedt) versionZeigen(aufGithub(n)); } catch { if (!laedt) versionZeigen('Auf GitHub: nicht erreichbar'); } }
async function aktualisieren() {
  if (laedt) return; versionZeigen('Neuester Stand wird geladen …', true);
  try {
    const n = await neuesteVersion(); if (n <= VERSION) { versionZeigen(aufGithub(n)); return melde('Du hast schon die neueste Version'); }
    await Promise.all(['app.js', 'avatar.js', 'stoff.js', 'foto.js', 'speicher.js', 'drive.js', 'style.css'].map((d) => holeNeu(`./${d}?v=${n}`, 'reload')));
    await Promise.all(['./', './index.html', './manifest.json'].map((d) => holeNeu(d, 'reload')));
    try { sessionStorage.setItem('ks_update', n); } catch { /* dann ohne Rückmeldung */ }
    location.reload();
  } catch (e) { console.warn('Aktualisieren:', e); versionZeigen('Aktualisieren hat nicht geklappt'); melde('GitHub ist nicht erreichbar. Bitte später nochmals versuchen.'); }
}
// Nach dem Neustart zurück in die Einstellungen und das Ergebnis zeigen
function updateErgebnis() {
  let n = 0; try { n = Number(sessionStorage.getItem('ks_update')); sessionStorage.removeItem('ks_update'); } catch { /* egal */ } if (!n) return;
  const da = VERSION >= n; versionStand = aufGithub(n); TUN.tab('schrank'); einstOffen = true; zeichnen(); einstZeigen(); $('.escroll').scrollTop = 0;
  melde(da ? `Aktualisiert auf Version ${VERSION}` : 'Die neue Version ist noch nicht angekommen. Versuche es in ein paar Minuten nochmals.');
}

// Vergleichsseite: Ansicht 'zwei' zeigt zwei Avatare, 'schieber' einen Avatar mit verschiebbarer Trennlinie
const vSeite = $('#vgl');
function vglZeigen() {
  vSeite.classList.toggle('an', !!vgl); vSeite.inert = !vgl; ui.inert = !!vgl || einstOffen; if (!vgl) return;
  const zwei = vgl.art === 'zwei', os = vgl.paar.map((id) => ({ ...daten.outfits[id], id })), bild = (o, i) => `<img data-g="${i}" src="${vgl.hinten ? LEER : vorschau(outfitTeile(o))}" alt="${esc(o.name)}, ${vgl.hinten ? 'hinten' : 'vorne'}" draggable="false">`;
  vSeite.innerHTML = `<div class="vinnen"><header><h2>Vergleich</h2>${B('vtausch', '', I.tausch, 'rund', 'aria-label="Seiten tauschen"')}${B('vzu', '', I.zu, 'rund', 'aria-label="Schliessen"')}</header>
    <div class="vnamen">${os.map((o, i) => `<div class="vname glas">${B('vnach', i + ':-1', I.l, '', 'aria-label="Voriges Outfit"')}<b>${esc(o.name)}</b>${B('vnach', i + ':1', I.r, '', 'aria-label="Nächstes Outfit"')}</div>`).join('')}</div>
    <div class="vbuehne ${vgl.art}">${zwei ? os.map((o, i) => `<div>${bild(o, i)}</div>`).join('') : `<div class="vl">${bild(os[0], 0)}</div><div class="vr">${bild(os[1], 1)}</div><div class="vlinie" role="slider" tabindex="0" aria-label="Trennlinie" aria-valuemin="0" aria-valuemax="100"><i>${I.griff}</i></div>`}</div>
    <footer><div class="vschalter glas">${B('vseite', '', 'Vorne', '', P(!vgl.hinten))}${B('vseite', 'h', 'Hinten', '', P(vgl.hinten))}</div><div class="vschalter glas">${B('vart', 'zwei', I.vergleich, '', 'aria-label="Zwei Avatare" ' + P(zwei))}${B('vart', 'schieber', I.schieber, '', 'aria-label="Ein Avatar mit Schieber" ' + P(!zwei))}</div></footer></div>`;
  vSchieben(vgl.x);
  os.forEach((o, i) => { const n = $(`[data-g="${i}"]`, vSeite); grossBild(outfitTeile(o).filter(Boolean), vgl.hinten).then((s) => { if (n.isConnected) n.src = s; }, (e) => { console.warn('Vergleich:', e); if (n.isConnected) n.src = vorschau(outfitTeile(o)); }); });
}
function vSchieben(x) { vgl.x = Math.max(6, Math.min(94, x)); $('.vbuehne', vSeite).style.setProperty('--x', vgl.x + '%'); $('.vlinie', vSeite)?.setAttribute('aria-valuenow', Math.round(vgl.x)); }
{ let x0 = null; const hin = (e) => { const r = $('.vbuehne', vSeite).getBoundingClientRect(); vSchieben((e.clientX - r.left) / r.width * 100); }; // zwei: seitlich wischen dreht beide, schieber: Linie folgt dem Finger
  vSeite.addEventListener('pointerdown', (e) => { if (!vgl || !e.isPrimary || !e.target.closest('.vbuehne')) return; x0 = e.clientX; if (vgl.art === 'schieber') hin(e); });
  addEventListener('pointermove', (e) => { if (x0 !== null && vgl?.art === 'schieber' && e.isPrimary) hin(e); });
  addEventListener('pointerup', (e) => { if (x0 === null || !e.isPrimary) return; const d = e.clientX - x0; x0 = null; if (vgl?.art === 'zwei' && Math.abs(d) > 40) { vgl.hinten = !vgl.hinten; vglZeigen(); } });
  addEventListener('pointercancel', () => { x0 = null; }); }

// ── Kalender ──
// Woche: jeder Tag mit Outfit und Teilen. Monat: ein Avatar je Tag, darunter der gewählte Tag. Jahr: zwölf kleine Monate, ein Tipp öffnet den Tag im Monat.
const KARTEN = [['woche', 'Woche'], ['monat', 'Monat'], ['jahr', 'Jahr']], WTAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], tagPlus = (s, n) => { const d = tagDatum(s); d.setDate(d.getDate() + n); return tagText(d); }, wtag = (s) => (tagDatum(s).getDay() + 6) % 7, montag = (s) => tagPlus(s, -wtag(s));
const kal = { art: KARTEN.some(([v]) => v === lies('ks_kalender', '')) ? lies('ks_kalender', '') : 'monat', tag: heute() };
const monatTage = (m) => Array.from({ length: new Date(+m.slice(0, 4), +m.slice(5), 0).getDate() }, (_, i) => `${m}-${String(i + 1).padStart(2, '0')}`), format = (s, o) => tagDatum(s).toLocaleDateString('de-CH', o);
const eintragZeile = (x) => { const o = eintragOutfit(x), was = eintragWas(x).join(', '), name = o?.name || x.name; return `<div class="kzeile">${vorschauImg(eintragTeile(x))}<div><b>${esc(name || was)}</b>${name ? `<span>${esc(was)}</span>` : ''}</div>${B('kweg', x.id, I.korb, 'eknopf', `aria-label="Eintrag ${esc(name || was)} entfernen"`)}</div>`; };
const eintragZahl = (l) => l.length ? l.length + (l.length > 1 ? ' Einträge' : ' Eintrag') : 'nichts eingetragen';
function kalSeite() {
  const { tage } = tragStand(), h = heute(), t = kal.tag, jahr = t.slice(0, 4), monat = t.slice(0, 7), mo = montag(t), so = tagPlus(mo, 6);
  const [titel, letzte] = kal.art === 'woche' ? [`${mo.slice(0, 7) === so.slice(0, 7) ? +mo.slice(8) + '.' : format(mo, { day: 'numeric', month: 'short', ...(mo.slice(0, 4) !== so.slice(0, 4) && { year: 'numeric' }) })} – ${format(so, { day: 'numeric', month: mo.slice(0, 7) === so.slice(0, 7) ? 'long' : 'short', year: 'numeric' })}`, so >= h] : kal.art === 'monat' ? [format(t, { month: 'long', year: 'numeric' }), monat >= h.slice(0, 7)] : [jahr, jahr >= h.slice(0, 4)];
  const was = { woche: ['Vorige Woche', 'Nächste Woche'], monat: ['Voriger Monat', 'Nächster Monat'], jahr: ['Voriges Jahr', 'Nächstes Jahr'] }[kal.art];
  const zelle = (d) => { const l = tage.get(d) || [], x = l.at(-1); return B('ktag', d, `<i>${+d.slice(8)}</i>${x ? vorschauImg(eintragTeile(x)) : ''}${l.length > 1 ? `<em>${l.length}</em>` : ''}`, 'ktag' + (d === h ? ' heute' : '') + (x ? ' voll' : ''), `aria-label="${+d.slice(8)}. ${format(d, { month: 'long' })}, ${eintragZahl(l)}" ${kal.art === 'monat' ? P(d === t) : ''} ${d > h ? 'disabled' : ''}`); };
  const gitter = (m) => WTAGE.map((x) => `<b>${x}</b>`).join('') + '<span></span>'.repeat(wtag(m + '-01')) + monatTage(m).map(zelle).join(''); let html;
  if (kal.art === 'woche') html = `<div class="kwoche">${Array.from({ length: 7 }, (_, i) => tagPlus(mo, i)).map((d) => { const l = tage.get(d) || []; return `<section class="kwtag glas${d === h ? ' heute' : ''}${d > h ? ' spaeter' : ''}"><h3><b>${WTAGE[wtag(d)]}</b><i>${+d.slice(8)}</i></h3><div>${l.map(eintragZeile).join('') || `<p>${d > h ? '' : 'Nichts eingetragen'}</p>`}</div>${d > h ? '' : B('kdazu', d, I.plus, 'eknopf', `aria-label="Outfit für ${esc(datumLang(d))} eintragen"`)}</section>`; }).join('')}</div>`;
  else if (kal.art === 'monat') { const l = tage.get(t) || []; html = `<div class="kspalten"><div class="kgitter glas">${gitter(monat)}</div><section class="kdetail glas"><h3>${esc(datumLang(t))}</h3>${l.map(eintragZeile).join('') || '<p>Nichts eingetragen</p>'}${B('kdazu', t, l.length ? 'Weiteres Outfit eintragen' : 'Outfit eintragen', 'haupt')}</section></div>`; }
  else html = `<div class="kjahr">${Array.from({ length: 12 }, (_, i) => `${jahr}-${String(i + 1).padStart(2, '0')}`).map((m) => `<section class="glas">${B('kmonat', m, format(m + '-01', { month: 'long' }), 'kname', m > h.slice(0, 7) ? 'disabled' : '')}<div class="kgitter klein">${gitter(m)}</div></section>`).join('')}</div>`;
  return `<div class="inhalt scroll kinhalt"><div class="kwahl glas" role="group" aria-label="Ansicht">${KARTEN.map(([v, n]) => B('kart', v, n, '', P(kal.art === v))).join('')}</div>
    <div class="kleiste"><h2>${esc(titel)}</h2>${letzte ? '' : B('kheute', '', 'Heute', 'kopfsichern')}${B('kblatt', '-1', I.l, 'rund', `aria-label="${was[0]}"`)}${B('kblatt', '1', I.r, 'rund', `aria-label="${was[1]}" ${letzte ? 'disabled' : ''}`)}</div>${html}</div>`;
}
// In einem anderen Monat ist der letzte eingetragene Tag gewählt, im laufenden der heutige
const kMonat = (m) => { const h = heute(); kal.tag = m >= h.slice(0, 7) ? h : [...tragStand().tage.keys()].filter((x) => x.startsWith(m)).sort().pop() || m + '-01'; };
function kBlatt(d) {
  const h = heute(), [j, m] = kal.tag.split('-').map(Number); if (kal.art === 'woche') { const n = tagPlus(kal.tag, 7 * d); if (montag(n) <= h) kal.tag = n > h ? h : n; }
  else if (kal.art === 'monat') { const n = tagText(new Date(j, m - 1 + d, 1, 12)).slice(0, 7); if (n <= h.slice(0, 7)) kMonat(n); } else if (j + d <= +h.slice(0, 4)) { const n = `${j + d}-${kal.tag.slice(5, 7)}`; kMonat(n > h.slice(0, 7) ? h.slice(0, 7) : n); }
}
const kArt = (v) => { kal.art = v; schreibe('ks_kalender', v); const s = $('.kinhalt', ui); if (s) s.scrollTop = 0; if (v === 'jahr') requestAnimationFrame(() => { const m = ui.querySelectorAll('.kjahr section')[+kal.tag.slice(5, 7) - 1], i = m?.closest('.kinhalt'); if (i) i.scrollTop += m.getBoundingClientRect().top - i.getBoundingClientRect().top - 8; }); };

const einst = $('#einst'); let einstOffen = false, sicher = '', neueStelle = 'oben', farbeOffen = '', korbOffen = false;
function einstZeigen() {
  einst.classList.toggle('an', einstOffen); einst.inert = !einstOffen; ui.inert = einstOffen; if (!einstOffen) { sicher = farbeOffen = ''; korbOffen = false; return; }
  const T0 = eintraege('teile'), O0 = eintraege('outfits'), zahl = (n, e, m) => n ? `${n} ${n === 1 ? e : m}` : '';
  const palette = (x) => `<div class="palette" role="group" aria-label="Farbe für ${esc(x.name)}">${[['', ['Keine Farbe', '']], ...Object.entries(FARBTOENE)].map(([n, [wort, f]]) => B('efwahl', n + ':' + x.id, '', 'ton' + (f ? '' : ' ohne'), `aria-label="${wort}" title="${wort}" ${P((x.farbe || '') === n)}${f ? ` style="--f:${f}"` : ''}`)).join('')}</div>`;
  const zeile = (k, x, i, unter) => `<div class="ezeile">${k === 'anl' ? B('efarbe', x.id, '<i></i>', 'farbknopf' + farbKl(x), `aria-label="Farbe für ${esc(x.name)}" aria-expanded="${farbeOffen === x.id}"${farbStil(x)}`) : ''}<label><input class="${farbKl(x)}"${farbStil(x)} data-k="${k}" data-id="${esc(x.id)}" value="${esc(x.name)}" maxlength="40" aria-label="Name" autocomplete="off" enterkeyhint="done"><small>${esc(unter)}</small></label>${sicher === k + ':' + x.id ? B('eweg', k + ':' + x.id, 'Löschen', 'rot') : `${i ? B('ehoch', k + ':' + x.id, I.hoch, 'eknopf', `aria-label="${esc(x.name)} nach oben"`) : ''}${B('eweg', k + ':' + x.id, I.korb, 'eknopf', `aria-label="${esc(x.name)} löschen"`)}`}</div>${k === 'anl' && farbeOffen === x.id ? palette(x) : ''}`;
  const neu = (k, wort) => `<form class="ezeile" data-neu="${k}"><input id="neu-${k}" placeholder="${wort}" aria-label="${wort}" maxlength="40" autocomplete="off" enterkeyhint="done"><button class="haupt">Hinzufügen</button></form>`;
  const K = korb(); if (!K.length) korbOffen = false;
  const fehlt = (o) => { const n = ZONEN.filter((z) => o.an[z] && !T(o.an[z])).length; return n ? `<br>${zahl(n, 'Teil fehlt', 'Teile fehlen')}` : ''; };
  const korbKarte = `<div class="ekarte"><button class="ezeile korbkopf" data-a="korb" data-v="" aria-expanded="${korbOffen}"${K.length ? '' : ' disabled'}><label><b>Papierkorb</b><small>${[zahl(K.filter((x) => x.k === 'teile').length, 'Kleidungsstück', 'Kleidungsstücke'), zahl(K.filter((x) => x.k === 'outfits').length, 'Outfit', 'Outfits')].filter(Boolean).join(', ') || `Leer. Gelöschtes bleibt ${KORBTAGE} Tage hier`}</small></label>${K.length ? I.links : ''}</button>${korbOffen ? K.map((t) => `<div class="ezeile korbzeile">${t.k === 'outfits' ? vorschauImg(outfitTeile(t)) : `<img src="${bildVon(t)}" alt="">`}<label><b>${esc(t.name)}</b><small>Gelöscht ${datumKurz(tagText(new Date(t.t)))}<br>Noch ${t.rest} ${t.rest === 1 ? 'Tag' : 'Tage'}${t.k === 'outfits' ? fehlt(t) : fotos.has(t.vorne) ? '' : '<br>Foto fehlt'}</small></label>${sicher === 'korb:' + t.v ? B('korbweg', t.v, 'Endgültig löschen', 'rot') : B('korbher', t.v, 'Zurückholen', 'korbher') + B('korbweg', t.v, I.zu, 'eknopf', `aria-label="${esc(t.name)} endgültig löschen"`)}</div>`).join('') + `<div class="ezeile korbfuss">${sicher === 'korb' ? B('korbnein', '', 'Abbrechen', 'korbher') + B('korbleer', '', K.length === 1 ? 'Endgültig löschen' : `Alle ${K.length} endgültig löschen`, 'rot') : B('korbleer', '', 'Papierkorb leeren', 'korbleer')}</div>` : ''}</div>`;
  fuelle(einst, `<div class="escroll scroll"><header>${B('ezu', '', I.links, 'eknopf', 'aria-label="Zurück"')}<h2>Einstellungen</h2></header>
    <div class="ekarte"><div class="ezeile"><label><b>Aktuell: Version ${VERSION || 'unbekannt'}</b><small id="vstand" role="status">${versionStand}</small></label>${B('aktualisieren', '', I.neu + 'Aktualisieren', 'haupt vknopf' + (laedt ? ' dreht' : ''), laedt ? 'disabled' : '')}</div></div>
    ${korbKarte}
    <h3>Anlässe</h3><div class="ekarte">${liste('anl').map((x, i) => zeile('anl', x, i, [zahl(T0.filter((t) => t.tags.includes(x.id)).length, 'Teil', 'Teile'), zahl(O0.filter((o) => o.tags.includes(x.id)).length, 'Outfit', 'Outfits')].filter(Boolean).join(', ') || 'Noch nicht verwendet')).join('')}${neu('anl', 'Neuer Anlass')}</div>
    <h3>Kleiderkategorien</h3><div class="ekarte">${kats().map((x, i) => zeile('kats', x, i, [STELLE[x.platz], zahl(T0.filter((t) => t.kat === x.id).length, 'Teil', 'Teile') || 'leer'].join(', '))).join('')}${neu('kats', 'Neue Kategorie')}<div class="estelle"><span>Wo wird die neue Kategorie getragen?</span><div class="chips">${STELLEN.map(([v, n]) => B('estelle', v, n, 'chip', P(neueStelle === v))).join('')}</div></div></div></div>`);
}
// Die Fotos in Drive bleiben. Das Teil merkt sie sich weiter, damit sie nicht wieder als neu vorgeschlagen werden.
const korbLeeren = (ids) => { for (const v of ids) { const [k, id] = trenne(v), { korb: _, ...x } = daten[k][id] || {}; if (x.weg) merke(k, id, x); } };
const trenne = (v) => { const i = v.indexOf(':'); return [v.slice(0, i), v.slice(i + 1)]; }, vergeben = (k, name, ausser) => (k === 'kats' ? kats() : liste(k)).some((x) => x.id !== ausser && x.name.toLowerCase() === name.toLowerCase());
function neuerEintrag(k, name) { const id = k[0] + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); merke(k, id, { name: name.slice(0, 40), ord: Math.max(-1, ...liste(k).map((x) => x.ord)) + 1, ...(k === 'kats' && { platz: neueStelle }) }); return id; }
// Umbenennen gilt sofort überall, denn Teile und Outfits merken sich nur die Kennung
einst.addEventListener('change', (e) => { const { k, id } = e.target.dataset; if (!k) return; const x = daten[k][id], name = e.target.value.trim(); if (!name || name === x.name) { e.target.value = x.name; return; } if (vergeben(k, name, id)) { e.target.value = x.name; return melde('«' + name + '» gibt es schon'); } merke(k, id, { ...x, name }); zeichnen(); });
// Vom linken Rand zurückwischen, übernommen aus FitTrack
{ let x0 = 0, y0 = 0, t0 = 0, zieht = false, quer = null; const ab = (x) => { einst.style.transition = 'transform .28s cubic-bezier(.2,.7,.2,1)'; einst.style.transform = x; setTimeout(() => { einst.style.transition = einst.style.transform = ''; if (x !== 'translateX(0)') { einstOffen = false; einstZeigen(); } }, 290); };
  einst.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (!einstOffen || e.touches.length !== 1 || t.clientX > 24) return; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); zieht = true; quer = null; einst.style.transition = 'none'; }, { passive: true });
  einst.addEventListener('touchmove', (e) => { if (!zieht) return; const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (quer === null) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; quer = Math.abs(dx) > Math.abs(dy); if (!quer) { zieht = false; einst.style.transition = ''; return; } } if (e.cancelable) e.preventDefault(); einst.style.transform = `translateX(${Math.max(0, dx)}px)`; }, { passive: false });
  einst.addEventListener('touchend', (e) => { if (!zieht) return; zieht = false; if (!quer) { einst.style.transition = ''; return; } const dx = e.changedTouches[0].clientX - x0; ab(dx > innerWidth * .4 || dx / Math.max(1, Date.now() - t0) > .6 ? 'translateX(100%)' : 'translateX(0)'); }, { passive: true });
  einst.addEventListener('touchcancel', () => { if (zieht) { zieht = false; ab('translateX(0)'); } }, { passive: true }); }

// Im Teil-Blatt ist form.t ein Entwurf. Gespeichert wird erst mit «Speichern», jedes andere Schliessen verwirft ihn.
function teilSpeichern() {
  const { id, ...t } = form.t, alt = daten.teile[form.id]; merke('teile', form.id, { ...t, name: t.name.trim() || alt.name });
  if (traegt(form.id)) { if (platz(alt.kat) !== platz(t.kat)) an = mit(ohne(an, form.id), form.id); an = sauber(an); schreibe('ks_an', an); ankleiden(); }
}
const teilStand = (t) => JSON.stringify([t.name.trim(), t.kat, t.vorne, t.hinten || null, [...t.tags].sort(), [...(t.zeiten || [])].sort(), t.sitz, t.offen?.art || '', t.offen?.l || 0, t.offen?.r || 0]), geaendert = (f) => f?.art === 'teil' && !!f.id && teilStand(f.t) !== teilStand(f.alt);
// Schliessen über X, Wisch, Hintergrund oder Escape: Der Entwurf lässt sich noch kurz zurückholen
function schliessen() { const f = form; if (f?.art === 'oeffnung') { form = f.vor; return; } form = null; if (geaendert(f)) melde('Nicht gespeichert', () => { form = f; }, 'Weiter bearbeiten'); }
const umschalten = (l, x) => l.includes(x) ? l.filter((y) => y !== x) : [...l, x], formTags = (f) => { if (form.art === 'teil') form.t.tags = f(form.t.tags); else form.tags = f(form.tags); };
function aufnehmen(t) { const id = 't' + [t.vorne, t.hinten].filter(Boolean).sort()[0]; merke('teile', id, { ...t, name: t.name.trim() || einzahl(t.kat), neu: Date.now() }); const z = platz(t.kat); if (z === 'oben' ? !schichten(an).length : !T(an[z])) an = mit(an, id); schreibe('ks_an', an); return id; }
const schieben = (id, d) => { const l = schichten(an), i = l.indexOf(id), j = i + d; if (i < 0 || !l[j]) return; [l[i], l[j]] = [l[j], l[i]]; tragen(mitSchichten(an, l)); };
const zuTeil = (id) => { $('#hinweis').classList.remove('an'); form = { art: 'teil', id, t: structuredClone(T(id)), alt: T(id) }; };
const TUN = {
  tab(v) { if (tab === v && !breit) $(`.tabseite[data-tab=${v}] .inhalt`)?.scrollTo({ top: 0, behavior: 'smooth' }); clearTimeout(ruheUhr); wischt = false; tabSetzen(v); }, kat(v) { kat = v; },
  filter(v) { form = { art: 'filter', tab: v }; }, fkats(v) { const f = filter[form.tab]; f.kats = umschalten(f.kats, v); }, fanl(v) { const f = filter[form.tab]; f.anl = umschalten(f.anl, v); }, fzeiten(v) { const f = filter[form.tab]; f.zeit = umschalten(f.zeit, v); }, fleer(v) { filter[v] = { anl: [], kats: [], zeit: [] }; if (form) { sorte = { ...sorte, [v]: '' }; schreibe('ks_sorte', sorte); } },
  vstart() { vWahl = []; if (breit) return; $('.tabseite[data-tab=outfits] .inhalt')?.scrollTo({ top: 0 }); }, vab() { vWahl = null; },
  vwahl(v) { vWahl = vWahl.includes(v) ? vWahl.filter((x) => x !== v) : [...vWahl.slice(-1), v]; }, vlos() { if (vWahl?.length !== 2) return; vgl = { paar: vWahl, art: lies('ks_vergleich', 'zwei') === 'schieber' ? 'schieber' : 'zwei', hinten: false, x: 50 }; vWahl = null; vglZeigen(); },
  vzu() { vgl = null; vglZeigen(); }, vtausch() { vgl.paar = [...vgl.paar].reverse(); vglZeigen(); }, vseite(v) { vgl.hinten = v === 'h'; vglZeigen(); }, vart(v) { vgl.art = v; schreibe('ks_vergleich', v); vglZeigen(); },
  vnach(v) { const [i, d] = v.split(':').map(Number), l = vListe().map((o) => o.id); if (l.length < 3) return melde('Speichere mehr Outfits, um hier zu wechseln'); let n = l.indexOf(vgl.paar[i]); do n = (n + d + l.length) % l.length; while (l[n] === vgl.paar[1 - i]); vgl.paar = vgl.paar.map((x, k) => k === i ? l[n] : x); vglZeigen(); },
  heute(v) { eintragen(heute(), v, true); }, wann(v) { form = { art: 'wann', v, vor: form }; }, wtag(v) { eintragen(v, form.v); }, wdatum() { const d = $('#wdatum').value; if (!d) return melde('Wähle zuerst ein Datum'); if (istGetragen(d, form.v)) return melde('An diesem Tag schon eingetragen'); eintragen(d, form.v); if (d <= heute()) form = form.vor || null; },
  sorte(v) { sorte = { ...sorte, [form.tab]: v }; schreibe('ks_sorte', sorte); },
  kart(v) { kArt(v); }, kblatt(v) { kBlatt(Number(v)); }, kheute() { kal.tag = heute(); }, kmonat(v) { kMonat(v); kArt('monat'); },
  ktag(v) { schliessen(); kal.tag = v; if (kal.art !== 'monat') kArt('monat'); if (tab !== 'kalender') TUN.tab('kalender'); },
  kweg(v) { austragen(v); }, kdazu(v) { form = { art: 'dazu', tag: v }; }, dazu(v) { eintragen(form.tag, v); form = null; },
  einst() { einstOffen = true; einstZeigen(); $('.escroll').scrollTop = 0; versionPruefen(); }, aktualisieren() { aktualisieren(); }, ezu() { document.activeElement?.blur?.(); einstOffen = false; einstZeigen(); }, estelle(v) { neueStelle = v; einstZeigen(); },
  korb() { korbOffen = !korbOffen; sicher = ''; einstZeigen(); }, korbnein() { sicher = ''; einstZeigen(); },
  korbher(v) { const [k, id] = trenne(v), x = daten[k][id]?.korb; sicher = ''; if (x) { merke(k, id, x); melde('«' + x.name + '» ' + (k === 'outfits' ? 'ist wieder bei den Outfits' : fotos.has(x.vorne) ? 'ist wieder im Schrank' : 'erscheint, sobald das Foto wieder in Drive liegt')); } einstZeigen(); },
  korbweg(v) { if (sicher !== 'korb:' + v) { sicher = 'korb:' + v; einstZeigen(); return; } sicher = ''; korbLeeren([v]); einstZeigen(); melde('Endgültig gelöscht'); },
  korbleer() { if (sicher !== 'korb') { sicher = 'korb'; einstZeigen(); return; } sicher = ''; korbLeeren(korb().map((t) => t.v)); einstZeigen(); melde('Papierkorb geleert'); },
  efarbe(v) { farbeOffen = farbeOffen === v ? '' : v; einstZeigen(); }, efwahl(v) { const [n, id] = trenne(v), { farbe: _, ...x } = daten.anl[id]; merke('anl', id, n ? { ...x, farbe: n } : x); farbeOffen = ''; einstZeigen(); },
  ehoch(v) { const [k, id] = trenne(v), l = k === 'kats' ? kats() : liste(k), i = l.findIndex((x) => x.id === id); if (i < 1) return; [l[i - 1], l[i]] = [l[i], l[i - 1]]; l.forEach(({ id: n }, ord) => { if (daten[k][n].ord !== ord) merke(k, n, { ...daten[k][n], ord }); }); sicher = ''; einstZeigen(); },
  eweg(v) {
    const [k, id] = trenne(v), x = daten[k][id], n = k === 'kats' ? eintraege('teile').filter((t) => t.kat === id).length : 0;
    if (n) { sicher = ''; einstZeigen(); return melde(`In «${x.name}» ${n === 1 ? 'liegt noch 1 Teil' : `liegen noch ${n} Teile`}. Gib ${n === 1 ? 'ihm' : 'ihnen'} zuerst eine andere Kategorie.`); }
    if (k === 'kats' && kats().length < 2) return melde('Mindestens eine Kategorie muss bleiben');
    if (sicher !== v) { sicher = v; einstZeigen(); return; }
    sicher = ''; merke(k, id, { ...x, weg: true }); einstZeigen(); melde('«' + x.name + '» gelöscht');
  },
  tragen(v) { tragen(traegt(v) ? ohne(an, v) : mit(an, v)); }, leer(v) { let x = an; for (const t of kleiderVon(an)) if (t.kat === v) x = ohne(x, t.id); tragen(x); },
  schichten() { form = { art: 'schichten' }; }, sweg(v) { tragen(ohne(an, v)); }, shoch(v) { schieben(v, 1); }, srunter(v) { schieben(v, -1); }, sdazu(v) { tragen(mitSchichten(an, [...schichten(an), v])); },
  sauf(v) { tragen({ ...an, auf: umschalten(aufListe(an), v).join() }); },
  foffen(v) { const { offen, ...t } = form.t; form.t = v ? { ...t, offen: offen?.art === v ? offen : { art: v } } : t; }, oeffnung() { oeOeffnen(); }, oeneu() { form.l = [...form.vorschlag.l]; form.r = [...form.vorschlag.r]; }, oefertig() { const { vor, l, r } = form; vor.t.offen = { art: 'foto', l, r }; form = vor; },
  outfit(v) { tragen(daten.outfits[v].an); if (!breit) { kat = 'Outfits'; fahre('anziehen'); } },
  vorher() { let x; do x = verlauf.pop(); while (x && !anders(x)); schreibe('ks_verlauf', verlauf); if (x) { an = sauber(x); schreibe('ks_an', an); ankleiden(true); } }, zurueck() { const f = rueck; rueck = null; $('#hinweis').classList.remove('an'); f?.(); if (einstOffen) einstZeigen(); },
  wolke() { if (drive.verbunden()) { allesHolen(true); return; } drive.anmelden().then(() => { zeichnen(); allesHolen(true); }, stoerung); },
  neu(v) { const p = vorschlaege().find(([a]) => a.id === v); if (p) form = { art: 'teil', t: entwurf(p) }; },
  alleNeu() { const l = [...vorschlaege()]; for (const p of l) aufnehmen(entwurf(p)); ankleiden(true); melde(l.length + ' Teile sind im Schrank'); },
  aufnehmen() { const t = form.t; aufnehmen(t); form = null; ankleiden(true); melde('«' + (t.name.trim() || einzahl(t.kat)) + '» ist im Schrank'); },
  teil(v) { zuTeil(v); }, zu() { if (form.vor) form = form.vor; else schliessen(); }, abbrechen() { form = null; }, behalten() { form.sicher = false; },
  tsichern() { teilSpeichern(); const n = daten.teile[form.id].name; form = null; melde('«' + n + '» gespeichert'); },
  tausch() { [form.t.vorne, form.t.hinten] = [form.t.hinten, form.t.vorne]; }, hinten(v) { form.t.hinten = v || null; },
  seite(v) { const h = Math.abs(Math.round(wendung / 180)) % 2 === 1; if ((v === 'hinten') !== h) wendung += h ? -180 : 180; },
  loesen() { if (!form.sicher) { form.sicher = true; return; } const id = form.id, vor = daten.teile[id], anVor = an, { vorne, hinten } = vor; merke('teile', id, { weg: true, vorne, hinten, korb: vor }); an = sauber(an); schreibe('ks_an', an); ankleiden(); form = null;
    melde('«' + vor.name + '» ist im Papierkorb', () => { merke('teile', id, vor); an = anVor; schreibe('ks_an', an); ankleiden(); zeichnen(); }); },
  speichern() { const j = jetzt(); if (j) return melde('Schon gespeichert als «' + j.name + '»'); form = { art: 'outfit', name: '', tags: [] }; },
  fkat(v) { const war = istJacke(form.t.kat); form.t.kat = v; if (istJacke(v) && !war && !form.t.offen) form.t.offen = { art: 'foto' }; else if (!istJacke(v) && war && form.t.offen?.art === 'foto' && !form.t.offen.l) delete form.t.offen; }, ftag(v) { formTags((l) => umschalten(l, v)); }, fzeit(v) { form.t.zeiten = umschalten(form.t.zeiten || [], v); },
  anzieh(v) { if (!traegt(v)) { tragen(mit(an, v)); if (geaendert(form)) return melde('Angezogen. Deine Änderungen sind noch nicht gespeichert'); if (!breit) { kat = T(v).kat; fahre('anziehen'); } } form = null; },
  aendern(v) { const o = daten.outfits[v]; $('#hinweis').classList.remove('an'); form = { art: 'outfit', id: v, name: o.name, tags: o.tags }; },
  loeschen(v) { if (!form.sicher) { form.sicher = true; return; } const vor = daten.outfits[v]; merke('outfits', v, { weg: true, korb: vor }); form = null; melde('«' + vor.name + '» ist im Papierkorb', () => { merke('outfits', v, vor); zeichnen(); }); },
  sichern() {
    const name = form.name.trim() || 'Outfit ' + (outfits().length + 1);
    if (form.id) merke('outfits', form.id, { ...daten.outfits[form.id], name, tags: form.tags });
    else { merke('outfits', 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { name, tags: form.tags, an: sauber(an), neu: Date.now() }); kat = 'Outfits'; }
    form = null; melde('«' + name + '» gespeichert');
  },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (e.target === blatt) { schliessen(); zeigeBlatt(); return; } if (!b) return; const vor = form; TUN[b.dataset.a](b.dataset.v); zeichnen(); if (form || vor) { const st = $('section', blatt)?.scrollTop; zeigeBlatt(); if (vor && form) { const s = $('section', blatt); s.style.animation = 'none'; s.scrollTop = st; } } aufleuchten(b.dataset.a, b.dataset.v); });
// Nach dem Neuzeichnen dasselbe Element wiederfinden und kurz aufleuchten lassen
function aufleuchten(a, v) { if (['kat', 'seite', 'tab', 'vseite', 'vart', 'ktag', 'kmonat'].includes(a)) return; const n = [...app.querySelectorAll('button[data-a]')].filter((x) => x.dataset.a === a && x.dataset.v === v && !x.closest('[inert]')).pop(); if (!n) return; n.classList.add('tipp'); n.addEventListener('animationend', () => n.classList.remove('tipp'), { once: true }); }
document.addEventListener('input', (e) => { if (e.target.id === 'oname') form.name = e.target.value; if (e.target.id === 'wdatum') form.datum = e.target.value; if (e.target.id === 'tname') form.t.name = e.target.value; });
document.addEventListener('submit', (e) => {
  e.preventDefault(); const k = e.target.dataset.neu, feld = k && $('#neu-' + k), name = feld?.value.trim(); if (!k) return; if (!name) return feld.focus();
  if (vergeben(k, name)) return melde('«' + name + '» gibt es schon'); neuerEintrag(k, name); feld.value = ''; feld.blur(); einstZeigen(); zeichnen(); melde('«' + name + '» hinzugefügt');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (form) { schliessen(); zeigeBlatt(); } else if (einstOffen) { TUN.ezu(); } else if (vgl) TUN.vzu(); else if (vWahl) { vWahl = null; zeichnen(); } return; } if (vgl) { if (vgl.art === 'schieber' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) vSchieben(vgl.x + (e.key === 'ArrowLeft' ? -4 : 4)); return; } if (tab === 'kalender' && !form && !einstOffen && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { kBlatt(e.key === 'ArrowLeft' ? -1 : 1); zeichnen(); return; } if (!form && !einstOffen && A && !/INPUT/.test(e.target.tagName) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) A.stoss(e.key === 'ArrowLeft' ? -.5 : .5); });
// «Heute getragen» gedrückt halten (am Laptop Rechtsklick): Tag wählen. Der Klick nach dem Loslassen zählt dann nicht.
{ let uhrLang = 0, war = false, von = null; const auf = (b) => { war = true; TUN.wann(b.dataset.v); zeigeBlatt(); }, stopp = () => clearTimeout(uhrLang);
  document.addEventListener('pointerdown', (e) => { war = false; stopp(); const b = e.target.closest('[data-a=heute]'); if (!b || e.button) return; von = [e.clientX, e.clientY]; uhrLang = setTimeout(() => auf(b), 500); }, true);
  document.addEventListener('pointermove', (e) => { if (von && Math.hypot(e.clientX - von[0], e.clientY - von[1]) > 10) stopp(); }); for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, stopp, true);
  document.addEventListener('contextmenu', (e) => { const b = e.target.closest('[data-a=heute]'); if (!b) return; e.preventDefault(); stopp(); if (!war) auf(b); war = false; });
  document.addEventListener('click', (e) => { if (war) { war = false; e.stopPropagation(); e.preventDefault(); } }, true); }
let zug = null; ui.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || !e.target.closest(breit ? '.buehne' : '.griff')) return; zug = e.clientX; A.halten(); e.target.setPointerCapture?.(e.pointerId); });
addEventListener('pointermove', (e) => { if (zug === null) return; A.drehen((e.clientX - zug) * .011); zug = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { zug = null; });
// Statusleiste: iOS legt beim Anlegen des Symbols fest, ob sie durchsichtig ist (black-translucent), die Seite kann das später nicht ändern.
//  durchsichtig: Verlauf bis ganz oben wie in FitTrack. iOS startet dabei zu kurz und wächst dank der Höhe in style.css innert 1 s. Bleibt es zu kurz (WebKit 313800): .streifen
//  fest: Balken in der Seitenfarbe beim Start (WebKit 301994): .festbalken
// Der Rand bleibt in beiden Fällen in der Startfarbe RAND stehen, die Tabs laufen dort als neutraler Schatten hinein. #app nie verlängern.
const RAND = '#0b1118';
function hoehe() {
  const oben = parseFloat(getComputedStyle($('#ha')).paddingTop) || 0, voll = Math.max(screen.width, screen.height), hoch = innerHeight > innerWidth, app0 = !!navigator.standalone && hoch;
  const fest = app0 && oben < 1, fehlt = voll - innerHeight, streifen = app0 && oben > 20 && fehlt > 1 && fehlt < 120 && performance.now() > 2500;
  const alt = app.className; for (const e of [document.documentElement, app]) { e.classList.toggle('festbalken', fest); e.classList.toggle('streifen', streifen); } if (app.className !== alt) hintergrund(NR(tab));
}
hoehe(); addEventListener('resize', hoehe); setTimeout(hoehe, 2600);
new ResizeObserver(() => { hoehe(); zeichnen(); }).observe(app);
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !bereit) return; if (gezeichnet !== heute()) zeichnen(); standZeigen(); if (drive.verbunden() && Date.now() - letzterSync > 60000) allesHolen(); });

// ── Start ──
try { sessionStorage.removeItem('ks_zugang'); } catch { /* egal */ }
await speicherOeffnen();
try { for (const f of await alle('fotos')) fotos.set(f.id, f); } catch (e) { console.warn(e); }
try {
  A = await avatarStarten($('#gl')); A.stil(LICHT); A.winkel(-.42); bereit = true; an = sauber(an); $('#start').remove(); zeichnen(); ankleiden(); rechnen(); updateErgebnis();
  if (drive.verbunden()) allesHolen();
} catch (e) { console.error(e); $('#start').textContent = 'Der 3D-Avatar konnte auf diesem Gerät nicht starten.'; }

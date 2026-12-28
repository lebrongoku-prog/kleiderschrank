// Fotos vorbereiten: freistellen, zuschneiden, ausmessen, Vorder- und Rückseite zusammenfinden.
import { canvas2d } from './avatar.js?v=23';
const MAX = 900, N = 32;

// Fotos ohne durchsichtigen Hintergrund: vom Rand her alles entfernen, was der Randfarbe ähnlich ist.
function freistellen(d, w, h) {
  const rand = []; for (let x = 0; x < w; x += 3) rand.push(x, (h - 1) * w + x); for (let y = 0; y < h; y += 3) rand.push(y * w, y * w + w - 1);
  const mitte = [0, 1, 2].map((k) => rand.map((i) => d[i * 4 + k]).sort((a, b) => a - b)[rand.length >> 1]);
  const ab = (i, r, g, b) => Math.abs(d[i * 4] - r) + Math.abs(d[i * 4 + 1] - g) + Math.abs(d[i * 4 + 2] - b);
  const weg = new Uint8Array(w * h), st = []; for (const i of rand) if (ab(i, ...mitte) < 90 && !weg[i]) { weg[i] = 1; st.push(i); }
  while (st.length) { const i = st.pop(), x = i % w, y = i / w | 0; for (const [q, da] of [[i - 1, x > 0], [i + 1, x < w - 1], [i - w, y > 0], [i + w, y < h - 1]]) if (da && !weg[q]) { const m = ab(q, ...mitte); if (m < 48 || (m < 130 && ab(q, d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < 12)) { weg[q] = 1; st.push(q); } } }
  // Kleine Inseln (Staub, Schattenreste) entfernen
  const nr = new Int32Array(w * h), gr = [0]; for (let s = 0; s < nr.length; s++) if (!weg[s] && !nr[s]) { const n = gr.length; let z = 0; st.push(s); nr[s] = n; while (st.length) { const i = st.pop(), x = i % w; z++; for (const [q, da] of [[i - 1, x > 0], [i + 1, x < w - 1], [i - w, i >= w], [i + w, i < nr.length - w]]) if (da && !weg[q] && !nr[q]) { nr[q] = n; st.push(q); } } gr.push(z); }
  const gross = Math.max(...gr); for (let i = 0; i < nr.length; i++) d[i * 4 + 3] = weg[i] || gr[nr[i]] < gross * .08 ? 0 : 255;
}

export async function aufbereiten(blob) {
  const b = await createImageBitmap(blob), k = Math.min(1, 1200 / Math.max(b.width, b.height)), c = canvas2d(Math.round(b.width * k), Math.round(b.height * k)), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(b, 0, 0, c.width, c.height); b.close?.();
  const w = c.width, h = c.height, D = g.getImageData(0, 0, w, h), d = D.data; let leer = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) leer++;
  const eigen = leer / (w * h) < .03; if (eigen) { freistellen(d, w, h); g.putImageData(D, 0, 0); }
  let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 - x0 < 30 || y1 - y0 < 30) throw new Error('Auf dem Foto ist kein Kleidungsstück erkennbar.');
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, r = Math.round(Math.max(bw, bh) * .03), z = Math.min(1, MAX / (Math.max(bw, bh) + 2 * r)), aus = canvas2d(Math.round((bw + 2 * r) * z), Math.round((bh + 2 * r) * z));
  aus.getContext('2d').drawImage(c, x0, y0, bw, bh, r * z, r * z, bw * z, bh * z);
  const kl = canvas2d(260, 260), f = 260 / Math.max(aus.width, aus.height); kl.getContext('2d').drawImage(aus, (260 - aus.width * f) / 2, (260 - aus.height * f) / 2, aus.width * f, aus.height * f);
  const png = await (await new Promise((ok) => aus.toBlob(ok, 'image/png'))).arrayBuffer();
  return { png, klein: kl.toDataURL('image/png'), form: { ...messen(aus), eigen } };
}
export async function alsBild(png) { const b = await createImageBitmap(new Blob([png], { type: 'image/png' })), c = canvas2d(b.width, b.height); c.getContext('2d').drawImage(b, 0, 0); b.close?.(); return c; }

const hex = (r) => '#' + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function messen(c) {
  const w = c.width, h = c.height, d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, m = (x, y) => d[(y * w + x) * 4 + 3] > 127;
  let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const bw = x1 - x0, bh = y1 - y0, zeile = (t) => { const y = Math.round(y0 + bh * t), l = []; let a = -1; for (let x = x0; x <= x1 + 1; x++) { const i = x <= x1 && m(x, y); if (i && a < 0) a = x; if (!i && a >= 0) { if (x - a > bw * .03) l.push([a, x]); a = -1; } } return l; };
  const farbe = (a, b) => { const s = [0, 0, 0]; let n = 0; for (let y = Math.round(y0 + bh * a); y < y0 + bh * b; y += 2) for (let x = x0; x <= x1; x += 2) if (m(x, y)) { const i = (y * w + x) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } return s.map((v) => v / Math.max(1, n)); };
  // Rumpf: schmale mittlere Breite unterhalb der Ärmel. Hüfte: grösste Breite im oberen Drittel.
  const cx = (x0 + x1) / 2, rumpf = []; for (let t = .55; t <= .95; t += .05) { const q = zeile(t).find(([a, b]) => a <= cx && b >= cx); if (q) rumpf.push(q); } rumpf.sort((a, b) => a[1] - a[0] - b[1] + b[0]);
  const ru = rumpf[rumpf.length >> 2] || [x0, x1], hu = [.05, .1, .15, .2, .25, .3].map((t) => { const l = zeile(t); return l.length ? [l[0][0], l[l.length - 1][1]] : [x0, x1]; }).sort((a, b) => b[1] - b[0] - a[1] + a[0])[0];
  const mass = ([a, b]) => ({ m: (a + b) / 2 / w, b: (b - a) / w });
  // Vorderseite: Kragen oder Bund mit Kordel ist unruhiger als die Rückseite
  const v = []; for (let y = y0; y < y0 + bh * .12; y++) for (let x = Math.round(x0 + bw * .42); x < x0 + bw * .58; x++) if (m(x, y)) { const i = (y * w + x) * 4; v.push((d[i] + d[i + 1] + d[i + 2]) / 3); }
  const mi = v.reduce((a, b) => a + b, 0) / Math.max(1, v.length), unruhe = Math.sqrt(v.reduce((a, b) => a + (b - mi) ** 2, 0) / Math.max(1, v.length));
  let bits = ''; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) bits += m(Math.round(x0 + (i + .5) / N * bw), Math.round(y0 + (j + .5) / N * bh)) ? 1 : 0;
  // Ärmellänge: tiefster Punkt im äussersten Zehntel links
  let tief = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x < x0 + bw * .1; x += 2) if (m(x, y)) tief = (y - y0) / bh;
  const a = bh / bw, weite = (t) => { const l = zeile(t); return l.length ? (l[l.length - 1][1] - l[0][0]) / bw : 0; };
  // Kurze Hosen: gerader, breiter Bund in einem Stück und unten am weitesten
  const kurz = zeile(.05).length === 1 && weite(.05) > .6 && weite(.92) > .88, beine = [.75, .85].every((t) => { const l = zeile(t); return l.length === 2 && l[0][1] < cx + bw * .06 && l[1][0] > cx - bw * .06; });
  // Oberteil mit abstehenden Ärmeln: Rumpf in der Mitte, links und rechts je ein Ärmel, oder unten mittig und schmaler
  const oberteil = [.4, .5, .6, .7].some((t) => { const l = zeile(t); return l.length === 3 && l[1][0] < cx && l[1][1] > cx; }) || (weite(.92) < .75 && zeile(.92).length === 1 && Math.abs((zeile(.92)[0][0] + zeile(.92)[0][1]) / 2 - cx) < bw * .05 && weite(.25) > .85);
  // Offen fotografierte Jacke: zwei Ärmel und zwei Vorderteile mit Lücke in der Mitte
  const jacke = [.5, .6, .7, .8, .9].some((t) => { const l = zeile(t); return l.length === 4 && l[1][1] < cx + bw * .1 && l[2][0] > cx - bw * .1; });
  const kat = jacke ? 'Jacken' : a > .7 && (beine || kurz) ? 'Hosen' : a < .75 && !oberteil ? (zeile(.6).length > 1 || a < .5 ? 'Schuhe' : 'Caps') : a > 1.9 ? 'Hosen' : tief > .5 ? 'Pullover' : 'T-Shirts';
  return { a, kat, bits, unruhe, rgb: farbe(0, 1), ober: hex(farbe(.1, .7)), sohle: hex(farbe(.9, 1)), oben: y0 / h, unten: y1 / h, rumpf: mass(ru), huefte: mass(hu), b: w, h };
}

// Lage am Körper in Avatar-Einheiten. sitz = [Grösse, Höhe, Ausschnitt] von Hand nachgestellt.
// Angezogen legt sich der Stoff um den Körper, darum ist er von vorne schmaler als flach auf dem Foto (w kleiner als flach)
export function lage(form, unten, [gross = 0, hoch = 0, aus = 0] = [], schicht = 0) {
  const q = unten ? form.huefte : form.rumpf, flach = 195 / q.b * (1 + gross * .03), w = flach * (unten ? .76 : .94 * (1 + .05 * schicht)); // äussere Schichten etwas weiter
  let h = flach * form.h / form.b, y = (unten ? 304 : 97) - form.oben * h - hoch * 4 - schicht * 3;
  if (unten && y + form.unten * h > 706) h = (706 - y) / form.unten;
  const feld = { x: 200 - q.m * w, y, w, h };
  return unten ? { feld, art: 'unten', tiefe: .13 } : { feld, art: 'oben', tiefe: .155 + schicht * .014, kragen: [(200 - feld.x) / w, (102.5 - y) / h, 31 / w, 32 * (1 + aus * .15) / h] };
}

// Zusammengehörige Fotos: gleiche Umrisse (Rückseite gespiegelt) und ähnliche Farbe, oder gleicher Name mit «vorne»/«hinten».
const SEITE = /(^|[\s_.-])(vorne|vorn|vorderseite|front|hinten|rückseite|rueckseite|back)(?=$|[\s_.-])/i, HINTEN = /hinten|r(ü|ue)ckseite|back/i;
const ohneEndung = (n) => n.normalize('NFC').replace(/\.[a-z0-9]+$/i, ''), stamm = (n) => ohneEndung(n).replace(SEITE, ' ').replace(/[\s_-]+/g, ' ').trim();
export function schoenerName(n) { const s = stamm(n); return /^(exec|img|dsc|image|bild|foto|photo|screenshot|pxl|whatsapp)\b|^[\d\s.a-f-]+$/i.test(s) || !s ? '' : s[0].toUpperCase() + s.slice(1, 40); }
function abstand(p, q) {
  const s1 = SEITE.exec(ohneEndung(p.name)), s2 = SEITE.exec(ohneEndung(q.name));
  if (s1 && s2) return stamm(p.name).toLowerCase() === stamm(q.name).toLowerCase() && HINTEN.test(s1[2]) !== HINTEN.test(s2[2]) ? -1 : 9;
  const A = p.form, B = q.form, f = Math.hypot(...A.rgb.map((v, i) => v - B.rgb[i])); let u = 0, v = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = A.bits[j * N + i] === '1', y = B.bits[j * N + N - 1 - i] === '1'; if (x && y) u++; if (x || y) v++; }
  const glatt = 1 - u / v, da = Math.abs(Math.log(A.a / B.a)); return glatt > .2 || f > 45 || da > .18 ? 9 : glatt + f / 150 + da;
}
export function paare(fotos) {
  const l = []; fotos.forEach((p, i) => fotos.slice(i + 1).forEach((q) => { const d = abstand(p, q); if (d < 9) l.push([d, p, q]); })); l.sort((a, b) => a[0] - b[0]);
  const weg = new Set(), aus = [];
  for (const [d, p, q] of l) { if (weg.has(p.id) || weg.has(q.id)) continue; weg.add(p.id).add(q.id); const tausch = d < 0 ? HINTEN.test(SEITE.exec(ohneEndung(p.name))[2]) : q.form.unruhe > p.form.unruhe; aus.push(tausch ? [q, p] : [p, q]); }
  for (const p of fotos) if (!weg.has(p.id)) aus.push([p, null]);
  return aus.sort((a, b) => a[0].erstellt < b[0].erstellt ? -1 : 1);
}

// ── Offene Jacken und Hemden ──
// Auf dem Foto liegt in der Öffnung das Innenfutter. Am Avatar wird es ausgeschnitten, das Foto selbst bleibt unverändert.
// Die Öffnung sind zwei Linien mit je drei Punkten (oben, Mitte, Saum), gemessen als Anteil an der Fotobreite.
export const HOEHEN = (form) => [form.oben, (form.oben + form.unten) / 2, form.unten];
export function linien({ l, r }, form) {
  const [a, , c] = HOEHEN(form), f = (p, y) => { const t = Math.max(0, Math.min(1, (y - a) / (c - a))); return p[0] * (1 - t) * (1 - 2 * t) + p[1] * 4 * t * (1 - t) + p[2] * t * (2 * t - 1); };
  return (y) => { const x = f(l, y), z = f(r, y); return x < z ? [x, z] : [(x + z) / 2, (x + z) / 2]; };
}
// Lücke zwischen den Vorderteilen füllen, damit die Umrisse wie bei einer geschlossenen Jacke gemessen werden
function schliessen(cv) {
  const w = cv.width, h = cv.height, c = canvas2d(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0); const D = g.getImageData(0, 0, w, h), d = D.data, da = (x, y) => d[(y * w + x) * 4 + 3] > 127;
  let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (da(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) >> 1, luecke = (y) => { let a = cx, b = cx; while (a > x0 && !da(a, y)) a--; while (b < x1 && !da(b, y)) b++; return da(a, y) && da(b, y) ? [a, b] : null; };
  let breit = x1 - x0; for (let t = .35; t < .85; t += .03) { const q = luecke(Math.round(y0 + (y1 - y0) * t)); if (!q) continue; let [a, b] = q; const y = Math.round(y0 + (y1 - y0) * t); while (a > x0 && da(a - 1, y)) a--; while (b < x1 && da(b + 1, y)) b++; if (b - a > (x1 - x0) * .25) breit = Math.min(breit, b - a); }
  for (let y = Math.round(y0 + (y1 - y0) * .05); y <= y1; y++) { const q = luecke(y); if (!q || q[1] - q[0] < 2 || q[1] - q[0] > breit * .8) continue; for (let x = q[0] + 1; x < q[1]; x++) { const von = (y * w + (x < (q[0] + q[1]) / 2 ? Math.max(x0, q[0] - 3) : Math.min(x1, q[1] + 3))) * 4, zu = (y * w + x) * 4; d[zu] = d[von]; d[zu + 1] = d[von + 1]; d[zu + 2] = d[von + 2]; d[zu + 3] = 255; } }
  g.putImageData(D, 0, 0); return c;
}
// Vorschlag: je Seite der Weg von oben nach unten, an dem sich die Farbe quer am stärksten ändert (Stoffkante gegen Futter)
export function oeffnungFinden(cv, form = messen(schliessen(cv))) {
  const w = 160, h = Math.round(w * cv.height / cv.width), c = canvas2d(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#ff00ff'; g.fillRect(0, 0, w, h); g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
  const tw = form.rumpf.b * w, m = form.rumpf.m * w, a = Math.round(form.oben * h) + 2, b = Math.round(form.unten * h) - 2, kante = (x, y) => { let s = 0; for (let k = 0; k < 3; k++) s += Math.abs(d[(y * w + x - 1) * 4 + k] + d[(y * w + x - 2) * 4 + k] - d[(y * w + x + 1) * 4 + k] - d[(y * w + x + 2) * 4 + k]) / 2; return Math.min(s, 160); };
  const seite = (s) => {
    const n = Math.round(tw * .4), x = (i) => Math.max(2, Math.min(w - 3, Math.round(m + s * (i + tw * .03)))), wert = [], her = []; let mittel = 0;
    for (let y = a; y <= b; y++) { const z = [], q = []; for (let i = 0; i < n; i++) { let best = -1, von = i; if (y > a) { for (let k = -2; k <= 2; k++) if (i + k >= 0 && i + k < n) { const v = wert[y - a - 1][i + k] - Math.abs(k) * 9; if (v > best) { best = v; von = i + k; } } } else best = 0; z.push(best + kante(x(i), y)); q.push(von); } wert.push(z); her.push(q); }
    let i = wert.at(-1).indexOf(Math.max(...wert.at(-1))); mittel = wert.at(-1)[i] / (b - a + 1); const weg = []; for (let y = b; y >= a; y--) { weg[y - a] = x(i); i = her[y - a][i]; }
    if (mittel < 22) return [.12, .16, .19].map((k) => (m + s * k * tw) / w); const um = (t) => { const k = Math.round(t * (weg.length - 1)), l = weg.slice(Math.max(0, k - 5), k + 6).sort((p, q) => p - q); return l[l.length >> 1] / w; }; return [um(.04), um(.5), um(.96)];
  };
  return { l: seite(-1), r: seite(1) };
}
// Macht aus dem Foto, was der Avatar trägt: gefüllte Vorderseite, Masse, Öffnung und bei fehlender Rückseite ein Ersatz ohne Futter
export function offenMachen(v, offen) {
  const vorne = schliessen(v), form = messen(vorne), oeffnung = linien(offen.l && offen.r ? offen : oeffnungFinden(v, form), form), ersatz = canvas2d(v.width, v.height), g = ersatz.getContext('2d'); g.drawImage(vorne, 0, 0);
  for (let y = 0; y < v.height; y++) { const [l, r] = oeffnung(y / v.height).map((x) => x * v.width), m = (l + r) / 2; if (r - l < 2) continue; g.globalCompositeOperation = 'source-atop'; const b = v.width * .03; g.drawImage(vorne, Math.max(0, l - b - 4), y, b, 1, l - 1, y, m - l + 1, 1); g.drawImage(vorne, r + 4, y, b, 1, m, y, r - m + 1, 1); }
  // Mittlere Farbe des Futters: Damit wird die Jacke am Avatar innen gefärbt
  const D = v.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, v.width, v.height).data, s = [0, 0, 0, 0]; for (let y = Math.round(form.oben * v.height); y < form.unten * v.height; y += 4) { const [l, r] = oeffnung(y / v.height).map((x) => x * v.width); for (let x = Math.round(l + (r - l) * .15); x < r - (r - l) * .15; x += 4) { const k = (y * v.width + x) * 4; if (D[k + 3] > 200) { s[0] += D[k]; s[1] += D[k + 1]; s[2] += D[k + 2]; s[3]++; } } }
  return { vorne, form, oeffnung, ersatz, futter: s[3] > 20 ? `rgb(${s.slice(0, 3).map((x) => Math.round(x / s[3]))})` : mittelfarbe(vorne) };
}
// Innenseite, wenn kein Futter auf dem Foto ist: die Stofffarbe, etwas dunkler
function mittelfarbe(cv) { const c = canvas2d(1, 1), g = c.getContext('2d'); g.drawImage(cv, cv.width * .35, cv.height * .35, cv.width * .3, cv.height * .3, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return `rgb(${[0, 1, 2].map((k) => Math.round(d[k] * .7))})`; }
// Geschlossenes Foto aufklappen: beide Hälften nach aussen zusammenschieben, die Kante mit dem Verschluss bleibt sichtbar
export function aufklappen(v, form) {
  const w = v.width, h = v.height, c = canvas2d(w, h), g = c.getContext('2d'), m = form.rumpf.m, b = form.rumpf.b, spalt = (y) => b * (.09 + .06 * Math.max(0, Math.min(1, (y - form.oben) / (form.unten - form.oben)))); g.drawImage(v, 0, 0);
  for (let y = 0; y < h; y++) { const s = spalt(y / h) * w, x = m * w, n = b * .4 * w; g.clearRect(x - n, y, 2 * n, 1); g.drawImage(v, x - n, y, n, 1, x - n, y, n - s, 1); g.drawImage(v, x, y, n, 1, x + s, y, n - s, 1); g.globalCompositeOperation = 'destination-over'; g.drawImage(v, x - s - 1, y, 2 * s + 2, 1, x - s - 1, y, 2 * s + 2, 1); g.globalCompositeOperation = 'source-over'; }
  return { vorne: c, futter: mittelfarbe(v), oeffnung: (y) => [m - spalt(y), m + spalt(y)] };
}

// 3D-Avatar: Figur und Kleider aus Vorder-/Rückseitenfotos.
// Masseinheit der Vorlage: 1 Einheit = 2.5 mm, Ursprung oben links, Figur 0..736. X()/Y() rechnen in Meter um.
import * as T from './three.module.min.js';
const U = 1 / 400, X = (x) => (x - 200) * U, Y = (y) => (736 - y) * U;
export const canvas2d = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// ── Weiche Körperformen: Abstandsfunktion + Oberflächennetz ──
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
const ell = (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = Math.hypot(a, b, d); return (k - 1) * Math.min(r[0], r[1], r[2]) * (k < 1 ? 1 : .9); };
const cap = (a, b, r1, r2) => { const d = b.map((v, i) => v - a[i]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l)); return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - (r1 + (r2 - r1) * t); }; };
function netz(f, lo, hi, s) {
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / s) + 1), [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  const at = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = []; let m = 0;
    for (let c = 0; c < 8; c++) { v[c] = V[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; }
    if (!m || m === 255) continue;
    let p = [0, 0, 0], q = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); for (let d = 0; d < 3; d++) { const A = a >> d & 1, B = b >> d & 1; p[d] += A + (B - A) * t; } q++; }
    at[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + p[0] / q) * s, lo[1] + (j + p[1] / q) * s, lo[2] + (k + p[2] / q) * s);
  }
  const quad = (a, b, c, d, flip) => flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = V[id(i, j, k)] < 0;
    if (v !== V[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], !v);
    if (v !== V[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], !v);
    if (v !== V[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], !v);
  }
  const g = new T.BufferGeometry(), nor = [], e = s * .5;
  for (let i = 0; i < pos.length; i += 3) { const [x, y, z] = pos.slice(i, i + 3); let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(a, b, c) || 1; nor.push(a / l, b / l, c / l); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
const P = (x, y, z = 0) => [X(x), Y(y), z];
// Körperform nach Leonards Vorlage (28.12.2026): Arme nah am Körper, Handflächen nach vorne, Beine eng, Füsse nach aussen gedreht.
// Gelenke der linken Bildseite, die rechte ist gespiegelt.
const SCHULTER = [122, 157], ELLBOGEN = [107, 244], HAND = [82, 352];
function koerper() {
  const kopf = [ell(P(200, 38, .004), [.077, .094, .095]), ell(P(200, 66, .022), [.056, .058, .066]), ell(P(200, 53, .092), [.010, .024, .014])], ohren = [ell(P(167, 57, -.006), [.011, .026, .018]), ell(P(233, 57, -.006), [.011, .026, .018])], hals = cap(P(200, 78, -.012), P(200, 124, -.016), .049, .055);
  const rumpf = [ell(P(200, 180, .004), [.15, .17, .1]), ell(P(200, 262, -.002), [.136, .2, .088]), ell(P(200, 334, -.006), [.158, .112, .106]), cap(P(142, 150, -.01), P(258, 150, -.01), .046, .046), cap(P(178, 122, -.014), P(140, 142, -.012), .03, .04), cap(P(222, 122, -.014), P(260, 142, -.012), .03, .04)];
  const seite = (m) => { const q = (x, y, z) => P(m < 0 ? x : 400 - x, y, z), zehen = [];
    for (let i = 0; i < 5; i++) { const quer = 13 - i * 7, vor = [.052, .052, .045, .036, .025][i], r = [.0135, .0105, .01, .0095, .009][i], z0 = .118 - i * .004; zehen.push(cap(q(147 + quer, 736 - r / U - 1, z0), q(147 + quer - vor * .36 / U, 736 - r / U - .5, z0 + vor), r * 1.15, r)); }
    return {
      arm: [cap(q(...SCHULTER, -.008), q(...ELLBOGEN, -.012), .052, .036), cap(q(...ELLBOGEN, -.012), q(...HAND, .004), .036, .023), ell(q(102, 272, -.008), [.043, .085, .04])],
      hand: [ell(q(77, 375, .008), [.036, .05, .017]), cap(q(68, 366, .012), q(55, 382, .018), .0135, .0115), cap(q(55, 382, .018), q(46, 396, .02), .0105, .0075)],
      finger: [[65, 58, 421], [73, 68, 428], [81, 78, 427], [88.5, 87, 418]].map(([a, b, y]) => cap(q(a, 388, .009), q(b, y, .016), .0092, .0072)),
      bein: [cap(q(163, 362), q(161, 488, .004), .089, .056), cap(q(161, 488, .004), q(161, 708, -.014), .056, .03), ell(q(159, 556, -.016), [.056, .15, .058])],
      fuss: [ell(q(163, 715, -.024), [.034, .044, .037]), cap(q(161, 706, -.008), q(149, 724, .1), .032, .025), ell(q(149, 725, .1), [.047, .026, .056]), ...zehen] }; };
  const L = seite(-1), R = seite(1);
  const arm = (x, y, z) => { const S = x < 0 ? L : R; let a = smin(Math.min(S.arm[0](x, y, z), S.arm[1](x, y, z)), S.arm[2](x, y, z), .03); if (y < .99) { let h = 1; for (const f of S.hand) h = smin(h, f(x, y, z), .014); let n = 1; for (const f of S.finger) n = Math.min(n, f(x, y, z)); a = smin(a, smin(h, n, .008), .03); } return a; };
  const rest = (x, y, z) => {
    let d = 1; if (y > 1.4) { let k = 1; for (const f of kopf) k = smin(k, f(x, y, z), .04); for (const f of ohren) k = smin(k, f(x, y, z), .008); d = smin(k, hals(x, y, z), .022); }
    if (y > .66) { let r = 1; for (const f of rumpf) r = smin(r, f(x, y, z), .07); d = smin(d, r, .05); }
    if (y < 1.05) { const S = x < 0 ? L : R; let b = smin(Math.min(S.bein[0](x, y, z), S.bein[1](x, y, z)), S.bein[2](x, y, z), .03); if (y < .2) { let u = 1; for (const f of S.fuss) u = smin(u, f(x, y, z), .012); b = smin(b, u, .03); } d = smin(d, b, .045); }
    return d;
  };
  return { arm, rest, alles: (x, y, z) => y > .7 && y < 1.6 && Math.abs(x) > .1 ? smin(rest(x, y, z), arm(x, y, z), .035) : rest(x, y, z) };
}
// Grobes Netz für den Körper, feines für Kopf, Hände und Füsse. Beide zeigen dieselbe Fläche und überlappen am Rand.
function koerperNetz() {
  const K = koerper(), s = .0125, fein = [[[158, -8], [242, 100], -.11, .14, .008]]; for (const m of [0, 1]) for (const [a, b, z0, z1, t] of [[[38, 344], [106, 434], -.03, .05, .0042], [[110, 676], [186, 739], -.09, .2, .0055]]) fein.push(m ? [[400 - b[0], a[1]], [400 - a[0], b[1]], z0, z1, t] : [a, b, z0, z1, t]);
  const kasten = fein.map(([a, b, z0, z1, t]) => ({ lo: [X(a[0]), Y(b[1]), z0], hi: [X(b[0]), Y(a[1]), z1], t })), pos = [], nor = [], ix = [];
  const dazu = (g, weg) => { const o = pos.length / 3, p = g.attributes.position.array, i = g.index.array; for (const v of p) pos.push(v); for (const v of g.attributes.normal.array) nor.push(v); for (let k = 0; k < i.length; k += 3) if (!weg || !weg(p, i[k], i[k + 1], i[k + 2])) ix.push(i[k] + o, i[k + 1] + o, i[k + 2] + o); };
  dazu(netz(K.alles, [-.42, -.02, -.2], [.42, 1.9, .22], s), (p, ...e) => kasten.some((q) => e.every((v) => [0, 1, 2].every((d) => p[v * 3 + d] > q.lo[d] + s * 1.3 && p[v * 3 + d] < q.hi[d] - s * 1.3))));
  for (const q of kasten) dazu(netz(K.alles, q.lo, q.hi, q.t));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix);
  const arm = new Float32Array(pos.length / 3); for (let i = 0; i < arm.length; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; if (y > .6 && y < 1.6) arm[i] = Math.max(0, Math.min(1, (K.rest(x, y, z) - K.arm(x, y, z)) / .03 + .5)); }
  g.userData.arm = arm; return g;
}
// Winkel vom Schultergelenk zum Punkt, den der hängende Arm nach der Länge l erreicht (grösser = steiler)
function armWinkel(l) { const a = [SCHULTER[0] - ELLBOGEN[0], ELLBOGEN[1] - SCHULTER[1]], b = [ELLBOGEN[0] - HAND[0], HAND[1] - ELLBOGEN[1]], la = Math.hypot(...a), t = Math.max(0, Math.min(1, (l - la) / Math.hypot(...b))); return l <= la ? Math.atan2(a[1], a[0]) : Math.atan2(a[1] + b[1] * t, a[0] + b[0] * t); }
const ABSTAND = .09; // unter Kleidern steht der Arm ein wenig weiter ab
const weich = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };

// ── Kleidung: aus der Silhouette wird ein rundes Volumen (Poisson-Aufblasung, Querschnitt ≈ Ellipse) ──
function maskeLesen(cv, n) {
  const h = Math.round(n * cv.height / cv.width), c = canvas2d(n, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, n, h);
  const d = g.getImageData(0, 0, n, h).data, m = new Uint8Array(n * h); let a = new Float32Array(n * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
  for (let k = 0; k < 2; k++) { const q = a.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; q[i] = a[i] * .4 + (a[i - 1] + a[i + 1] + a[i - n] + a[i + n]) * .15; } a = q; }
  for (let i = 0; i < m.length; i++) m[i] = a[i] > .5 ? 1 : 0; return { m, a, w: n, h };
}
function rahmen({ m, w, h }) { let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; }
// Farbe über den Rand hinausziehen, damit an der Seitennaht nichts Durchsichtiges erscheint.
function randFuellen(cv) { const o = canvas2d(cv.width, cv.height), g = o.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'destination-in'; for (let a = 0; a < 8; a++) g.drawImage(cv, Math.cos(a * Math.PI / 4) * 5, Math.sin(a * Math.PI / 4) * 5); g.globalCompositeOperation = 'destination-over'; for (const r of [2, 5, 9, 15, 24, 36]) for (let a = 0; a < 12; a++) g.drawImage(o, Math.cos(a * Math.PI / 6) * r, Math.sin(a * Math.PI / 6) * r); return o; }
// Blendet aus, was unter einem anderen Kleid steckt: Attribut schnitt > 0 heisst «verdeckt»
const schnittShader = (s) => { s.vertexShader = 'attribute float schnitt; varying float vSchnitt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSchnitt = schnitt;'); s.fragmentShader = 'varying float vSchnitt;\n' + s.fragmentShader.replace('void main() {', 'void main() {\nif (vSchnitt > 0.) discard;'); };
// schicht: 0 = innerste am Oberkörper. oeffnung(y) liefert [links, rechts] der offenen Vorderseite, alles als Anteil am Foto.
export function kleidBauen({ vorne, hinten, feld, art, kragen, tiefe, schicht = 0, oeffnung = null, futter = null }) {
  const n = 176, M = maskeLesen(vorne, n), { m, a, w, h } = M, b = rahmen(M), oben = art === 'oben';
  // Ausschnitt für den Hals nur vorne
  const loch = (x, y) => { if (oeffnung) { const [l, r] = oeffnung(y / h); if (x / w > l && x / w < r) return true; } return kragen && ((x / w - kragen[0]) / kragen[2]) ** 2 + ((y / h - kragen[1]) / kragen[3]) ** 2 < 1; };
  // Offene Enden: Saum, Ärmel, Bund. Dort bleibt der Stoff rund statt zuzulaufen.
  // offen(x, y, senkrecht): (x, y) liegt ausserhalb, senkrecht = Nachbar ober-/unterhalb.
  let offen, arme = null, ende = b.y1;
  if (oben) {
    // Rumpf = das zusammenhängende Stück in der Mitte; Ärmel dürfen bis unter den Saum hängen
    const cx = Math.round((b.x0 + b.x1) / 2); while (ende > b.y0 + 5 && !m[ende * w + cx]) ende--;
    const zeile = Math.round(b.y0 + (ende - b.y0) * .93); let l = cx, r = cx; while (l > 0 && m[zeile * w + l - 1]) l--; while (r < w - 1 && m[zeile * w + r + 1]) r++;
    const ecke = (s) => { let A = null, B = null; for (let y = b.y0; y <= b.y1; y++) for (let x = 0; x < w; x++) if (m[y * w + x] && (s < 0 ? x < l - 3 : x > r + 3)) { if (!A || (s < 0 ? x < A[0] : x > A[0])) A = [x, y]; if (!B || y > B[1]) B = [x, y]; } return A && B ? [A, B] : null; };
    const el = ecke(-1), er = ecke(1), hinter = (e, x, y, s) => { if (!e) return false; const dx = e[1][0] - e[0][0], dy = e[1][1] - e[0][1], L = Math.hypot(dx, dy) || 1, q = ((x - e[0][0]) * dx + (y - e[0][1]) * dy) / L; return (dx * (y - e[0][1]) - dy * (x - e[0][0])) / L * s > -1.6 && q > -.4 && q < L + .4; };
    const mitte = (e) => e && [feld.x + (e[0][0] + e[1][0]) / 2 / w * feld.w, feld.y + (e[0][1] + e[1][1]) / 2 / h * feld.h]; arme = [mitte(el), mitte(er)];
    offen = (x, y, v) => (v && y > zeile && x > l - 4 && x < r + 4) || (x < l - 2 && hinter(el, x, y, 1)) || (x > r + 2 && hinter(er, x, y, -1));
  } else offen = (x, y, v) => v && (y < b.y0 + (b.y1 - b.y0) * .05 || y > b.y0 + (b.y1 - b.y0) * .97);
  // Haltung: Auf dem Foto liegen Ärmel und Hosenbeine gespreizt. Ärmel drehen sich um die Schulter zum hängenden Arm,
  // Hosenbeine rücken unterhalb des Schritts zusammen. biege(x, y) liefert die neue Stelle und den Drehwinkel.
  const ex = (x) => feld.x + (x + .5) / w * feld.w, ey = (y) => feld.y + (y + .5) / h * feld.h, cx = Math.round((b.x0 + b.x1) / 2); let biege = (x, y) => [x, y, 0];
  if (oben) {
    const seiten = [-1, 1].map((s, k) => {
      if (!arme[k]) return null; let pit = null, zahl = 0; const rand = new Float32Array(h).fill(-1);
      for (let y = b.y0 + Math.round((ende - b.y0) * .15); y < ende; y++) { if (!m[y * w + cx]) continue; let x = cx; while (x > 0 && x < w - 1 && m[y * w + x + s]) x += s; let da = false; for (let q = x + 2 * s; q >= 0 && q < w; q += s) if (m[y * w + q]) { da = true; break; } if (da) { zahl++; pit ||= [x, y]; rand[y] = Math.abs(ex(x) - 200) + feld.w / w * 1.2; } }
      if (!pit || zahl < 4) return null; let letzte = h - 1; while (rand[letzte] < 0) letzte--; rand.fill(1e3, letzte + 1); let top = b.y0; while (top < pit[1] && !m[top * w + pit[0]]) top++;
      const S = [ex(pit[0]), Math.min(ey(top) + 24, ey(pit[1]))], dx = s * (arme[k][0] - S[0]), dy = arme[k][1] - S[1], l = Math.hypot(dx, dy); if (l < 25) return null;
      const w0 = armWinkel(l) - ABSTAND, zx = l * Math.cos(w0) + (200 - SCHULTER[0]) - s * (S[0] - 200), zy = l * Math.sin(w0) + SCHULTER[1] - S[1]; // dort hängt der Arm auf dieser Höhe
      return { s, S, rand, d: Math.max(0, Math.min(1.2, Math.atan2(zy, zx) - Math.atan2(dy, dx))) };
    });
    biege = (x, y) => { const q = seiten[x < 200 ? 0 : 1]; if (!q) return [x, y, 0]; const zeile = Math.round((y - feld.y) / feld.h * h - .5), rumpf = Math.abs(x - 200) < (q.rand[zeile] ?? -1); const dx = q.s * (x - q.S[0]), dy = y - q.S[1], gew = weich(-14, 20, dx), a = q.d * gew; if (!a) return [x, y, 0, rumpf ? 0 : gew]; return [q.S[0] + q.s * (dx * Math.cos(a) - dy * Math.sin(a)), q.S[1] + dx * Math.sin(a) + dy * Math.cos(a), a * q.s, rumpf ? 0 : gew]; };
    arme = arme.map((e) => e && biege(...e).slice(0, 2));
  } else {
    let schritt = b.y0; for (let y = b.y1 - 6; y > b.y0; y--) if (m[y * w + cx]) { schritt = y; break; }
    const breit = feld.w / w, weite = [-1, 1].map((s) => {
      const luft = [], fuss = Math.round(b.y1 - (b.y1 - b.y0) * .04); let innen = 0, aussen = 0;
      for (let y = 0; y < h; y++) { let x = cx; while (x > 0 && x < w - 1 && !m[y * w + x]) x += s; luft[y] = Math.max(0, Math.abs(x - cx) - 1); if (y === fuss) { innen = Math.abs(x - cx); let q = x; while (q > 0 && q < w - 1 && m[y * w + q]) q += s; aussen = Math.abs(q - cx); } }
      const ziel = Math.max(0, (innen + aussen) / 2 * breit - Math.max(40, (aussen - innen) / 2 * breit + 1)), v = new Float32Array(h);
      for (let y = schritt; y < h; y++) v[y] = Math.min(ziel * Math.min(1, (y - schritt) / (fuss - schritt)), y > b.y1 ? 1e3 : luft[y] * breit);
      for (let k = 0; k < 6; k++) for (let y = 1; y < h - 1; y++) v[y] = Math.min(v[y], (v[y - 1] + v[y] + v[y + 1]) / 3 + .2); return v;
    });
    if (b.y1 - schritt > 20) biege = (x, y) => { const v = weite[x < 200 ? 0 : 1], q = Math.max(0, Math.min(h - 1.001, (y - feld.y) / feld.h * h - .5)), i = q | 0, r = v[i] + (v[i + 1] - v[i]) * (q - i); return [x + (x < 200 ? r : -r), y, 0]; };
  }
  const px = Math.sqrt(feld.w / w * feld.h / h) * U, u = new Float32Array(w * h);
  // Je Punkt einmal zählen, wie viele Nachbarn an einem offenen Ende liegen (ausserhalb ist u immer 0).
  const frei = new Float32Array(w * h), lang = oben && arme.some((e) => e && Math.hypot(Math.abs(e[0] - 200), e[1] - SCHULTER[1]) > 190);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (m[y * w + x]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = y * w + x, j = (y + dy) * w + x + dx; if (m[j]) continue; if (offen(x + dx, y + dy, dy !== 0)) frei[i]++; else if (lang) { const f = Math.max(.25, Math.min(1, (a[i] - .5) / (a[i] - a[j] || 1))); frei[i] -= (1 - f) / f; } }
  for (let it = 0; it < 420; it++) for (let y = 1; y < h - 1; y++) for (let x = 1 + ((y + it) & 1), i = y * w + x; x < w - 1; x += 2, i += 2)
    if (m[i]) u[i] += 1.75 * ((u[i + 1] + u[i - 1] + u[i + w] + u[i - w] + 2 * px * px) / Math.max(1, 4 - frei[i]) - u[i]);
  const z = new Float32Array(w * h), bund = (y) => { if (oben) return 1; const t = Math.min(1, (y - b.y0) / (b.y1 - b.y0) / .6); return .94 + .06 * t * t * (3 - 2 * t); }; // Bund schmaler, damit er unter das Oberteil passt
  for (let i = 0; i < z.length; i++) if (m[i]) z[i] = tiefe * Math.tanh((lang ? (Math.sqrt(Math.max(u[i], 0) + 1e-4) - .01) * 1.12 : Math.sqrt(Math.max(u[i], 0))) / tiefe) * bund(i / w | 0) + .002;
  // Sehr dunkle Stoffe leicht anheben, damit Falten sichtbar bleiben
  const pd = vorne.getContext('2d').getImageData(0, 0, vorne.width, vorne.height).data; let hs = 0, hn = 0; for (let i = 0; i < pd.length; i += 64) if (pd[i + 3] > 200) { hs += pd[i] + pd[i + 1] + pd[i + 2]; hn += 3; } const hell = hs / hn < 45 ? 2.1 : hs / hn < 90 ? 1.35 : 1;
  const gruppe = new T.Group();
  const tex = (bild, seite) => {
    const c = randFuellen(bild), g = c.getContext('2d');
    if (seite > 0 && kragen) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(kragen[0] * c.width, kragen[1] * c.height, kragen[2] * c.width, kragen[3] * c.height, 0, 0, 7); g.fill(); }
    if (seite > 0 && oeffnung) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); for (let k = -2; k <= 62; k++) g.lineTo(oeffnung(k / 60)[0] * c.width, k / 60 * c.height); for (let k = 62; k >= -2; k--) g.lineTo(oeffnung(k / 60)[1] * c.width, k / 60 * c.height); g.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  // Rückseite spiegeln und auf die Silhouette der Vorderseite einpassen
  const B = maskeLesen(hinten, n), bb = rahmen(B), hc = canvas2d(vorne.width, vorne.height), hg = hc.getContext('2d'), f = vorne.width / w, fh = hinten.width / n;
  hg.translate(hc.width, 0); hg.scale(-1, 1);
  hg.drawImage(randFuellen(hinten), bb.x0 * fh, bb.y0 * fh, (bb.x1 - bb.x0 + 1) * fh, (bb.y1 - bb.y0 + 1) * fh, hc.width - (b.x1 + 1) * f, b.y0 * f, (b.x1 - b.x0 + 1) * f, (b.y1 - b.y0 + 1) * f);
  for (const s of [1, -1]) {
    // Die Kante folgt genau der Silhouette (Schnittpunkte je Gitterkante). Beide Hälften teilen sie, darum ist die Naht dicht.
    const pos = [], uv = [], ix = [], rand = [], arm = [], nr = new Map(), dick = s < 0 ? .92 : 1;
    const punkt = (x, y, zz, r) => { const [nx, ny, wi, gew] = biege(ex(x), ey(y)); arm.push(gew > .5 ? 1 : 0); pos.push(X(nx), Y(ny), s * zz * dick - .004); if (r && wi) r = [r[0] * Math.cos(wi) + r[1] * Math.sin(wi), r[1] * Math.cos(wi) - r[0] * Math.sin(wi)]; uv.push((x + .5) / w, 1 - (y + .5) / h); if (r) rand.push([pos.length / 3 - 1, r]); return pos.length / 3 - 1; };
    const innen = (x, y) => { const k = y * w + x; if (!nr.has(k)) nr.set(k, punkt(x, y, z[k])); return nr.get(k); };
    const kante = (x0, y0, x1, y1) => { let p = y0 * w + x0, q = y1 * w + x1; const k = -1 - (Math.min(p, q) * 2 + (y0 !== y1 ? 1 : 0)); if (nr.has(k)) return nr.get(k); if (!m[p]) { [x0, y0, x1, y1] = [x1, y1, x0, y0]; [p, q] = [q, p]; }
      const f = Math.max(.02, Math.min(.98, (a[p] - .5) / (a[p] - a[q] || 1))), o = offen(x1, y1, y0 !== y1), G = (c, d) => { const g = Math.max(1, Math.min(w - 2, c)), e = Math.max(1, Math.min(h - 2, d)), j = e * w + g; return [a[j - 1] - a[j + 1], a[j - w] - a[j + w]]; }, g = G(x0, y0), L = Math.hypot(...g) || 1;
      nr.set(k, punkt(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, o ? z[p] : 0, o ? null : [g[0] / L, -g[1] / L])); return nr.get(k); };
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
      const E = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], v = []; for (let k = 0; k < 4; k++) { const A = E[k], B = E[(k + 1) % 4], ma = m[A[1] * w + A[0]], mb = m[B[1] * w + B[0]]; if (ma) v.push(innen(...A)); if (ma !== mb) v.push(kante(...A, ...B)); }
      for (let k = 2; k < v.length; k++) s > 0 ? ix.push(v[0], v[k], v[k - 1]) : ix.push(v[0], v[k - 1], v[k]);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('schnitt', new T.Float32BufferAttribute(new Float32Array(arm.length).fill(-9), 1)); g.userData.arm = arm; g.setIndex(ix); g.computeVertexNormals();
    for (const [k, r] of rand) g.attributes.normal.setXYZ(k, r[0] * .97, r[1] * .97, s * .24);
    const mat = new T.MeshStandardMaterial({ map: tex(s > 0 ? vorne : hc, s), roughness: .92, alphaTest: .5, alphaToCoverage: true, side: T.DoubleSide }); mat.color.setScalar(hell); mat.polygonOffset = true; mat.polygonOffsetUnits = oben ? -11000 - schicht * 1500 : -4000; mat.onBeforeCompile = schnittShader; // Oberteil liegt immer über der Hose, die Hose über der Haut
    const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; gruppe.add(o);
    // Offene Jacke: innen sieht man das Futter statt der Aussenseite
    if (oeffnung) { mat.side = T.FrontSide; const c = new T.Color(futter || '#555'), fm = mat.clone(); fm.map = mat.map; fm.side = T.BackSide; fm.onBeforeCompile = (q) => { schnittShader(q); q.fragmentShader = q.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = diffuse;'); }; fm.color = c; fm.emissive = c.clone().multiplyScalar(.3); const i = new T.Mesh(g, fm); i.receiveShadow = true; gruppe.add(i); }
  }
  // Dunkle Trennwand im Innern, damit man seitlich nicht durch beide Ärmel hindurchsieht
  if (oben && !oeffnung) { const c = canvas2d(1, 1), g = c.getContext('2d'); g.drawImage(vorne, vorne.width * .4, vorne.height * .4, vorne.width * .2, vorne.height * .2, 0, 0, 1, 1); const [r, gr, bl] = g.getImageData(0, 0, 1, 1).data, yo = ey(b.y0) + 38, yu = ey(ende) - 12;
    const wand = new T.Mesh(new T.PlaneGeometry(.15, (yu - yo) * U), new T.MeshBasicMaterial({ color: new T.Color(`rgb(${r},${gr},${bl})`).multiplyScalar(.3), side: T.DoubleSide })); wand.rotation.y = Math.PI / 2; wand.position.set(0, Y((yo + yu) / 2), 0); gruppe.add(wand); }
  // Prüft, ob ein Punkt sicher unter dem Stoff liegt; dort wird die Figur ausgeblendet.
  const R = 5, RW = 160, RH = 310, raster = new Uint8Array(RW * RH), frei0 = (i, j) => i < R || j < R || i >= w - R || j >= h - R || [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]].some(([dx, dy]) => !m[(j + dy) * w + i + dx] || loch(i + dx * 1.6, j + dy * 1.6));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!frei0(i, j)) { const [x, y] = biege(ex(i), ey(j)), p = Math.round(x / 2.5), q = Math.round(y / 2.5); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (p + dx >= 0 && p + dx < RW && q + dy >= 0 && q + dy < RH) raster[(q + dy) * RW + p + dx] = 1; }
  gruppe.userData.deckt = (x, y) => { const p = Math.round(x / 2.5), q = Math.round(y / 2.5); return p >= 0 && q >= 0 && p < RW && q < RH && raster[q * RW + p] === 1; };
  gruppe.userData.arme = arme; { const sp = [], yb = Math.min(b.y1, b.y0 + Math.round((b.y1 - b.y0) * .03)); let l = b.x0, r = b.x1; while (l < r && !m[yb * w + l]) l++; while (r > l && !m[yb * w + r]) r--; for (let x = 0; x < w; x++) { let y = b.y0; while (y < h - 1 && !m[y * w + x]) y++; sp[x] = ey(y); } gruppe.userData.von = (x) => { const q = Math.max(l + 3, Math.min(r - 3, (x - feld.x) / feld.w * w - .5)), i = q | 0; return sp[i] + ((sp[i + 1] ?? sp[i]) - sp[i]) * (q - i); }; }
  gruppe.userData.bis = ey(ende); // sichtbare Höhe des Kleids
  // Wie tief ein Punkt (auf Arm oder Rumpf) unter diesem Oberteil steckt; negativ = sichtbar. Gilt für Haut und innere Schichten.
  const laenge = [0, 1].map((s) => { const e = arme?.[s]; return e ? Math.hypot((s ? 400 - e[0] : e[0]) - SCHULTER[0], e[1] - SCHULTER[1]) - 12 : 0; }), bis = gruppe.userData.bis; gruppe.userData.laenge = Math.max(...laenge); gruppe.userData.offen = !!oeffnung;
  gruppe.userData.deckung = (x, y, z, amArm) => {
    const quer = Math.abs(x - 200); if (amArm) return laenge[x < 200 ? 0 : 1] - Math.hypot(quer - 200 + SCHULTER[0], y - SCHULTER[1]);
    let q = Math.min(y - 88, bis - 8 - y, Math.max(quer - 33, y - 142)); if (oeffnung && z > -.01) { const [l, r] = oeffnung((y - feld.y) / feld.h); q = Math.min(q, Math.max(feld.x + l * feld.w - x, x - feld.x - r * feld.w) - 14); } return q;
  };
  gruppe.userData.saum = Y(feld.y + ende / h * feld.h);
  return gruppe;
}

// ── Schuhe und Caps: feste 3D-Formen in den Farben des Fotos ──
function schuhe(ober, sohle, senkel) {
  const g = new T.Group(), f = (x, y, z) => { let d = ell([0, .052, .075], [.046, .044, .1])(x, y, z); d = smin(d, ell([0, .062, -.028], [.041, .058, .056])(x, y, z), .05); d = smin(d, cap([0, .07, .01], [0, .112, -.018], .043, .043)(x, y, z), .04); d = Math.max(d, .024 - y, y - .118 - z * -.12); return d; };
  const o = new T.Mesh(netz(f, [-.07, 0, -.11], [.07, .15, .2], .006), new T.MeshStandardMaterial({ color: ober, roughness: .65 }));
  const s = new T.Shape(); s.moveTo(-.036, -.075); s.bezierCurveTo(-.05, 0, -.056, .06, -.05, .12); s.bezierCurveTo(-.044, .2, .044, .2, .05, .12); s.bezierCurveTo(.056, .06, .046, 0, .036, -.075); s.bezierCurveTo(.03, -.1, -.03, -.1, -.036, -.075);
  const so = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .015, bevelSize: .004, bevelThickness: .005, bevelSegments: 3, curveSegments: 24 }), new T.MeshStandardMaterial({ color: sohle, roughness: .7 })); so.rotation.x = Math.PI / 2; so.position.y = .022; so.scale.set(.93, .92, 1);
  const nah = new T.MeshStandardMaterial({ color: senkel, roughness: .8 }), paar = [];
  for (const m of [-1, 1]) { const e = new T.Group(); e.add(o.clone(), so.clone()); for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.CapsuleGeometry(.0032, .036, 4, 8), nah); b.rotation.z = Math.PI / 2; const lz = .04 + i * .017; b.position.set(0, .057 + .046 * Math.sqrt(1 - ((lz - .075) / .1) ** 2) + (3 - i) * .0045, lz); e.add(b); } e.position.set(X(m < 0 ? 161 : 239), 0, -.008); e.rotation.y = m * .3; paar.push(e); g.add(e); }
  g.traverse((q) => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; q.material.polygonOffset = true; q.material.polygonOffsetUnits = -7000; } }); g.userData.fuss = true; return g;
}
function muetze(farbe) {
  const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: farbe, roughness: .85, side: T.DoubleSide });
  const k = new T.Mesh(new T.SphereGeometry(.101, 48, 26, 0, Math.PI * 2, 0, Math.PI / 2 + .13), mat); k.scale.set(.87, .98, 1.08); g.add(k);
  const s = new T.Shape(); s.absellipse(0, .052, .075, .098, 0, Math.PI * 2); const loch = new T.Path(); loch.absellipse(0, -.012, .083, .092, 0, Math.PI * 2);
  const sg = new T.ShapeGeometry(s, 40), p = sg.attributes.position; const sch = new T.ExtrudeGeometry(s, { depth: .003, bevelEnabled: false, curveSegments: 40 }); const q = sch.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) + q.getX(i) ** 2 * 3.2); sch.computeVertexNormals(); sg.dispose();
  const b = new T.Mesh(sch, mat); b.rotation.x = Math.PI / 2 + .14; b.position.set(0, .004, .054); g.add(b);
  const kn = new T.Mesh(new T.SphereGeometry(.008, 12, 8), mat); kn.position.y = .099; g.add(kn);
  g.position.set(0, Y(35), .012); g.rotation.x = -.08; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}

// ── Bühne ──
const muster = (w, h, f, rx, ry) => { const c = canvas2d(w, h); f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
export async function avatarStarten(leinwand) {
  const R = new T.WebGLRenderer({ canvas: leinwand, alpha: true, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.localClippingEnabled = true;
  const S = new T.Scene(), K = new T.PerspectiveCamera(20, 1, .5, 30), figur = new T.Group(); S.add(figur);
  const hemi = new T.HemisphereLight('#ffffff', '#8d8a86', 1.6), haupt = new T.DirectionalLight('#fff7ea', 2.6), fuell = new T.DirectionalLight('#dbe8ff', .9), kante = new T.DirectionalLight('#ffffff', 2.4);
  haupt.position.set(-2, 3.6, 3.4); fuell.position.set(3, 1.6, 2.4); kante.position.set(1.8, 2.6, -3); haupt.castShadow = true; haupt.shadow.mapSize.set(2048, 2048); Object.assign(haupt.shadow.camera, { left: -1.6, right: 1.6, top: 2.2, bottom: -.6, near: 1, far: 9 }); haupt.shadow.bias = -.0006; haupt.shadow.normalBias = .012; haupt.shadow.radius = 5; haupt.target.position.set(0, .9, 0); S.add(hemi, haupt, haupt.target, fuell, kante);
  const boden = new T.Mesh(new T.PlaneGeometry(6, 6), new T.ShadowMaterial({ opacity: .22 })); boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; S.add(boden);
  const kont = new T.Mesh(new T.PlaneGeometry(1.15, .72), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: muster(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }, 1, 1) })); kont.rotation.x = -Math.PI / 2; kont.position.set(0, .002, .02); S.add(kont);
  const haut = new T.MeshStandardMaterial({ color: '#ddd6cc', roughness: .55 }), geo = koerperNetz(), schnitt = new T.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(-9), 1), leib = new T.Mesh(geo, haut); geo.setAttribute('schnitt', schnitt);
  haut.onBeforeCompile = schnittShader;
  leib.castShadow = leib.receiveShadow = true; figur.add(leib); const voll = geo.index.array.slice();
  // Arme folgen den Ärmeln: Je nach Foto hängen sie steiler oder flacher. Kleine Abweichungen bleiben unverändert.
  const ruhe = geo.attributes.position.array.slice(), ruheN = geo.attributes.normal.array.slice(), istArm = geo.userData.arm; let armStand = '0,0';
  function armeStellen(arme) {
    const winkel = [0, 1].map((s) => { const e = arme?.[s]; if (!e) return 0; const dx = SCHULTER[0] - (s ? 400 - e[0] : e[0]), dy = e[1] - SCHULTER[1], l = Math.hypot(dx, dy); if (l < 30) return 0; return Math.max(-.7, Math.min(.12, Math.atan2(dy, dx) - armWinkel(l))); });
    if (winkel.join() === armStand) return; armStand = winkel.join();
    const p = geo.attributes.position, n = geo.attributes.normal; p.array.set(ruhe); n.array.set(ruheN);
    for (let i = 0; i < p.count; i++) {
      const r = ruhe[i * 3] < 0 ? 1 : -1, w = winkel[r > 0 ? 0 : 1] * istArm[i]; if (!w) continue; const x = r * ruhe[i * 3] / U + 200 - SCHULTER[0], y = 736 - ruhe[i * 3 + 1] / U - SCHULTER[1], a = w * weich(-10, 45, y), c = Math.cos(a), d = Math.sin(a); if (!a) continue;
      p.setXY(i, r * (x * c + y * d + SCHULTER[0] - 200) * U, (736 - SCHULTER[1] - (y * c - x * d)) * U); const nx = r * ruheN[i * 3], ny = -ruheN[i * 3 + 1]; n.setXY(i, r * (nx * c + ny * d), -(ny * c - nx * d));
    }
    p.needsUpdate = n.needsUpdate = true;
  }
  const plaetze = {};
  let buehne = { cx: .5, cy: .5, h: .8 }, W = 1, H = 1, drehZiel = null, tempo = 0, schmutz = true, sichtbar = false, sprung = 1; const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  function anziehen(teile) {
    for (const k of ['unten', 'schuhe', 'kopf']) { const neu = teile[k] || null; if (plaetze[k] === neu) continue; if (plaetze[k]) figur.remove(plaetze[k]); if (neu) figur.add(neu); plaetze[k] = neu; }
    // Oberkörper: beliebig viele Schichten, innerste zuerst
    const o = [teile.oben || []].flat(); for (const g of plaetze.oben || []) if (!o.includes(g)) figur.remove(g); for (const g of o) if (g.parent !== figur) figur.add(g); plaetze.oben = o;
    const u = plaetze.unten, fu = plaetze.schuhe, ks = o.map((g) => g.userData), zu = ks.filter((k) => !k.offen); if (u) for (const m of u.children) m.material.clippingPlanes = zu.length ? [new T.Plane(new T.Vector3(0, -1, 0), Math.min(...zu.map((k) => k.saum)) + .03)] : null;
    // Was unter äusseren Schichten steckt, wird weggeschnitten, damit nichts durchsticht
    for (const [g, drueber] of [...o.map((g, i) => [g, ks.slice(i + 1)]), ...(u ? [[u, ks]] : [])]) for (const m of g.children) {
      const s = m.geometry.attributes.schnitt; if (!s || (!drueber.length && !m.userData.beschnitten)) continue; m.userData.beschnitten = drueber.length > 0; const p = m.geometry.attributes.position, arm = m.geometry.userData.arm;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) / U + 200, y = 736 - p.getY(i) / U, z = p.getZ(i); let q = -9; for (const k of drueber) q = Math.max(q, k.deckung(x, y, z, arm[i])); s.setX(i, Math.min(9, q)); } s.needsUpdate = true;
    }
    armeStellen([...ks].sort((a, b) => b.laenge - a.laenge)[0]?.arme);
    const p = geo.attributes.position, weg = new Uint8Array(p.count), hl = u?.userData;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / U + 200, y = 736 - p.getY(i) / U;
      // Was sicher im Kleid steckt, wird ausgeblendet: Rumpf neben dem Ausschnitt, Arm im Ärmel, Beine in der Hose.
      // schnitt > 0 heisst «steckt im Kleid»; der Übergang wird im Bild genau an der Kante geschnitten.
      let q = -9; for (const k of ks) q = Math.max(q, k.deckung(x, y, p.getZ(i), istArm[i] >= .5)); if (hl && istArm[i] < .5) q = Math.max(q, Math.min(y - hl.von(x) - 4, hl.bis - 3 - y));
      if (fu) q = Math.max(q, y - 702); schnitt.setX(i, Math.max(-9, Math.min(9, q)));
      if (q > 0 || ks.some((k) => k.deckt(x, y)) || hl?.deckt(x, y)) weg[i] = 1;
    }
    const ix = []; for (let i = 0; i < voll.length; i += 3) if (!(weg[voll[i]] && weg[voll[i + 1]] && weg[voll[i + 2]])) ix.push(voll[i], voll[i + 1], voll[i + 2]); geo.setIndex(ix); schnitt.needsUpdate = true; schmutz = true;
  }
  function kamera(w, h, b) { const d = 6.2, hoch = 2.02, sicht = hoch / b.h; K.fov = 2 * Math.atan(sicht / 2 / d) * 180 / Math.PI; K.aspect = w / h; K.position.set(0, 1.12, d); K.lookAt(0, .925, 0); K.setViewOffset(w, h, w * (.5 - b.cx), h * (.5 - b.cy), w, h); K.updateProjectionMatrix(); }
  function zeichnen() { kamera(W, H, buehne); const s = 1 + Math.sin(Math.min(1, sprung) * Math.PI) * .012; figur.scale.set(s, 1, s); R.render(S, K); }
  let zuvor = 0; function takt(t) {
    requestAnimationFrame(takt); const dt = Math.min(50, t - zuvor) / 1000; zuvor = t; if (!sichtbar) return;
    if (sprung < 1) { sprung += dt * 3.4; schmutz = true; }
    if (drehZiel !== null) { const d = drehZiel - figur.rotation.y; figur.rotation.y += ruhig.matches ? d : d * Math.min(1, dt * 7); if (Math.abs(d) < .003) { figur.rotation.y = drehZiel; drehZiel = null; } schmutz = true; }
    else if (Math.abs(tempo) > .0004) { figur.rotation.y += tempo; tempo *= ruhig.matches ? 0 : .94; schmutz = true; }
    if (schmutz) { schmutz = false; zeichnen(); }
  } requestAnimationFrame(takt);
  leinwand.addEventListener('webglcontextrestored', () => { schmutz = true; });
  const halb = () => Math.cos(figur.rotation.y) < 0;
  return {
    anziehen(t, wippen) { anziehen(t); if (wippen && !ruhig.matches) sprung = 0; },
    buehne(w, h, b) { if (w !== W || h !== H) { W = w; H = h; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); } buehne = b; schmutz = true; },
    traegt: (g) => Object.values(plaetze).flat().includes(g),
    zeigen(v) { sichtbar = v; leinwand.style.visibility = v ? 'visible' : 'hidden'; schmutz = true; },
    stil({ licht, hautton, schatten, wurf = .2 }) { boden.material.opacity = wurf; hemi.intensity = licht[0]; haupt.intensity = licht[1]; kante.intensity = licht[2]; R.toneMappingExposure = licht[3]; haut.color.set(hautton); kont.material.opacity = schatten; schmutz = true; },
    drehen(dx) { drehZiel = null; tempo = dx; figur.rotation.y += dx; schmutz = true; }, halten() { tempo = 0; drehZiel = null; }, stoss(d) { drehZiel = (drehZiel ?? figur.rotation.y) + d; },
    wenden() { tempo = 0; const n = Math.round(figur.rotation.y / Math.PI); drehZiel = (n + 1) * Math.PI; }, istHinten: halb, winkel(w) { drehZiel = null; tempo = 0; figur.rotation.y = w; schmutz = true; },
    // Vorschaubild mit derselben Grafikfläche rechnen, danach den Zustand zurücksetzen
    bild(teile, w, h, b, w0 = -.35) {
      const alt = { ...plaetze }, r = figur.rotation.y, pr = R.getPixelRatio(); anziehen(teile); if (![teile.oben || []].flat().length && !teile.unten) leib.visible = false; boden.visible = false; kont.visible = !!teile.unten; figur.rotation.y = w0; figur.scale.set(1, 1, 1);
      R.setPixelRatio(1); R.setSize(w, h, false); kamera(w, h, b); R.render(S, K); const c = canvas2d(w, h); c.getContext('2d').drawImage(leinwand, 0, 0);
      leib.visible = kont.visible = true; boden.visible = true; figur.rotation.y = r; anziehen(alt); R.setPixelRatio(pr); R.setSize(W, H, false); schmutz = true; return c.toDataURL('image/png');
    },
    schuhe, muetze,
  };
}
export function entsorgen(g) { g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); }

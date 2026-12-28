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
function koerper() {
  const kopf = [ell(P(200, 40, .006), [.076, .092, .094]), ell(P(200, 62, .03), [.053, .066, .062]), ell(P(200, 52, .098), [.011, .026, .016])], hals = cap(P(200, 78, -.012), P(200, 124, -.016), .047, .053);
  const rumpf = [ell(P(200, 178, .004), [.168, .185, .102]), ell(P(200, 255), [.142, .19, .09]), ell(P(200, 325, -.008), [.166, .13, .108]), cap(P(142, 146, -.01), P(258, 146, -.01), .048, .048), cap(P(172, 118, -.012), P(150, 138, -.012), .036, .04), cap(P(228, 118, -.012), P(250, 138, -.012), .036, .04)];
  const seite = (m) => { const q = (x, y, z) => P(m < 0 ? x : 400 - x, y, z); return {
    arm: [cap(q(132, 148, -.008), q(76, 212, -.01), .047, .037), cap(q(76, 212, -.01), q(37, 308, .002), .037, .023), ell(q(29, 332, .008), [.022, .042, .019]), cap(q(25, 346, .01), q(19, 366, .016), .016, .01), cap(q(35, 324, .02), q(39, 342, .034), .011, .009)],
    bein: [cap(q(166, 345), q(150, 510, .008), .086, .058), cap(q(150, 510, .008), q(142, 585, -.008), .058, .05), cap(q(142, 585, -.008), q(137, 700, -.012), .05, .034), ell(q(134, 716, .045), [.04, .034, .108]), ell(q(137, 712, -.03), [.034, .042, .04])] }; };
  const L = seite(-1), R = seite(1);
  return (x, y, z) => {
    let k = 1; for (const f of kopf) k = smin(k, f(x, y, z), .04); k = smin(k, hals(x, y, z), .022);
    let r = 1; if (y > .7) for (const f of rumpf) r = smin(r, f(x, y, z), .07);
    let d = smin(k, r, .05); const S = x < 0 ? L : R;
    if (y > .85) { let a = 1; for (const f of S.arm) a = smin(a, f(x, y, z), .008); d = smin(d, a, .045); }
    if (y < 1.05) { let b = 1; for (const f of S.bein) b = smin(b, f(x, y, z), .008); d = smin(d, b, .05); }
    return d;
  };
}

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
export function kleidBauen({ vorne, hinten, feld, art, kragen, tiefe }) {
  const n = 176, M = maskeLesen(vorne, n), { m, a, w, h } = M, b = rahmen(M), oben = art === 'oben';
  // Ausschnitt für den Hals nur vorne
  const loch = (x, y) => kragen && ((x / w - kragen[0]) / kragen[2]) ** 2 + ((y / h - kragen[1]) / kragen[3]) ** 2 < 1;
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
  const px = feld.w * U / w, u = new Float32Array(w * h);
  // Je Punkt einmal zählen, wie viele Nachbarn an einem offenen Ende liegen (ausserhalb ist u immer 0).
  const frei = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (m[y * w + x]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!m[(y + dy) * w + x + dx] && offen(x + dx, y + dy, dy !== 0)) frei[y * w + x]++;
  for (let it = 0; it < 420; it++) for (let y = 1; y < h - 1; y++) for (let x = 1 + ((y + it) & 1), i = y * w + x; x < w - 1; x += 2, i += 2)
    if (m[i]) u[i] += 1.75 * ((u[i + 1] + u[i - 1] + u[i + w] + u[i - w] + frei[i] * u[i] + 2 * px * px) / 4 - u[i]);
  const z = new Float32Array(w * h), bund = (y) => { if (oben) return 1; const t = Math.min(1, (y - b.y0) / (b.y1 - b.y0) / .6); return .58 + .42 * t * t * (3 - 2 * t); }; // Bund schmaler, damit er unter das Oberteil passt
  for (let i = 0; i < z.length; i++) if (m[i]) z[i] = tiefe * Math.tanh(Math.sqrt(Math.max(u[i], 0)) / tiefe) * bund(i / w | 0) + .002;
  // Sehr dunkle Stoffe leicht anheben, damit Falten sichtbar bleiben
  const pd = vorne.getContext('2d').getImageData(0, 0, vorne.width, vorne.height).data; let hs = 0, hn = 0; for (let i = 0; i < pd.length; i += 64) if (pd[i + 3] > 200) { hs += pd[i] + pd[i + 1] + pd[i + 2]; hn += 3; } const hell = hs / hn < 45 ? 2.1 : hs / hn < 90 ? 1.35 : 1;
  const gruppe = new T.Group();
  const tex = (bild, seite) => {
    const c = randFuellen(bild), g = c.getContext('2d');
    if (seite > 0 && kragen) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(kragen[0] * c.width, kragen[1] * c.height, kragen[2] * c.width, kragen[3] * c.height, 0, 0, 7); g.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  // Rückseite spiegeln und auf die Silhouette der Vorderseite einpassen
  const B = maskeLesen(hinten, n), bb = rahmen(B), hc = canvas2d(vorne.width, vorne.height), hg = hc.getContext('2d'), f = vorne.width / w, fh = hinten.width / n;
  hg.translate(hc.width, 0); hg.scale(-1, 1);
  hg.drawImage(randFuellen(hinten), bb.x0 * fh, bb.y0 * fh, (bb.x1 - bb.x0 + 1) * fh, (bb.y1 - bb.y0 + 1) * fh, hc.width - (b.x1 + 1) * f, b.y0 * f, (b.x1 - b.x0 + 1) * f, (b.y1 - b.y0 + 1) * f);
  for (const s of [1, -1]) {
    // Die Kante folgt genau der Silhouette (Schnittpunkte je Gitterkante). Beide Hälften teilen sie, darum ist die Naht dicht.
    const pos = [], uv = [], ix = [], rand = [], nr = new Map(), dick = s < 0 ? .92 : 1;
    const punkt = (x, y, zz, r) => { pos.push(X(feld.x + (x + .5) / w * feld.w), Y(feld.y + (y + .5) / h * feld.h), s * zz * dick - .004); uv.push((x + .5) / w, 1 - (y + .5) / h); if (r) rand.push([pos.length / 3 - 1, r]); return pos.length / 3 - 1; };
    const innen = (x, y) => { const k = y * w + x; if (!nr.has(k)) nr.set(k, punkt(x, y, z[k])); return nr.get(k); };
    const kante = (x0, y0, x1, y1) => { let p = y0 * w + x0, q = y1 * w + x1; const k = -1 - (Math.min(p, q) * 2 + (y0 !== y1 ? 1 : 0)); if (nr.has(k)) return nr.get(k); if (!m[p]) { [x0, y0, x1, y1] = [x1, y1, x0, y0]; [p, q] = [q, p]; }
      const f = Math.max(.02, Math.min(.98, (a[p] - .5) / (a[p] - a[q] || 1))), o = offen(x1, y1, y0 !== y1), G = (c, d) => { const g = Math.max(1, Math.min(w - 2, c)), e = Math.max(1, Math.min(h - 2, d)), j = e * w + g; return [a[j - 1] - a[j + 1], a[j - w] - a[j + w]]; }, g = G(x0, y0), L = Math.hypot(...g) || 1;
      nr.set(k, punkt(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, o ? z[p] : 0, o ? null : [g[0] / L, -g[1] / L])); return nr.get(k); };
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
      const E = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], v = []; for (let k = 0; k < 4; k++) { const A = E[k], B = E[(k + 1) % 4], ma = m[A[1] * w + A[0]], mb = m[B[1] * w + B[0]]; if (ma) v.push(innen(...A)); if (ma !== mb) v.push(kante(...A, ...B)); }
      for (let k = 2; k < v.length; k++) s > 0 ? ix.push(v[0], v[k], v[k - 1]) : ix.push(v[0], v[k - 1], v[k]);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    for (const [k, r] of rand) g.attributes.normal.setXYZ(k, r[0] * .97, r[1] * .97, s * .24);
    const mat = new T.MeshStandardMaterial({ map: tex(s > 0 ? vorne : hc, s), roughness: .92, alphaTest: .5, alphaToCoverage: true, side: T.DoubleSide }); mat.color.setScalar(hell); if (oben) { mat.polygonOffset = true; mat.polygonOffsetUnits = -8000; } // Oberteil liegt immer über der Hose
    const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; gruppe.add(o);
  }
  // Prüft, ob ein Punkt sicher unter dem Stoff liegt; dort wird die Figur ausgeblendet.
  const R = 5; gruppe.userData.deckt = (x, y) => { const i = Math.round((x - feld.x) / feld.w * w), j = Math.round((y - feld.y) / feld.h * h); if (i < R || j < R || i >= w - R || j >= h - R) return false; for (const [dx, dy] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]]) if (!m[(j + dy) * w + i + dx] || loch(i + dx * 1.6, j + dy * 1.6)) return false; return true; };
  gruppe.userData.arme = arme;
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
  for (const m of [-1, 1]) { const e = new T.Group(); e.add(o.clone(), so.clone()); for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.CapsuleGeometry(.0032, .036, 4, 8), nah); b.rotation.z = Math.PI / 2; const lz = .04 + i * .017; b.position.set(0, .057 + .046 * Math.sqrt(1 - ((lz - .075) / .1) ** 2) + (3 - i) * .0045, lz); e.add(b); } e.position.set(X(m < 0 ? 136 : 264), 0, -.004); e.rotation.y = m * .14; paar.push(e); g.add(e); }
  g.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); g.userData.fuss = true; return g;
}
function muetze(farbe) {
  const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: farbe, roughness: .85, side: T.DoubleSide });
  const k = new T.Mesh(new T.SphereGeometry(.101, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat); k.scale.set(.86, .98, 1.02); g.add(k);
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
  const haut = new T.MeshStandardMaterial({ color: '#ddd6cc', roughness: .55 }), geo = netz(koerper(), [-.52, -.02, -.2], [.52, 1.88, .22], .0135), leib = new T.Mesh(geo, haut); leib.castShadow = leib.receiveShadow = true; figur.add(leib); const voll = geo.index.array.slice();
  // Arme folgen den Ärmeln: Je nach Foto hängen sie steiler oder flacher. Kleine Abweichungen bleiben unverändert.
  const ruhe = geo.attributes.position.array.slice(), stufe = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); }; let armStand = '0,0';
  function armeStellen(arme) {
    const winkel = [0, 1].map((s) => { const e = arme?.[s]; if (!e) return 0; const dx = 142 - (s ? 400 - e[0] : e[0]), dy = e[1] - 146, l = Math.hypot(dx, dy), d = Math.atan2(dy, dx) - (l < 120 ? .79 : 1.03); return l < 30 ? 0 : Math.sign(d) * Math.min(.7, Math.max(0, Math.abs(d) - (l < 120 ? .21 : .03))); });
    if (winkel.join() === armStand) return; armStand = winkel.join();
    const p = geo.attributes.position; p.array.set(ruhe);
    for (let i = 0; i < p.count; i++) {
      const s = ruhe[i * 3] < 0 ? 0 : 1, w = winkel[s]; if (!w) continue; const x = (s ? -1 : 1) * ruhe[i * 3] / U + 200 - 142, y = 736 - ruhe[i * 3 + 1] / U - 146;
      const u = -.505 * x + .863 * y, q = .863 * x + .505 * y, g = stufe(0, 45, u) * (1 - stufe(18, 30, q)); if (!g) continue;
      const a = w * g, nx = x * Math.cos(a) + y * Math.sin(a), ny = -x * Math.sin(a) + y * Math.cos(a); p.setXY(i, (s ? -1 : 1) * (nx + 142 - 200) * U, (736 - ny - 146) * U);
    }
    p.needsUpdate = true; geo.setIndex([...voll]); geo.computeVertexNormals();
  }
  const plaetze = {};
  let buehne = { cx: .5, cy: .5, h: .8 }, W = 1, H = 1, drehZiel = null, tempo = 0, schmutz = true, sichtbar = false, sprung = 1; const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  function anziehen(teile) {
    for (const k of ['oben', 'unten', 'schuhe', 'kopf']) { const neu = teile[k] || null; if (plaetze[k] === neu) continue; if (plaetze[k]) figur.remove(plaetze[k]); if (neu) figur.add(neu); plaetze[k] = neu; }
    const o = plaetze.oben, u = plaetze.unten, fu = plaetze.schuhe; if (u) for (const m of u.children) m.material.clippingPlanes = o ? [new T.Plane(new T.Vector3(0, -1, 0), o.userData.saum + .03)] : null;
    armeStellen(o?.userData.arme);
    const p = geo.attributes.position, weg = new Uint8Array(p.count); for (let i = 0; i < p.count; i++) { const x = p.getX(i) / U + 200, y = 736 - p.getY(i) / U; if (o?.userData.deckt(x, y) || u?.userData.deckt(x, y) || (fu && p.getY(i) < .085)) weg[i] = 1; }
    const ix = []; for (let i = 0; i < voll.length; i += 3) if (!(weg[voll[i]] && weg[voll[i + 1]] && weg[voll[i + 2]])) ix.push(voll[i], voll[i + 1], voll[i + 2]); geo.setIndex(ix); schmutz = true;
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
    traegt: (g) => Object.values(plaetze).includes(g),
    zeigen(v) { sichtbar = v; leinwand.style.visibility = v ? 'visible' : 'hidden'; schmutz = true; },
    stil({ licht, hautton, schatten, wurf = .2 }) { boden.material.opacity = wurf; hemi.intensity = licht[0]; haupt.intensity = licht[1]; kante.intensity = licht[2]; R.toneMappingExposure = licht[3]; haut.color.set(hautton); kont.material.opacity = schatten; schmutz = true; },
    drehen(dx) { drehZiel = null; tempo = dx; figur.rotation.y += dx; schmutz = true; }, halten() { tempo = 0; drehZiel = null; }, stoss(d) { drehZiel = (drehZiel ?? figur.rotation.y) + d; },
    wenden() { tempo = 0; const n = Math.round(figur.rotation.y / Math.PI); drehZiel = (n + 1) * Math.PI; }, istHinten: halb, winkel(w) { drehZiel = null; tempo = 0; figur.rotation.y = w; schmutz = true; },
    // Vorschaubild mit derselben Grafikfläche rechnen, danach den Zustand zurücksetzen
    bild(teile, w, h, b, w0 = -.35) {
      const alt = { ...plaetze }, r = figur.rotation.y, pr = R.getPixelRatio(); anziehen(teile); if (!teile.oben && !teile.unten) leib.visible = false; boden.visible = false; kont.visible = !!teile.unten; figur.rotation.y = w0; figur.scale.set(1, 1, 1);
      R.setPixelRatio(1); R.setSize(w, h, false); kamera(w, h, b); R.render(S, K); const c = canvas2d(w, h); c.getContext('2d').drawImage(leinwand, 0, 0);
      leib.visible = kont.visible = true; boden.visible = true; figur.rotation.y = r; anziehen(alt); R.setPixelRatio(pr); R.setSize(W, H, false); schmutz = true; return c.toDataURL('image/png');
    },
    schuhe, muetze,
  };
}
export function entsorgen(g) { g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); }

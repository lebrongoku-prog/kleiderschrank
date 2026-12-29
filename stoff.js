// Bewegter Hintergrund: Seide in der Farbe des Tabs. Ein kleines Programm auf der Grafikkarte, unabhängig vom 3D-Avatar.
// Schont den Akku: höchstens 30 Bilder pro Sekunde, geringe Auflösung (Falten sind weich), Pause wenn verdeckt.
const FS = `precision highp float;
uniform vec2 R;uniform float E,T,S,V;uniform vec3 A,B;
float zuf(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float falte(vec2 p){float t=T*.11;p.x+=S*.35;
  vec2 w=p+.32*vec2(sin(p.y*1.7+t*1.6),cos(p.x*1.9-t*1.3))+.16*vec2(sin(p.y*3.3-t*2.+p.x),cos(p.x*3.1+t*1.7));
  float u=w.x*.86+w.y*.62+V*.12*sin(p.y*3.);
  return .5*sin(u*5.2+t*2.)+.24*sin(u*10.7+w.y*1.9-t*2.6)+.1*sin(u*19.+w.x*4.);}
void main(){vec2 q=gl_FragCoord.xy/E;float y=gl_FragCoord.y/R.y,e=.006,h=falte(q);
  vec2 g=vec2(falte(q+vec2(e,0.))-h,falte(q+vec2(0.,e))-h)/e;
  vec3 n=normalize(vec3(-g*.22,1.));float l=dot(n,normalize(vec3(-.55,.65,.62))),sp=pow(max(dot(n,normalize(vec3(-.32,.42,1.))),0.),26.);
  vec3 c=mix(A*.62,B,smoothstep(-.15,.95,l));c=mix(c,mix(B,vec3(1.),.62),sp*.5);c=mix(c,A,.45*smoothstep(.72,1.,y));
  gl_FragColor=vec4(c+(zuf(gl_FragCoord.xy)-.5)/200.,1.);}`;

// farben: je Tab [dunkel, hell] als [r, g, b] von 0 bis 255. pause(): true, solange der Hintergrund verdeckt ist.
export function stoffStarten(c, farben, pause) {
  const g = c.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' }); if (!g) return null;
  let U = {}, bereit = false, fordern = true;
  const bauen = () => {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return console.warn('Hintergrund:', g.getProgramInfoLog(p)); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    for (const n of ['R', 'E', 'T', 'S', 'V', 'A', 'B']) U[n] = g.getUniformLocation(p, n); bereit = fordern = true;
  };
  bauen(); if (!bereit) return null;
  // iOS darf die Grafik im Hintergrund wegräumen. Dann bleibt kurz der Farbverlauf darunter und die Seide baut sich neu auf.
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); bereit = false; c.style.visibility = 'hidden'; }); c.addEventListener('webglcontextrestored', () => { U = {}; bauen(); c.style.visibility = ''; });
  let mass = 380; const groesse = () => { const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; const f = Math.min(1, Math.sqrt(5e5 / (w * h))), W = Math.round(w * f), H = Math.round(h * f); mass = Math.min(w, Math.max(h * .62, 360)) * f; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } fordern = true; };
  new ResizeObserver(groesse).observe(c); groesse();
  const still = matchMedia('(prefers-reduced-motion:reduce)'), misch = (p, k) => { const i = Math.floor(p), j = Math.min(farben.length - 1, i + 1); return farben[i][k].map((x, n) => (x + (farben[j][k][n] - x) * (p - i)) / 255); };
  let ziel = 0, s = 0, sAlt = 0, v = 0, dv = 0, zeit = 20, letzte = 0, fa = misch(0, 0), fb = misch(0, 1);
  const bild = (t) => {
    requestAnimationFrame(bild); if (t - letzte < 30) return; const dt = Math.min(.1, (t - letzte) / 1000); letzte = t; if (!bereit || c.width < 2) return;
    const za = misch(ziel, 0), zb = misch(ziel, 1), fertig = za.every((x, i) => Math.abs(x - fa[i]) < .004) && Math.abs(ziel - s) < .002;
    if (!fordern && (still.matches ? fertig : pause())) return;
    // Farbe und Stelle folgen dem Finger weich. v ist der Schwung, eine gedämpfte Feder.
    const k = still.matches ? 1 : 1 - Math.exp(-dt * 16); s += (ziel - s) * k; fa = fa.map((x, i) => x + (za[i] - x) * k); fb = fb.map((x, i) => x + (zb[i] - x) * k);
    if (!still.matches) { zeit += dt * 1.4; dv += (-26 * v - 2.6 * dv + (s - sAlt) / dt * 7) * dt; v = Math.max(-1.6, Math.min(1.6, v + dv * dt)); } sAlt = s; fordern = false;
    g.viewport(0, 0, c.width, c.height); g.uniform2f(U.R, c.width, c.height); g.uniform1f(U.E, mass); g.uniform1f(U.T, zeit); g.uniform1f(U.S, s); g.uniform1f(U.V, v); g.uniform3fv(U.A, fa); g.uniform3fv(U.B, fb); g.drawArrays(g.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(bild);
  return { stelle(p) { ziel = p; } };
}

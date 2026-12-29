// Hintergrund: ruhende Seide in der Farbe des Tabs. Ein kleines Programm auf der Grafikkarte, unabhängig vom 3D-Avatar.
// Keine Animation (Leonards Wunsch): Gezeichnet wird nur, wenn sich Farbe oder Grösse ändert. Die Falten bleiben stehen.
const FS = `precision highp float;
uniform vec2 R;uniform float E;uniform vec3 A,B;
float zuf(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float falte(vec2 p){float t=2.2;
  vec2 w=p+.32*vec2(sin(p.y*1.7+t*1.6),cos(p.x*1.9-t*1.3))+.16*vec2(sin(p.y*3.3-t*2.+p.x),cos(p.x*3.1+t*1.7));
  float u=w.x*.86+w.y*.62;
  return .5*sin(u*5.2+t*2.)+.24*sin(u*10.7+w.y*1.9-t*2.6)+.1*sin(u*19.+w.x*4.);}
void main(){vec2 q=gl_FragCoord.xy/E;float y=gl_FragCoord.y/R.y,e=.006,h=falte(q);
  vec2 g=vec2(falte(q+vec2(e,0.))-h,falte(q+vec2(0.,e))-h)/e;
  vec3 n=normalize(vec3(-g*.22,1.));float l=dot(n,normalize(vec3(-.55,.65,.62))),sp=pow(max(dot(n,normalize(vec3(-.32,.42,1.))),0.),26.);
  vec3 c=mix(A*.62,B,smoothstep(-.15,.95,l));c=mix(c,mix(B,vec3(1.),.62),sp*.5);c=mix(c,A,.45*smoothstep(.72,1.,y));
  gl_FragColor=vec4(c+(zuf(gl_FragCoord.xy)-.5)/200.,1.);}`;

// farben: je Tab [dunkel, hell] als [r, g, b] von 0 bis 255
export function stoffStarten(c, farben) {
  const g = c.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' }); if (!g) return null;
  let U = {}, bereit = false, dran = 0, stelle = 0, mass = 380;
  const bauen = () => {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return console.warn('Hintergrund:', g.getProgramInfoLog(p)); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    for (const n of ['R', 'E', 'A', 'B']) U[n] = g.getUniformLocation(p, n); bereit = true;
  };
  bauen(); if (!bereit) return null;
  // iOS darf die Grafik im Hintergrund wegräumen. Dann bleibt kurz der Farbverlauf darunter und die Seide baut sich neu auf.
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); bereit = false; c.style.visibility = 'hidden'; }); c.addEventListener('webglcontextrestored', () => { U = {}; bauen(); c.style.visibility = ''; malen(); });
  const groesse = () => { const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; const f = Math.min(1, Math.sqrt(5e5 / (w * h))), W = Math.round(w * f), H = Math.round(h * f); mass = Math.min(w, Math.max(h * .62, 360)) * f; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } jetzt(); };
  const misch = (p, k) => { const i = Math.floor(p), j = Math.min(farben.length - 1, i + 1); return farben[i][k].map((x, n) => (x + (farben[j][k][n] - x) * (p - i)) / 255); };
  const jetzt = () => { dran = 0; if (!bereit || c.width < 2) return; g.viewport(0, 0, c.width, c.height); g.uniform2f(U.R, c.width, c.height); g.uniform1f(U.E, mass); g.uniform3fv(U.A, misch(stelle, 0)); g.uniform3fv(U.B, misch(stelle, 1)); g.drawArrays(g.TRIANGLES, 0, 3); };
  function malen() { dran ||= requestAnimationFrame(jetzt); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) malen(); }); // nach der Rückkehr zur App sicher wieder da
  new ResizeObserver(groesse).observe(c); groesse();
  return { stelle(p) { if (p !== stelle) { stelle = p; malen(); } } };
}

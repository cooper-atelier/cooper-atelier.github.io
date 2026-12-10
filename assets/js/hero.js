/* ==========================================================================
   hero.js — generative overlay for the home hero (raw WebGL, no dependencies)

   The overlay draws the level curves of the Weierstrass ℘ function on the
   lemniscatic (square) lattice — a doubly periodic net, the same object that
   sits behind elliptic curves, double periodicity and the "mystic" side of
   number theory.  It is evaluated exactly through Jacobi theta functions
   (nome q = e^{-π}), then reduced modulo the lattice so the pattern tiles.

   The canvas is blended with `mix-blend-mode: screen` over the photograph, so
   black pixels are transparent.  No WebGL → the canvas is simply removed.
   ========================================================================== */
(() => {
  const canvas = document.querySelector('.hero-canvas');
  if (!canvas) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { canvas.remove(); return; }
  const deriv = gl.getExtension('OES_standard_derivatives');
  if (!deriv) { canvas.remove(); return; }

  // ---- constants (double precision in JS, injected into GLSL) -------------
  const K = 1.8540746773013719;          // K(1/√2)
  const Q = Math.exp(-Math.PI);          // nome
  const L = (2 * K) / Math.SQRT2;        // real period of ℘ for g2 = 4, g3 = 0
  const V = (Math.PI * Math.SQRT2) / (2 * K); // v = V·z
  const f = (x) => x.toFixed(12);
  const q14 = Math.pow(Q, 0.25), q94 = q14 * Q * Q, q254 = q14 * Math.pow(Q, 6);
  const t30 = 1 + 2 * (Q + Q ** 4 + Q ** 9);
  const t20 = 2 * (q14 + q94 + q254);

  const vsSource = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

  const fsSource = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_scroll;
uniform float u_fade;

const float L = ${f(L)};
const float V = ${f(V)};
const float Q = ${f(Q)};
const float Q14 = ${f(q14)};
const float Q94 = ${f(q94)};
const float Q254 = ${f(q254)};
const float T30 = ${f(t30)};
const float T20 = ${f(t20)};

vec2 cmul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
vec2 cdiv(vec2 a, vec2 b) { float d = dot(b, b) + 1e-12; return vec2(a.x * b.x + a.y * b.y, a.y * b.x - a.x * b.y) / d; }
vec2 csin(vec2 z) { float e = exp(z.y); float ei = 1.0 / e; float ch = 0.5 * (e + ei); float sh = 0.5 * (e - ei); return vec2(sin(z.x) * ch, cos(z.x) * sh); }
vec2 ccos(vec2 z) { float e = exp(z.y); float ei = 1.0 / e; float ch = 0.5 * (e + ei); float sh = 0.5 * (e - ei); return vec2(cos(z.x) * ch, -sin(z.x) * sh); }

// Weierstrass ℘ on the square lattice, ℘(z) = -1 + 2 / sn²(√2 z, 1/√2)
vec2 wp(vec2 z) {
  z -= L * floor(z / L + 0.5);                    // reduce to the fundamental cell
  vec2 v = z * V;
  vec2 t1 = 2.0 * (Q14 * csin(v) - Q94 * csin(3.0 * v) + Q254 * csin(5.0 * v));
  vec2 t4 = vec2(1.0, 0.0) + 2.0 * (-Q * ccos(2.0 * v) + Q * Q * Q * Q * ccos(4.0 * v) - Q * Q * Q * Q * Q * Q * Q * Q * Q * ccos(6.0 * v));
  vec2 sn = cmul(vec2(T30 / T20, 0.0), cdiv(t1, t4));
  vec2 s2 = cmul(sn, sn);
  return vec2(-1.0, 0.0) + 2.0 * cdiv(vec2(1.0, 0.0), s2);
}

float line(float x, float w) {
  float d = abs(fract(x - 0.5) - 0.5);
  return 1.0 - smoothstep(0.0, w, d / max(fwidth(x), 1e-5));
}

vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

void main() {
  float m = min(u_res.x, u_res.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / m;
  vec2 q = (u_mouse - 0.5) * u_res / m;

  // pointer acts as a soft lens on the lattice
  vec2 d = p - q;
  float lens = exp(-dot(d, d) * 2.2);
  p -= d * lens * 0.42;

  float t = u_time;
  p *= 2.15;
  p = rot(p, 0.35 + t * 0.012 + u_scroll * 0.5);
  p += vec2(t * 0.021, t * 0.013);

  vec2 w = wp(p);
  float mag = length(w);
  float ph = atan(w.y, w.x);

  // two orthogonal families of level curves: Im ℘ and log|℘|
  float netA = line(w.y * 0.9, 1.25);
  float netB = line(log(mag + 1e-4) * 0.8, 1.25);
  float breathe = 0.5 + 0.5 * sin(t * 0.35);

  // lattice points (poles) glow, half-periods (zeros) are marked in gold
  float pole = smoothstep(5.0, 42.0, mag);
  float zero = smoothstep(0.30, 0.0, mag);

  vec3 violet = vec3(0.451, 0.255, 0.706);
  vec3 lilac = vec3(0.796, 0.714, 1.0);
  vec3 gold = vec3(0.784, 0.663, 0.416);
  vec3 col = mix(violet, lilac, 0.5 + 0.5 * sin(ph * 1.0 + t * 0.1));
  col = mix(col, gold, zero * 0.85);

  float net = netA * 0.62 + netB * 0.42 * (1.0 - smoothstep(3.0, 22.0, mag));
  float intensity = net * (0.46 + 0.14 * breathe) + pole * 0.14 + zero * 0.4 + lens * 0.04;

  // vignette so the overlay dissolves into the photograph
  float r = length((gl_FragCoord.xy - 0.5 * u_res) / u_res.x);
  intensity *= smoothstep(0.78, 0.18, r) * u_fade;

  gl_FragColor = vec4(col * intensity, 1.0);
}`;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  } catch (err) {
    console.warn('hero shader unavailable: ' + (err && err.message));
    canvas.remove();
    return;
  }
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'u_res');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const uMouse = gl.getUniformLocation(program, 'u_mouse');
  const uScroll = gl.getUniformLocation(program, 'u_scroll');
  const uFade = gl.getUniformLocation(program, 'u_fade');

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  let mx = 1.7, my = 1.5, tx = 1.7, ty = 1.5;
  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width;
    ty = 1 - (e.clientY - r.top) / r.height;
  }, { passive: true });

  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
  }

  const start = performance.now();
  let last = 0;
  const draw = (now) => {
    resize();
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uScroll, Math.min(1, window.scrollY / window.innerHeight));
    gl.uniform1f(uFade, reduceMotion ? 1 : Math.min(1, (now - start) / 1800));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  if (reduceMotion) {
    // a single still frame is enough when motion is not wanted
    requestAnimationFrame(draw);
    window.addEventListener('resize', () => requestAnimationFrame(draw));
    return;
  }
  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    if (now - last < 28) return; // ~35 fps is plenty for a slow field
    last = now;
    draw(now);
  };
  requestAnimationFrame(frame);

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.style.display = 'none'; });
  canvas.addEventListener('webglcontextrestored', () => { canvas.style.display = ''; });
})();

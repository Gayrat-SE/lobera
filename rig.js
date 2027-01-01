// Brings a still picture of the wolf to life: the picture is cut into layers with masks, and every layer is a fine mesh
// bent by pins (moving least squares, rigid). Mouth, cheek and rice have their own small deformations before the pins.
const W = 1536, H = 1024, PINS = 32;
const VS = `
attribute vec2 p; varying vec2 uv;
uniform vec2 a[${PINS}]; uniform vec2 b[${PINS}]; uniform int n;
uniform float up[16]; uniform float lo[16]; uniform vec2 mx; uniform float jaw, chew; // mouth: x range, lips, openness
uniform vec4 cheek; // centre, radius, strength
uniform vec4 heap;  // centre x, rim y, half width, height; level below
uniform float level; uniform vec4 view; // scale x, y, offset
float pick(float v[16], float t) { float s = clamp(t, 0., 1.) * 15.; float r = v[15];
  for (int i = 0; i < 15; i++) if (s >= float(i) && s < float(i + 1)) r = mix(v[i], v[i + 1], s - float(i)); return r; }
void main() {
  uv = p / vec2(${W}., ${H}.); vec2 q = p;
  if (heap.z > 0.) { float k = (q.x - heap.x) / heap.z; float h = heap.w * max(0., 1. - k * k);
    if (h > 0. && q.y < heap.y) { float top = heap.y - h; float d = (1. - level) * h;
      q.y += q.y > top ? d * (heap.y - q.y) / h : d * smoothstep(top - 90., top, q.y); } }
  if (mx.y > mx.x && q.x > mx.x && q.x < mx.y) { float t = (q.x - mx.x) / (mx.y - mx.x); float u = pick(up, t), l = pick(lo, t), d = max(l - u, 0.);
    if (q.y > u) { if (q.y < l) q.y = u + (q.y - u) * jaw; else { float t = clamp((q.y - l) / 110., 0., 1.); q.y += chew * 4. * t * (1. - t) * min(d / 60., 1.) - d * (1. - jaw) * (1. - smoothstep(0., 190., q.y - l)); } } }
  if (cheek.z > 0.) { vec2 d = q - cheek.xy; float r = length(d) / cheek.z; if (r < 1.) q += d * cheek.w * (1. - r * r) * (1. - r * r); }
  if (n > 0) {
    vec2 pc = vec2(0.), qc = vec2(0.); float sum = 0.;
    for (int i = 0; i < ${PINS}; i++) { if (i >= n) break; vec2 d = a[i] - q; float w = 1. / pow(dot(d, d) + 1., 1.35); pc += w * a[i]; qc += w * b[i]; sum += w; }
    pc /= sum; qc /= sum; vec2 f = vec2(0.); vec2 v = q - pc;
    for (int i = 0; i < ${PINS}; i++) { if (i >= n) break; vec2 d = a[i] - q; float w = 1. / pow(dot(d, d) + 1., 1.35);
      vec2 x = a[i] - pc, y = b[i] - qc; f += w * vec2(dot(x, y), x.x * y.y - x.y * y.x); }
    float len = length(f); vec2 r = len > 0. ? f / len : vec2(1., 0.);
    q = vec2(r.x * v.x - r.y * v.y, r.y * v.x + r.x * v.y) + qc;
  }
  gl_Position = vec4(q * view.xy + view.zw, 0., 1.);
}`;
const FS = `precision mediump float; varying vec2 uv; uniform sampler2D img, mask; uniform vec4 use; uniform float alpha;
void main() { vec4 m = texture2D(mask, uv); gl_FragColor = texture2D(img, uv) * (dot(m.rgb, use.rgb) + use.a) * alpha; }`;

export class Rig {
  constructor(width) {
    this.canvas = document.createElement("canvas"); this.canvas.width = width; this.canvas.height = Math.round(width * H / W);
    const gl = this.gl = this.canvas.getContext("webgl", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true });
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    const pr = this.program = gl.createProgram();
    gl.attachShader(pr, make(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); this.at = {};
    const cell = 8, cols = W / cell, rows = H / cell, points = [], order = [];
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) points.push(x * cell, y * cell);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const i = y * (cols + 1) + x; order.push(i, i + 1, i + cols + 1, i + 1, i + cols + 2, i + cols + 1); }
    this.count = order.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(this.u("img"), 0); gl.uniform1i(this.u("mask"), 1);
  }
  u(name) { return this.at[name] ??= this.gl.getUniformLocation(this.program, name); }
  texture(source) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  begin() { const gl = this.gl; gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  /** pins: [[x, y, toX, toY], …]; use: which mask channels count, last is "everything". */
  draw({ img, mask, use = [0, 0, 0, 1], pins = [], mouth, jaw = 1, chew = 0, cheek = [0, 0, 0, 0], heap = [0, 0, 0, 0], level = 1, alpha = 1 }) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, img); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mask);
    const a = new Float32Array(PINS * 2), b = new Float32Array(PINS * 2);
    pins.forEach((p, i) => { a.set([p[0], p[1]], i * 2); b.set([p[2], p[3]], i * 2); });
    gl.uniform2fv(this.u("a[0]"), a); gl.uniform2fv(this.u("b[0]"), b); gl.uniform1i(this.u("n"), pins.length);
    gl.uniform2f(this.u("mx"), mouth ? mouth.from : 0, mouth ? mouth.to : 0);
    if (mouth) { gl.uniform1fv(this.u("up[0]"), mouth.up); gl.uniform1fv(this.u("lo[0]"), mouth.lo); }
    gl.uniform1f(this.u("jaw"), jaw); gl.uniform1f(this.u("chew"), chew); gl.uniform4fv(this.u("cheek"), cheek); gl.uniform4fv(this.u("heap"), heap); gl.uniform1f(this.u("level"), level);
    gl.uniform4f(this.u("view"), 2 / W, -2 / H, -1, 1); gl.uniform4fv(this.u("use"), use); gl.uniform1f(this.u("alpha"), alpha);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
  }
}
/** Sixteen heights along x of a line given by a few points. */
export function line(points, from, to) {
  return Float32Array.from({ length: 16 }, (_, i) => { const x = from + (to - from) * i / 15; let k = 0; while (k < points.length - 2 && points[k + 1][0] < x) k++;
    const [p, q] = [points[k], points[k + 1]], t = Math.min(Math.max((x - p[0]) / (q[0] - p[0]), 0), 1), s = t; return p[1] + (q[1] - p[1]) * s; });
}
export const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export function sheet(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); return c; }
export function path(x, points) { x.beginPath(); points.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); }
export const turn = ([x, y], [cx, cy], angle, dx = 0, dy = 0) => { const s = Math.sin(angle), c = Math.cos(angle); return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy]; };
/** Value of a track [[time, value], …] with soft starts and stops. */
export function track(keys, t) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, b] = [keys[i - 1], keys[i]]; let s = (t - a[0]) / (b[0] - a[0]);
  s = b[2] === "in" ? s * s : b[2] === "out" ? 1 - (1 - s) ** 2 : b[2] === "line" ? s : s * s * (3 - 2 * s); return a[1] + (b[1] - a[1]) * s; } return keys.at(-1)[1]; }

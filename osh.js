// The wolf eats plov: picture 15 cut into body, arm with spoon, face and bowl.
import { Rig, line, load, sheet, path, turn, track } from "./rig.js";
const ARM = [[926,449],[934,438],[943,427],[962,417],[979,412],[1000,412],[1018,419],[1035,431],[1046,428],[1053,418],[1054,394],[1066,374],[1100,356],[1160,360],[1215,370],[1215,560],[1120,700],[1060,660],[1010,600],[986,566],[972,547],[957,526],[952,508],[962,495],[985,497],[1010,500],[1040,500],[1060,484],[1074,466],[1071,450],[1050,447],[1032,464],[1012,476],[985,481],[958,474],[938,462]];
const HEAP = [[800,612],[812,586],[848,562],[888,546],[902,534],[925,529],[960,541],[986,551],[1012,569],[1040,590],[1040,616],[925,630]];
const HOLE = [[836,387],[853,396],[870,400],[897,400],[927,396],[947,388],[957,382],[969,382],[967,400],[963,417],[960,445],[952,473],[945,486],[933,491],[923,493],[907,488],[887,474],[870,452],[857,426],[843,402]];
const FACE = [[700,300],[1004,300],[1004,380],[969,382],[957,384],[948,400],[946,487],[935,500],[900,530],[700,560]];
const STUB = [[940,500],[962,498],[985,508],[1002,526],[1012,552],[1016,585],[1012,640],[940,640]];
const BOWL = [[770,605],[790,588],[815,583],[850,561],[890,543],[905,535],[925,530],[955,543],[985,551],[1012,569],[1045,589],[1070,597],[1076,612],[1066,638],[1040,672],[1002,712],[986,738],[925,744],[870,740],[780,790],[740,700]];
const UP = [[836,387],[853,396],[870,400],[884,401],[897,400],[912,398.500],[927,395],[940,390],[950,385],[957,382],[976,382]];
const LO = [[836,387],[843,403],[850,415],[857,427],[870,453],[887,475],[897,483],[907,489],[923,494],[933,492],[945,486],[954,472],[964,445],[971,410],[976,382]];
const MOUTH = { from: 836, to: 976, up: line(UP, 836, 976).map(y => y - 1), lo: line(LO, 836, 976).map((y, i) => y + 7 * Math.sin(i / 15 * Math.PI)) };
const SHOULDER = [985, 548], WRIST = [1122, 432], NECK = [745, 575];

export async function makeEater(width) {
  const rig = new Rig(width), photo = await load("img/rig-15.avif"), W = 1536, H = 1024;
  const fur = (x, x0, y0, x1, y1, a, b) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  // Takes fur from another place of the same picture, with a soft edge.
  const clone = (x, sx, sy, dx, dy, r, shape) => { const patch = sheet(r * 2, r * 2, c => { const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(.55, "#000"); g.addColorStop(1, "#0000"); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2);
      c.globalCompositeOperation = "source-in"; c.drawImage(photo, sx - r, sy - r, r * 2, r * 2, 0, 0, r * 2, r * 2); }); x.save(); if (shape) { path(x, shape); x.clip(); } x.drawImage(patch, dx - r, dy - r); x.restore(); };
  const CHEEK = [[955,392],[1046,392],[1048,401],[1040,414],[1027,427],[1010,437],[992,444],[974,449],[950,452]];
  // Plain fur in any shape, darker by `shade`.
  const furry = (shape, shade) => sheet(W, H, x => { for (let i = 0; i < 2; i++) for (let a = Math.min(...shape.map(p => p[0])); a < Math.max(...shape.map(p => p[0])) + 30; a += 32) for (let b = Math.min(...shape.map(p => p[1])); b < Math.max(...shape.map(p => p[1])) + 30; b += 30) clone(x, 757 + (a % 3) * 8, 440, a, b, 44, shape);
    x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgba(126,104,90,${shade})`; x.fillRect(0, 0, W, H); });
  const NECK_BACK = [[890,392],[950,370],[1006,370],[1012,392],[1008,425],[996,450],[984,470],[975,490],[974,508],[1000,532],[1030,562],[1046,592],[1040,626],[890,626]];
  const body = sheet(W, H, x => {
    x.drawImage(photo, 0, 0);
    for (const [a, b] of [[852,498],[862,518],[872,540],[848,520]]) clone(x, a - 68, b + 2, a, b, 24); // the steam goes: it must not move with the fur
    x.globalCompositeOperation = "destination-out";
    path(x, [[1036,140],[1155,140],[1155,300],[1086,300],[1084,254],[1064,248],[1036,226]]); x.fill(); // the yellow sparks
    x.save(); x.beginPath(); x.rect(0, 0, W, H); STUB.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.clip("evenodd"); path(x, ARM); x.lineWidth = 3; x.fill(); x.stroke(); x.restore();
    path(x, HEAP); x.fill(); // the rice sinks, so the chest behind it is painted
    x.globalCompositeOperation = "destination-over";
    path(x, [[960,395],[970,390],[966,430],[960,452],[952,476],[940,488],[925,470],[920,420]]); x.save(); x.clip(); x.beginPath(); x.ellipse(908, 461, 34, 33, .2, 0, 7); x.fillStyle = "#a94c41"; x.fill(); x.restore();
    path(x, [[960,395],[970,390],[966,430],[960,452],[952,476],[940,488],[925,470],[920,420]]); x.fillStyle = fur(x, 930, 400, 950, 480, "#3d0a05", "#5c1a11"); x.fill(); // the mouth behind the spoon
    for (let i = 0; i < 3; i++) for (const [a, b] of [[965,400],[1005,410],[965,450],[1000,445],[1035,405]]) clone(x, 757 + (a - 1000) * .4, 440 + (b - 430) * .4, a, b, 46, CHEEK); // the cheek behind it
    x.drawImage(furry([[790,640],[785,590],[848,545],[900,515],[985,520],[1012,560],[1012,640]], .2), 0, 0);
  });
  const neck = furry(NECK_BACK, .26); // seen when the chin goes up
  // Bowl and rice apart: the rice sinks, the bowl stays, and its inner wall shows.
  const wall = sheet(W, H, x => { x.beginPath(); x.ellipse(924, 606, 146, 29, 0, 0, 7); x.fillStyle = fur(x, 780, 0, 1070, 0, "#1c3474", "#0e1d49"); x.fill(); x.lineWidth = 7; x.strokeStyle = "#cfc8c4"; x.stroke(); x.lineWidth = 2; x.strokeStyle = "#f6f1ee"; x.stroke(); });
  const RICE = [[786,612],...HEAP.slice(1, -2).map(([a, b]) => [a + (a < 925 ? -3 : 3), b - 3]),[1062,606],[1052,618],[1010,627],[925,634],[840,627],[800,618]];
  const rice = sheet(W, H, x => { path(x, RICE); x.clip(); x.drawImage(photo, 0, 0);
    const d = x.getImageData(780, 520, 300, 120); // pale fur around the rice stays where it is
    for (let i = 0; i < d.data.length; i += 4) { const [R, G, B] = d.data.slice(i, i + 3), top = Math.max(R, G, B), sat = top ? (top - Math.min(R, G, B)) / top : 0; if (top > 110 && ((i / 1200) | 0) < 92) { const keep = Math.min(Math.max((sat - .2) / .14, 0), 1); d.data[i + 3] *= keep; } }
    x.putImageData(d, 780, 520); });
  const bowl = sheet(W, H, x => { path(x, BOWL); x.save(); x.clip(); x.drawImage(photo, 0, 0); x.restore(); x.globalCompositeOperation = "destination-out"; path(x, [[782,606],...HEAP.slice(1, -2).map(([a, b]) => [a + (a < 925 ? -9 : 9), b - 12]),[1066,600],[1056,613],[1010,625],[925,631],[840,625],[798,616]]); x.fill(); });
  const sleeve = furry([[1005,585],[1080,585],[1076,626],[1058,644],[1030,654],[1005,650]], .3); // the forearm goes on behind the bowl
  const arm = x => { x.drawImage(photo, 0, 0); x.globalCompositeOperation = "destination-out"; path(x, BOWL); x.lineWidth = 5; x.fill(); x.stroke(); x.globalCompositeOperation = "destination-over"; x.drawImage(sleeve, 0, 0); };
  const full = sheet(W, H, arm);
  const empty = sheet(W, H, x => {
    arm(x); x.globalCompositeOperation = "destination-out"; path(x, [[920,490],[920,400],[1038,400],[1038,432],[1034,447],[1026,470],[1000,490]]); x.fill();
    x.globalCompositeOperation = "source-over"; x.save(); x.translate(985, 452); x.rotate(-.1);
    x.beginPath(); x.ellipse(0, 0, 57, 12, 0, Math.PI, 0); x.bezierCurveTo(48, 20, 22, 29, -6, 28); x.bezierCurveTo(-34, 26, -52, 14, -57, 0); x.fillStyle = fur(x, -57, 8, 57, 14, "#77736f", "#c9c6c5"); x.fill();
    x.beginPath(); x.ellipse(0, 0, 52, 9, 0, 0, 7); x.fillStyle = fur(x, -52, 0, 52, 0, "#8f8c8b", "#dcdada"); x.fill(); x.lineWidth = 2.5; x.strokeStyle = "#f3f1f0"; x.stroke(); x.restore();
  });
  const mask = sheet(W / 2, H / 2, x => {
    x.scale(.5, .5); x.globalCompositeOperation = "lighter";
    x.fillStyle = "#f00"; path(x, ARM); x.fill();
    x.fillStyle = "#0f0"; path(x, FACE); x.fill();
    x.globalCompositeOperation = "source-over"; x.save(); path(x, HOLE); x.clip(); x.clearRect(0, 0, W, H); x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.fillStyle = "#f00"; path(x, ARM); x.fill(); x.restore();
    x.globalCompositeOperation = "lighter"; 
  });
  const tex = { neck: rig.texture(neck), body: rig.texture(body), full: rig.texture(full), empty: rig.texture(empty), wall: rig.texture(wall), rice: rig.texture(rice), bowl: rig.texture(bowl), mask: rig.texture(mask) };

  function pose(s) {
    const head = p => turn(p, NECK, s.nod, s.hx, s.hy), ear = (p, c, k) => turn(head(turn(p, c, k * s.ears)), NECK, 0);
    const keep = p => [...p, p[0], p[1] + (1000 - p[1]) * s.squash];
    const pins = [
      ...[[700,45],[840,205],[700,350],[945,335],[985,260],[1050,290],[915,515],[560,390],[800,470]].map(p => [...p, ...head(p)]),
      [440,125,...ear([440,125],[590,260],1)], [470,300,...ear([470,300],[590,260],.6)], [895,25,...ear([895,25],[920,150],-1)], [985,120,...ear([985,120],[960,170],-.6)],
      ...[[690,620],[800,560],[930,600],[775,605],[1070,605],[930,735],[830,720],[640,890],[1070,860],[560,760],[620,960],[960,960]].map(keep),
      [290,545,...turn([290,545],[560,900],s.tail)], [285,760,...turn([285,760],[560,900],s.tail * .7)], [450,470,...turn([450,470],[560,900],s.tail)], [440,930,440,930],
    ];
    const upper = p => turn(p, SHOULDER, s.arm), hand = p => { const q = turn(upper(p), upper(WRIST), s.wrist); return [q[0] + s.ax, q[1] + s.ay]; };
    const arm = [[972,520],[985,570],[1040,660]].map(p => [...p, ...p]).concat([[1120,545]].map(p => { const q = upper(p); return [...p, q[0] + s.ax * .4, q[1] + s.ay * .4]; }),
      [[1075,395],[1160,400],[1120,470],[1085,440],[1185,388],[1065,426],[1045,438],[985,452],[930,452],[1010,472],[955,472]].map(p => [...p, ...hand(p)]));
    return { pins, arm, hand, head };
  }
  const rest = { chew: 0, inside: 0, nod: 0, hx: 0, hy: 0, ears: 0, tail: 0, squash: 0, arm: 0, wrist: 0, ax: 0, ay: 0, jaw: 1, puff: 0, level: 1, full: 1 };
  const canvas = sheet(width, rig.canvas.height, () => {}), x = canvas.getContext("2d"); x.scale(width / W, width / W);
  const draw = state => {
    const s = { ...rest, ...state }, { pins, arm, hand, head } = pose(s);
    const common = { mask: tex.mask, pins, mouth: MOUTH, jaw: s.jaw, chew: s.chew, cheek: [775, 455, 92, s.puff], heap: [925, 628, 142, 90], level: s.level };
    rig.begin();
    rig.draw({ img: tex.neck, mask: tex.mask, pins });
    rig.draw({ img: tex.body, ...common });
    rig.draw({ img: tex.wall, mask: tex.mask, pins });
    rig.draw({ img: s.full > .5 ? tex.full : tex.empty, mask: tex.mask, use: [1, 0, 0, 0], pins: arm });
    if (s.inside) rig.draw({ img: tex.body, ...common, use: [0, 1, 0, 0] }); // the lips close over the spoon
    rig.draw({ img: tex.rice, mask: tex.mask, pins, heap: common.heap, level: s.level });
    rig.draw({ img: tex.bowl, mask: tex.mask, pins });
    x.clearRect(0, 0, W, H); x.drawImage(rig.canvas, 0, 0, W, H);
    if (s.jaw < .3) { // closed lips are one clean line
      const lip = UP.slice(0, -1).map(([a, b]) => head([a, b + (MOUTH.lo[Math.round((a - 836) / 140 * 15)] - b) * Math.max(s.jaw, 0) * .5]));
      x.beginPath(); x.moveTo(...lip[0]); for (let i = 1; i < lip.length - 1; i++) x.quadraticCurveTo(...lip[i], (lip[i][0] + lip[i + 1][0]) / 2, (lip[i][1] + lip[i + 1][1]) / 2);
      x.lineWidth = 6; x.lineCap = "round"; x.strokeStyle = `rgba(52,22,18,${1 - s.jaw / .3})`; x.stroke();
    }
    return { tip: hand([985, 440]), lips: head([925, 440]) };
  };
  return { canvas, draw, context: x, photo, hand: s => pose({ ...rest, ...s }).hand };
}

const wave = (t, hz, phase = 0) => Math.sin((t * hz + phase) * Math.PI * 2);
/** One bite, from the bowl to the swallow. k is the pace. */
function bite(t, { level = 1, chews = 1, greedy = 0 }) {
  const end = 1.35 + chews, s = {};
  s.arm = track([[0,.45],[.24,.5],[.72,0],[1.35,.02],[1.75,.42],[end + .3,.45]], t);
  s.wrist = track([[0,-.95],[.24,-1.1],[.62,-.08],[.8,0],[1.3,.05],[1.75,-.9],[end + .3,-.95]], t);
  s.ax = track([[0,8],[.2,-10],[.72,14],[.98,-24,"in"],[1.1,-26],[1.32,44,"out"],[1.7,8]], t);
  s.ay = track([[0,-4],[.18,12],[.5,0],[.98,-8],[1.08,-40],[1.32,-6],[1.7,-4]], t);
  s.full = t > .2 && t < 1.07 ? 1 : 0; s.inside = t > .86 && t < 1.3 ? 1 : 0;
  s.jaw = track([[0,0],[.3,0],[.68,1.12 + greedy * .2],[.98,1.15 + greedy * .2],[1.09,0,"in"]], t);
  s.nod = track([[0,.03],[.3,.02],[.66,-.02],[.98,.085],[1.12,.1],[1.35,-.02],[1.6,0]], t);
  s.hx = track([[0,0],[.5,-4],[.98,20 + greedy * 6],[1.12,22],[1.4,0]], t); s.hy = track([[0,4],[.5,-4],[1,8],[1.12,16],[1.4,0]], t);
  s.squash = track([[1.02,0],[1.12,.022],[1.35,-.006],[1.55,0]], t);
  s.ears = track([[0,0],[.6,-.12],[1.06,.05],[1.16,.22],[1.5,0]], t);
  const c = t - 1.3, on = track([[1.25,0],[1.4,1],[end - .22,1],[end,0]], t);
  s.chew = on * 26 * Math.abs(wave(c, 1.7)); s.puff = on * (.42 + greedy * .1 + .16 * wave(c, 1.7));
  s.nod += on * .018 * wave(c, 1.7); s.hy += on * 5 * Math.abs(wave(c, 1.7)); s.hx += on * 4 * wave(c, 1.7);
  s.ears += on * .05 * wave(c, 3.4, .2);
  s.nod += track([[end - .16,0],[end - .02,-.05],[end + .2,0]], t); s.hy += track([[end - .16,0],[end - .02,-9],[end + .2,0]], t); // the swallow
  s.level = level; return s;
}
const meals = {
  /** Slowly and with pleasure: two spoons. */
  a: { length: 6.9, at(t) { const one = 2.95; return t < one ? [bite(t, { level: track([[0,1],[.25,.86]], t), chews: 1.35 }), t] : [bite(t - one, { level: track([[0,.86],[.25,.66]], t - one), chews: 1.15 }), t - one]; }, bites: [1.07, 4.02], joy: 5.5 },
  /** Hungry: four spoons in a hurry, full cheeks, rice everywhere. */
  b: { length: 6.2, at(t) { const one = 1.28 / 1.55, n = Math.min(Math.floor(t / one), 3), u = (t - n * one) * 1.55;
      const s = bite(u, { level: 1 - .17 * n - track([[0,0],[.25,.17]], u), chews: n === 3 ? 2.1 : .5, greedy: 1 });
      const cheeks = Math.max(0, n - (n === 3 && u > 3.2 ? 9 : 0)); s.puff = Math.max(s.puff, Math.min(cheeks * .2, .6)) ; s.ears += .05 * wave(t, 5); return [s, u]; }, bites: [0,1,2,3].map(n => (n * 1.28 + 1.07) / 1.55), joy: 4.75 },
};
/** Where everything is t seconds into a meal. */
export function meal(kind, t) {
  const m = meals[kind], [s] = m.at(Math.min(t, m.length)), u = t - m.joy;
  s.tail = .05 * wave(t, .9) + (u > 0 ? .09 * wave(u, 2.6) * track([[0,0],[.2,1],[m.length - m.joy,0]], u) : 0);
  if (u > 0) { const on = track([[0,0],[.18,1],[9,1]], u); s.jaw = Math.max(s.jaw, on); s.chew *= 1 - on; s.puff *= 1 - on; s.arm = s.arm * (1 - on); s.wrist *= 1 - on; s.ax = (1 - on) * s.ax + on * (30 + 10 * wave(u, 2.6)); s.ay = (1 - on) * s.ay + on * (-26 + 16 * wave(u, 2.6, .2)); s.full = 0; s.inside = 0;
    s.nod += .035 * wave(u, 1.3) * on; s.squash += .016 * wave(u, 2.6) * on; }
  return s;
}
export { meals };

const GRAIN = ["#f7c445", "#f2b13a", "#fbd66b", "#f08a24", "#6aa13a"];
/** The wolf at his bowl on a canvas: play("a"), play("b"), or hold the spoon yourself. */
export class Table {
  constructor(eater) {
    Object.assign(this, { eater, bits: [], start: 0, kind: null, level: 1, full: 1, bitten: 9, eaten: 0, tip: [985, 452], want: null, last: 0, look: 0, after: 9, joy: 9 });
    const c = eater.canvas, where = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 1536, (e.clientY - b.top) / b.height * 1024]; };
    c.style.touchAction = "pan-y"; // A finger beside the spoon scrolls the page; on the spoon it holds the spoon.
    c.addEventListener("touchstart", e => { if (this.grab) e.preventDefault(); }, { passive: false });
    c.addEventListener("pointerdown", e => { const p = where(e); if (this.kind === "c" && p[0] > 860 && p[1] > 300 && p[1] < 760) { c.setPointerCapture(e.pointerId); this.grab = [this.tip[0] - p[0], this.tip[1] - p[1]]; this.want = this.tip; this.from = p; this.letGo = 0; } });
    c.addEventListener("pointermove", e => { if (!this.grab) return; const p = where(e); this.want = [Math.min(Math.max(p[0] + this.grab[0], 905), 1130), Math.min(Math.max(p[1] + this.grab[1], 400), 612)]; });
    for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => { if (!this.grab) return; this.grab = null; this.letGo = .35; // a quick flick still arrives, and a plain press feeds him too
      if (this.full && (Math.hypot(this.want[0] - 945, this.want[1] - 440) < 75 || this.want === this.tip || Math.hypot(this.want[0] - this.tip[0], this.want[1] - this.tip[1]) < 4)) { this.want = [940, 436]; this.letGo = .7; } });
  }
  play(kind) { Object.assign(this, { kind, start: performance.now() / 1000, done: 0, level: 1, full: 1, eaten: 0, bitten: 9, joy: 9, tip: [1000, 470], bits: [] }); }
  /** One spoon without a hand on it. */
  feed() { if (this.full && !this.grab) { this.want = [940, 436]; this.letGo = .7; } }
  crumbs(x, y, n, power) { for (let i = 0; i < n; i++) { const a = -Math.PI * (.1 + .8 * Math.random()), v = power * (.4 + Math.random()); this.bits.push({ x, y, dx: Math.cos(a) * v, dy: Math.sin(a) * v, r: Math.random() * 6, turn: (Math.random() - .5) * 14, life: 1.1, color: GRAIN[Math.random() * 5 | 0] }); } }
  state(now, dt) {
    if (this.kind === "a" || this.kind === "b") {
      const t = now - this.start, m = meals[this.kind];
      while (m.bites[this.done] < t) { this.done++; this.crumbs(935, 430, this.kind === "b" ? 16 : 6, this.kind === "b" ? 620 : 380); }
      this.yum = t - m.joy; if (t > m.length + .6) this.play(this.kind); return meal(this.kind, t);
    }
    // The visitor moves the spoon; the arm, the head and the mouth follow it.
    if (this.letGo && (this.letGo -= dt) <= 0) { this.letGo = 0; this.want = null; }
    this.bitten += dt; this.joy += dt; this.yum = this.joy < 3 ? this.joy : -1;
    const eating = this.bitten < .42, home = this.full ? [1012, 462] : [1000, 600], to = eating ? [962, 412] : this.want ?? home, soft = 1 - Math.exp(-dt * (this.want ? 22 : 7));
    this.tip = [this.tip[0] + (to[0] - this.tip[0]) * soft, this.tip[1] + (to[1] - this.tip[1]) * soft];
    const [tx, ty] = this.tip, k = Math.min(Math.max((ty - 455) / 145, 0), 1), s = { arm: .45 * k, wrist: -.95 * k };
    const at = this.eater.hand(s)([985, 452]); s.ax = tx - at[0]; s.ay = ty - at[1];
    if (!this.full && ty > 585 && this.eaten < 4) { this.full = 1; this.crumbs(1000, 575, 7, 260); this.eaten++; }
    const far = Math.hypot(tx - 945, ty - 440), near = Math.min(Math.max(1 - (far - 40) / 130, 0), 1);
    this.look += ((this.full ? near : 0) - this.look) * (1 - Math.exp(-dt * 12));
    if (this.full && !eating && this.want && far < 46) { this.bitten = 0; }
    if (this.bitten > .12 && this.bitten < .42 && this.full) { this.full = 0; this.crumbs(940, 425, 9, 430); this.onbite?.(); if (this.eaten >= 4) this.joy = -1.5; }
    const b = this.bitten, on = track([[.3,0],[.45,1],[1.35,1],[1.6,0]], b);
    s.jaw = eating ? track([[0,1.15],[.12,0,"in"]], b) : on > 0 ? 0 : .28 + this.look * .95; s.inside = eating ? 1 : 0; s.full = this.full; if (!on && !eating && !this.full) s.jaw = .2;
    const lean = Math.max(this.look, eating ? 1 : 0); s.nod = .07 * lean + .00035 * (ty - 460) * (1 - on); s.hx = 20 * lean; s.hy = 6 * lean + .05 * (ty - 460); s.ears = -.1 * this.look + .2 * track([[0,0],[.14,1],[.5,0]], b);
    s.chew = on * 26 * Math.abs(wave(b, 1.9)); s.puff = on * (.42 + .16 * wave(b, 1.9)); s.nod += on * .02 * wave(b, 1.9); s.hy += on * 5 * Math.abs(wave(b, 1.9));
    s.squash = .02 * track([[.05,0],[.16,1],[.5,0]], b); this.level += ((1 - .19 * this.eaten) - this.level) * (1 - Math.exp(-dt * 9)); s.level = this.level;
    s.tail = .05 * wave(now, .9 + 0) + .05 * this.look * wave(now, 2.4);
    if (this.joy > 0 && this.joy < 3) { s.jaw = 1; s.chew = s.puff = 0; s.tail = .1 * wave(now, 2.6); s.nod += .04 * wave(now, 1.3); s.squash = .016 * wave(now, 2.6); if (this.joy > 2.8) { this.eaten = 0; } }
    return s;
  }
  frame(ms) {
    const now = ms / 1000, dt = Math.min(now - (this.last || now), .05); this.last = now;
    if (!this.start || this.start > now) this.start = now;
    const s = this.state(now, dt), x = this.eater.context; this.eater.draw(s);
    x.lineCap = "round"; // steam, above the rice
    for (let i = 0; i < 3; i++) { const u = (now * .32 + i / 3) % 1, a = Math.sin(u * Math.PI) * .38 * Math.min(s.level * 1.3, 1); x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = 7 - 4 * u; x.beginPath();
      for (let k = 0; k <= 10; k++) { const y = 560 - u * 90 - k * 5, q = 875 + i * 42 + Math.sin(k * .55 + now * 2.2 + i * 2) * (4 + 9 * u); k ? x.lineTo(q, y) : x.moveTo(q, y); } x.stroke(); }
    this.bits = this.bits.filter(b => (b.life -= dt) > 0);
    for (const b of this.bits) { b.dy += 1500 * dt; b.x += b.dx * dt; b.y += b.dy * dt; b.r += b.turn * dt; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.globalAlpha = Math.min(b.life * 4, 1); x.fillStyle = b.color; x.beginPath(); x.ellipse(0, 0, 12, 6.5, 0, 0, 7); x.fill(); x.restore(); }
    if (this.yum > 0) { const k = track([[0,0],[.16,1.25,"out"],[.3,1]], this.yum) * (1 + .06 * wave(now, 2.6)); x.save(); x.translate(1050, 250); x.scale(k, k); x.translate(-1050, -250); path(x, [[1038,142],[1153,142],[1153,298],[1086,298],[1084,254],[1064,246],[1038,226]]); x.clip(); x.drawImage(this.eater.photo, 0, 0); x.restore(); }
  }
}

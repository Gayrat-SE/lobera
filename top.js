// Three ball games with the same wolf. The field is the app's own: 572 × 174.
import { Rig, load, sheet, path, track } from "./rig.js";
export const FW = 572, FH = 174, FLOOR = 164;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(Math.max(v, a), b), rnd = (a, b) => a + Math.random() * (b - a);

/** Where the joints are in every picture, in its own pixels. */
const JOINTS = {
  run: { ear: [650,210], crown: [1010,60], nose: [1325,535], brow: [1200,330], chin: [1260,630], chest: [950,640], neck: [700,390], back: [560,400], rump: [430,500], belly: [640,700], tailBase: [500,370], tailMid: [290,370], tail: [75,330],
    rearFar: [240,740], rearFarKnee: [350,600], rearNear: [370,850], rearNearKnee: [520,720], frontNear: [870,830], frontNearKnee: [1000,700], frontFar: [1380,790], frontFarKnee: [1170,690] },
  trot: { ear: [740,130], ear2: [1110,60], crown: [950,60], nose: [1190,370], chin: [1170,500], chest: [1010,560], back: [700,520], rump: [560,560], belly: [740,680], tail: [240,400], tailMid: [450,270], tailBase: [620,500],
    rearNear: [380,930], rearNearKnee: [450,760], rearFar: [740,900], rearFarKnee: [640,760], frontNear: [920,950], frontNearKnee: [880,780], frontFar: [1190,780], frontFarKnee: [1080,700] },
  leap: { ear: [600,200], ear2: [1050,150], crown: [760,100], nose: [1035,480], chin: [970,590], chest: [740,560], back: [560,400], rump: [460,440], tail: [160,360], tailMid: [330,200], tailBase: [500,370],
    rearFar: [270,640], rearNear: [400,800], rearNearKnee: [500,660], frontNear: [910,800], frontNearKnee: [780,640], frontFar: [1150,610], frontFarKnee: [980,640] },
  ready: { ear: [440,250], ear2: [850,80], crown: [700,100], nose: [885,300], chin: [880,450], chest: [860,620], waist: [760,700], hip: [650,850], hip2: [950,850], foot: [680,960], foot2: [930,960], tail: [250,570], tailMid: [300,800], tailBase: [560,900],
    pawL: [520,400], elbowL: [600,540], pawR: [1100,300], elbowR: [1040,450] },
  sad: { crown: [900,60], ear: [620,180], ear2: [1060,250], nose: [960,430], chest: [820,620], feet: [800,930], tail: [330,760], tailBase: [500,900] },
};
function clean(photo, name) { // ball, grass and lights belong to the old picture, not to the wolf
  return sheet(1536, 1024, x => {
    x.drawImage(photo, 0, 0); x.globalCompositeOperation = "destination-out";
    if (name === "leap") { x.beginPath(); x.arc(1232, 805, 152, 0, TAU); x.fill(); x.fillRect(1213, 440, 323, 584); x.fillRect(0, 862, 1536, 162); x.fillRect(0, 760, 330, 264); }
    if (name === "ready") { x.fillRect(985, 0, 551, 236); path(x, [[1030,600],[1150,540],[1290,420],[1290,760],[1030,760]]); x.fill(); x.beginPath(); x.arc(1163, 475, 30, 0, TAU); x.fill(); }
    if (name === "sad") { path(x, [[905,0],[905,62],[936,110],[954,152],[962,162],[969,143],[981,165],[992,190],[995,221],[1010,225],[1033,230],[1060,243],[1087,263],[1110,290],[1130,323],[1139,357],[1140,420],[1536,420],[1536,0]]); x.fill(); } // the cloud and its light
    if (name === "run" || name === "trot") return;
    const d = x.getImageData(0, 0, 1536, 1024), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const [r, g, b, a] = [p[i], p[i + 1], p[i + 2], p[i + 3]]; if (!a) continue; const green = g - Math.max(r, b), px = (i / 4) % 1536;
      if (green > 4) { const grey = r * .5 + b * .5; if (name === "ready" && px < 640 && a > 200) { const v = Math.min(grey + 20, 175); p[i] = v; p[i + 1] = v - 3; p[i + 2] = v - 6; } else { p[i + 1] = grey; p[i + 3] = a * clamp(1 - (green - 4) / 16, 0, 1); } } 
      else if (name !== "sad" && a < 235 && (i / 4 / 1536) > 560) p[i + 3] = a < 150 ? 0 : a; }
    alone(d); x.putImageData(d, 0, 0);
    if (name === "ready") { // the ball left a grey arc on his tail: fur from beside it covers it
      const fur = sheet(1536, 1024, c => c.drawImage(x.canvas, 0, 0)); x.globalCompositeOperation = "source-atop";
      for (let n = 0; n < 2; n++) for (const [a, b] of [[395,690],[405,735],[420,655],[450,770],[440,700],[470,735],[460,640],[500,620],[500,680],[520,740],[500,780],[540,650],[540,700]]) { const r = 46, sx = n ? 335 : 350, sy = 690 + (a * 7 + b * 3) % 40;
        x.drawImage(sheet(r * 2, r * 2, c => { const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(.4, "#000"); g.addColorStop(1, "#0000"); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); c.globalCompositeOperation = "source-in"; c.drawImage(fur, r - sx, r - sy); }), a - r, b - r); }
    }
  });
}
/** Keeps the wolf and drops every speck that does not touch him. */
function alone({ width: w, height: h, data: p }) {
  const seen = new Uint8Array(w * h), st = [(h / 2 | 0) * w + 760];
  while (p[st[0] * 4 + 3] < 200) st[0]--;
  seen[st[0]] = 1;
  while (st.length) { const j = st.pop(); for (const q of [j - 1, j + 1, j - w, j + w]) if (q >= 0 && q < w * h && !seen[q] && p[q * 4 + 3] > 24) { seen[q] = 1; st.push(q); } }
  for (let i = 0; i < w * h; i++) if (!seen[i] && !(seen[i - 1] || seen[i + 1] || seen[i - w] || seen[i + w])) p[i * 4 + 3] = 0;
}
const POSES = {
  run(t) { const g = .5 - .5 * Math.cos(t * TAU), s = Math.sin(t * TAU), up = Math.max(s, 0), dn = Math.max(-s, 0);
    return { rearFar: [230 * g, 40 * g - 90 * up], rearFarKnee: [90 * g, -20 * up], rearNear: [215 * g, -20 * g - 70 * up], rearNearKnee: [70 * g, -20 * up], frontFar: [-300 * g, 70 * g - 90 * dn], frontFarKnee: [-120 * g, 20 * g], frontNear: [-40 * g + 150 * dn, 30 * g - 70 * dn], frontNearKnee: [60 * dn, -30 * dn],
      back: [0, -34 * g], rump: [45 * g, 6 * g], belly: [0, -24 * g], nose: [-8 * g, 26 * g], chin: [-8 * g, 26 * g], brow: [0, 18 * g], crown: [-14 * s, 10 * g], ear: [-10 * g, 34 * s], tail: [30 * g, -110 * s], tailMid: [20 * g, -50 * s] }; },
  trot(t, k = 1) { const s = Math.sin(t * TAU) * k, c = Math.cos(t * TAU) * k, a = Math.max(c, 0), b = Math.max(-c, 0);
    return { rearNear: [110 * s, -70 * a], rearNearKnee: [50 * s, -30 * a], frontFar: [60 * s - 60 * k, 110 * k - 80 * a], frontFarKnee: [30 * s - 20 * k, 30 * k], rearFar: [-110 * s, -70 * b], rearFarKnee: [-50 * s, -30 * b], frontNear: [-110 * s, -80 * b], frontNearKnee: [-40 * s, -30 * b],
      nose: [0, 8 * Math.abs(s)], crown: [0, 8 * Math.abs(s)], ear: [-6, 14 * s], tail: [60 * c, -30 * s], tailMid: [30 * c, -10 * s] }; },
  still(t) { const s = Math.sin(t * TAU); return { frontFar: [-60, 120], frontFarKnee: [-20, 40], crown: [0, 7 * s], ear: [0, 9 * s], ear2: [0, 9 * s], nose: [0, 7 * s], chin: [0, 6 * s], chest: [0, 4 * s], tail: [60 * Math.sin(t * 3 * TAU), 0], tailMid: [26 * Math.sin(t * 3 * TAU), 0] }; },
  leap(t) { const k = clamp(t, 0, 1); return { frontNear: [60 * k, -70 * k], frontFar: [60 * k, -60 * k], rearFar: [-60 * k, 40 * k], rearNear: [-50 * k, 30 * k], ear: [-30 * k, 50 * k], ear2: [-30 * k, 30 * k], tail: [-10 * k, 70 * k], crown: [-20 * k, 0] }; },
  ready(t, lean = 0) { const s = Math.sin(t * TAU), q = Math.abs(s); return { pawL: [-8 - 14 * s, -20 * q], pawR: [14 * s, -20 * q], elbowL: [-6 * s, -6 * q], elbowR: [6 * s, -6 * q], crown: [lean * 50, 12 * q], nose: [lean * 46, 14 * q], chin: [lean * 40, 12 * q], ear: [lean * 46, 18 * q], ear2: [lean * 50, 18 * q], chest: [lean * 24, 12 * q], waist: [lean * 10, 8 * q], hip: [0, 8 * q], hip2: [0, 8 * q], tail: [-40 * s, 0] }; },
  sad(t) { const s = Math.sin(t * TAU); return { crown: [0, 10 + 8 * s], nose: [0, 14 + 9 * s], ear: [-6, 16 + 9 * s], ear2: [6, 20 + 9 * s], chest: [0, 5 * s] }; },
};
const PICTURE = { run: "05", trot: "04", leap: "16", ready: "13", sad: "17" };

export async function makeWolf(size = 512) {
  const rig = new Rig(size), names = Object.keys(PICTURE), photos = await Promise.all(names.map(n => load(`img/rig-${PICTURE[n]}.avif`))), tex = {};
  names.forEach((n, i) => tex[n] = rig.texture(clean(photos[i], n)));
  const blank = rig.texture(sheet(2, 2, () => {}));
  const ball = sheet(128, 128, x => { x.beginPath(); x.arc(64, 64, 63, 0, TAU); x.clip(); x.drawImage(photos[names.indexOf("leap")], 1232 - 147, 804 - 147, 294, 294, 0, 0, 128, 128); });
  /** Draws a pose so that the point `foot` of the picture stands on (x, y); `tall` is the wolf's height on the field. */
  const draw = (c, pose, t, { x, y, tall = 84, flip = false, tilt = 0, squash = 0, arg, lift = 0 }) => {
    const picture = pose === "still" ? "trot" : pose, joints = JOINTS[picture], moved = POSES[pose](t, arg);
    rig.begin(); rig.draw({ img: tex[picture], mask: blank, pins: Object.entries(joints).map(([k, [a, b]]) => [a, b, a + (moved[k]?.[0] ?? 0), b + (moved[k]?.[1] ?? 0)]) });
    const [cx, base, high] = { run: [760, 890, 860], trot: [760, 990, 980], leap: [660, 860, 830], ready: [780, 1000, 990], sad: [820, 980, 960] }[picture], k = tall / high;
    c.save(); c.translate(x, y - lift); c.scale(flip ? -1 : 1, 1); c.translate(0, -tall / 2); c.rotate(tilt); c.translate(0, tall / 2); c.scale(k * (1 + squash * .7), k * (1 - squash)); c.drawImage(rig.canvas, -cx, -base, 1536, 1024); c.restore();
  };
  return { draw, ball };
}

class Field {
  constructor(wolf, context, words, best = 0) { Object.assign(this, { wolf, c: context, words, best, note: null, bits: [], rings: [], shake: 0, pop: 0, score: 0, pointer: null, down: false, now: 0, said: null }); }
  puff(x, y, n = 6, color = "#8ED8FF") { for (let i = 0; i < n; i++) this.bits.push({ x, y, dx: rnd(-70, 70), dy: rnd(-60, -5), s: rnd(2, 5), life: rnd(.25, .5), all: .5, color, g: 60 }); }
  burst(x, y) { for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), v = rnd(60, 230); this.bits.push({ x, y, dx: Math.cos(a) * v, dy: Math.sin(a) * v - 60, s: rnd(2, 4.5), life: rnd(.5, 1), all: 1, color: ["#8ED8FF","#fff","#1D5BC8","#FFC545"][i % 4], g: 320 }); } }
  hit(x, y) { this.rings.push({ x, y, t: 0 }); this.shake = 1; }
  say(text) { this.said = { text, t: 0 }; }
  paintBall(x, y, r, turn, flat = 0, along = 0) { const c = this.c; c.save(); c.translate(x, y); c.rotate(along); c.scale(1 - flat, 1 + flat * .8); c.rotate(turn - along); c.drawImage(this.wolf.ball, -r, -r, r * 2, r * 2); c.restore(); }
  shadow(x, w, y = FLOOR) { const c = this.c; c.fillStyle = "#0007"; c.beginPath(); c.ellipse(x, y + 2, Math.max(w, 1), Math.max(w * .13, 1), 0, 0, TAU); c.fill(); }
  frame(dt) {
    const c = this.c; this.now += dt; c.save(); c.clearRect(0, 0, FW, FH); c.fillStyle = "#10171F"; c.fillRect(0, 0, FW, FH);
    this.shake = Math.max(0, this.shake - dt * 5); c.translate(rnd(-1, 1) * this.shake * 2.4, rnd(-1, 1) * this.shake * 2.4);
    this.step(dt); this.paint(dt);
    for (const b of this.bits) { b.life -= dt; b.dy += b.g * dt; b.x += b.dx * dt; b.y += b.dy * dt; c.globalAlpha = clamp(b.life / b.all * 1.6, 0, 1); c.fillStyle = b.color; c.beginPath(); c.arc(b.x, b.y, b.s, 0, TAU); c.fill(); } this.bits = this.bits.filter(b => b.life > 0);
    for (const r of this.rings) { r.t += dt * 3.4; c.globalAlpha = Math.max(1 - r.t, 0); c.strokeStyle = "#fff"; c.lineWidth = 4 * (1 - r.t) + .5; c.beginPath(); c.arc(r.x, r.y, 10 + 26 * r.t, 0, TAU); c.stroke(); } this.rings = this.rings.filter(r => r.t < 1);
    c.globalAlpha = 1;
    if (this.said) { const s = this.said; s.t += dt; const k = track([[0,.3],[.12,1.18,"out"],[.24,1]], s.t); c.globalAlpha = track([[0,0],[.06,1],[1,1],[1.3,0]], s.t); c.save(); c.translate(FW / 2, 50); c.scale(k, k); c.font = '900 42px "HelveticaNeue-CondensedBlack","Arial Narrow",sans-serif'; c.textAlign = "center"; c.lineWidth = 8; c.strokeStyle = "#10171F"; c.lineJoin = "round"; c.strokeText(s.text, 0, 12); c.fillStyle = "#fff"; c.fillText(s.text, 0, 12); c.restore(); c.globalAlpha = 1; if (s.t > 1.3) this.said = null; }
    if (this.note) { c.font = '600 14px system-ui, sans-serif'; c.textAlign = "center"; const wide = c.measureText(this.note).width + 26; c.fillStyle = "#000c"; c.beginPath(); c.roundRect(FW / 2 - wide / 2, 6, wide, 26, 13); c.fill(); c.fillStyle = "#EAF1F7"; c.fillText(this.note, FW / 2, 24); }
    c.restore();
  }
  /** The round is over: the page keeps the record. */
  finish() { this.best = Math.max(this.best, this.score); this.note = this.words("score", this.score) + "  ·  " + this.words("best", this.best); this.onend?.(this.score); }
  number(dt) { const c = this.c; this.pop = Math.max(0, this.pop - dt * 4); c.save(); c.translate(FW / 2, 86); const k = 1 + .35 * this.pop; c.scale(k, k); c.font = '900 92px "HelveticaNeue-CondensedBlack","Arial Narrow",sans-serif'; c.textAlign = "center"; c.fillStyle = this.pop > 0 ? "#2C4A6E" : "#1C2733"; c.fillText(this.score || "", 0, 34); c.restore(); }
}

/** A. Keepie-uppie: the wolf runs under the pointer and heads the ball himself. */
export class Heads extends Field {
  constructor(...a) { super(...a); this.reset(); }
  reset() { Object.assign(this, { x: 200, v: 0, right: true, step_: 0, jump: 0, air: 0, land: 1, score: 0, over: 0, ball: { x: 300, y: 30, dx: 0, dy: 0, turn: 0, flat: 0 }, waiting: true, note: null }); }
  step(dt) {
    if (this.over) { this.over += dt; if (this.over > 2.4) this.reset(); const b = this.ball; b.dy += 700 * dt; b.x += b.dx * dt; b.y += b.dy * dt; if (b.y > FLOOR - 15) { b.y = FLOOR - 15; b.dy *= -.55; b.dx *= .8; } b.turn += b.dx * dt / 15; this.v *= .9; return; }
    const b = this.ball, pace = Math.min(1 + this.score * .03, 1.9), want = this.pointer ? this.pointer[0] : this.x + this.reach();
    if (this.pointer) this.waiting = false;
    // His head, not his middle, goes under the pointer.
    const gap = want - (this.x + this.reach()); if (Math.abs(want - this.x) > 46 && !this.air) this.right = want > this.x;
    const speed = clamp(gap * 9, -430, 430); this.v += (speed - this.v) * (1 - Math.exp(-dt * 14)); this.x = clamp(this.x + this.v * dt, 40, FW - 40); this.step_ += Math.abs(this.v) * dt / 95; this.land += dt;
    if (Math.abs(this.v) > 250 && Math.random() < dt * 14) this.puff(this.x - Math.sign(this.v) * 40, FLOOR, 1, "#33475C");
    if (!this.waiting) { b.dy += 300 * pace * pace * dt; b.x += b.dx * pace * dt; b.y += b.dy * dt; } else b.y = 34 + 5 * Math.sin(this.now * 3);
    if (b.x < 15 || b.x > FW - 15) { b.x = clamp(b.x, 15, FW - 15); b.dx *= -1; } b.turn += b.dx * dt / 15; b.flat = Math.max(0, b.flat - dt * 5);
    const hx = this.x + this.reach(), headY = FLOOR - 78, close = Math.abs(b.x - hx) < 36;
    if (!this.air && b.dy > 0 && close && b.y > headY - 15 - b.dy * .13 - 14) { this.air = .0001; this.struck = false; }
    if (this.air) { this.air += dt; if (!this.struck && (b.y > headY - 29 || this.air > .2)) { this.struck = true; const off = b.x - hx; b.dy = -Math.sqrt(2 * 300 * pace * pace * 50); b.dx = clamp(off * 3.2 + this.v * .25 + rnd(-46, 46), -170, 170); b.y = Math.min(b.y, headY - 26); b.flat = .34; this.score++; this.pop = 1; this.hit(b.x, b.y + 12); if (this.score % 10 === 0) { this.burst(b.x, b.y); this.say(this.score + "!"); } }
      if (this.air > .46) { this.air = 0; this.land = 0; this.puff(this.x, FLOOR, 7, "#33475C"); } }
    if (b.y > FLOOR - 15) { b.y = FLOOR - 15; b.dy = -190; this.over = .0001; this.puff(b.x, FLOOR, 8); this.finish(); }
  }
  reach() { return this.right ? 34 : -34; }
  paint(dt) {
    this.number(dt); const b = this.ball, c = this.c, flip = !this.right;
    c.fillStyle = "#1A2530"; c.fillRect(0, FLOOR + 3, FW, 2);
    const up = this.air ? Math.sin(Math.min(this.air / .46, 1) * Math.PI) * 24 : 0; this.shadow(this.x, 46 - up * .7); this.shadow(b.x, 13 * (.45 + .55 * b.y / FLOOR));
    const squash = this.land < .22 ? .16 * (1 - this.land / .22) : 0;
    if (this.over) this.wolf.draw(c, "sad", this.now * .5, { x: this.x, y: FLOOR, tall: 84, flip });
    else if (this.air) this.wolf.draw(c, "leap", track([[0,.1],[.16,1],[.46,.2]], this.air), { x: this.x, y: FLOOR, tall: 78, flip, lift: up, tilt: track([[0,-.1],[.14,-.5,"out"],[.46,.12]], this.air) });
    else if (Math.abs(this.v) > 38) this.wolf.draw(c, "run", this.step_, { x: this.x, y: FLOOR, tall: 78, flip, lift: 5 * Math.abs(Math.sin(this.step_ * Math.PI)), squash, tilt: -.0001 * this.v * (flip ? -1 : 1) });
    else this.wolf.draw(c, "still", this.now * .4, { x: this.x, y: FLOOR, tall: 88, flip, squash });
    this.paintBall(b.x, b.y, 15, b.turn, -b.flat);
  }
  bot() { const b = this.ball; this.pointer = [b.x + 8 * Math.sin(this.now * 2), 90]; }
}

/** B. Penalties: press a spot in the goal; the wolf keeps it. */
export class Keeper extends Field {
  constructor(...a) { super(...a); this.goal = { l: 96, r: 476, t: 16, b: 128 }; this.reset(); }
  reset() { Object.assign(this, { score: 0, k: 286, sway: 0, shot: null, rest: 0, over: 0, net: 0, note: null }); }
  press([x, y]) { if (this.shot || this.over || y > 140) return; const g = this.goal, to = [clamp(x, 40, 532), clamp(y, 4, g.b - 8)], dive = to[0] - this.k, far = Math.min(Math.abs(dive), 118 + this.score * 3);
    const inside = to[0] > g.l + 6 && to[0] < g.r - 6 && to[1] > g.t + 4, reach = Math.abs(dive) - far; this.shot = { t: 0, to, from: this.k, by: Math.sign(dive) * far, saved: inside && reach < 26 && !(Math.abs(dive) > 74 && to[1] < 40), out: !inside, done: false }; this.hit(286, 156); }
  step(dt) {
    if (this.over) { this.over += dt; if (this.over > 2.6) this.reset(); return; }
    this.net = Math.max(0, this.net - dt * 2.2); const s = this.shot;
    if (!s) { this.sway += dt * (1.5 + Math.min(this.score * .16, 2)); this.k = 286 + 84 * Math.sin(this.sway); return; }
    s.t += dt;
    if (s.t > .42 && !s.done) { s.done = true; if (s.saved) { this.hit(s.to[0], s.to[1]); this.say(this.words("saved")); } else if (s.out) { this.say(this.words("out")); } else { this.score++; this.pop = 1; this.net = 1; this.netAt = s.to; this.say(this.words("goal")); this.burst(...s.to); this.shake = 1.6; } }
    if (s.t > 1.5) { if (s.saved || s.out) { this.over = .0001; this.won = s.saved; this.finish(); } else { this.shot = null; this.sway = Math.asin(clamp((this.k - 286) / 84, -1, 1)); } }
    if (s.t > .9 && !s.saved && !s.out) this.k += (286 - this.k) * (1 - Math.exp(-dt * 8));
  }
  paint(dt) {
    const c = this.c, g = this.goal, s = this.shot; c.fillStyle = "#16324F"; c.beginPath(); c.moveTo(0, 122); c.lineTo(FW, 122); c.lineTo(FW, FH); c.lineTo(0, FH); c.fill(); c.fillStyle = "#1B3C5E"; for (let i = 0; i < 6; i += 2) { c.beginPath(); c.moveTo(i * 95, 122); c.lineTo(i * 95 + 95, 122); c.lineTo(i * 95 + 95 + (i - 2) * 30, FH); c.lineTo(i * 95 + (i - 3) * 30, FH); c.fill(); }
    c.strokeStyle = "#ffffff30"; c.lineWidth = 1; const bulge = (x, y) => { if (!this.net) return [x, y]; const d = Math.hypot(x - this.netAt[0], y - this.netAt[1]), k = Math.exp(-d * d / 2600) * this.net * 16 * Math.cos((1 - this.net) * 9); return [x + k * .3, y - k]; };
    for (let x = g.l; x <= g.r; x += 19) { c.beginPath(); for (let y = g.t; y <= g.b; y += 7) { const p = bulge(x, y); y === g.t ? c.moveTo(...p) : c.lineTo(...p); } c.stroke(); } for (let y = g.t; y <= g.b; y += 14) { c.beginPath(); for (let x = g.l; x <= g.r; x += 9.5) { const p = bulge(x, y); x === g.l ? c.moveTo(...p) : c.lineTo(...p); } c.stroke(); }
    c.save(); c.globalAlpha = .85; this.pop = Math.max(0, this.pop - dt * 4); c.translate(48, 66); c.scale(1 + .4 * this.pop, 1 + .4 * this.pop); c.font = '900 54px "HelveticaNeue-CondensedBlack","Arial Narrow",sans-serif'; c.textAlign = "center"; c.fillStyle = "#8ED8FF"; c.fillText(this.score, 0, 18); c.restore();
    const post = () => { c.strokeStyle = "#fff"; c.lineWidth = 5; c.lineJoin = "round"; c.beginPath(); c.moveTo(g.l, g.b); c.lineTo(g.l, g.t); c.lineTo(g.r, g.t); c.lineTo(g.r, g.b); c.stroke(); };
    post();
    const t = s ? s.t : 0, goalLine = g.b + 4;
    const ball = () => { if (!s) { const aim = this.pointer && !this.over && this.pointer[1] < 140; if (aim) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.arc(this.pointer[0], this.pointer[1], 13, 0, TAU); c.stroke(); c.setLineDash([]); } c.fillStyle = "#0006"; c.beginPath(); c.ellipse(286, 170, 18, 3.5, 0, 0, TAU); c.fill(); return this.paintBall(286, 155, 17, 0); }
      const u = clamp(t / .42, 0, 1), e = 1 - (1 - u) ** 1.6; let x = 286 + (s.to[0] - 286) * e, y = 155 + (s.to[1] - 155) * e - 22 * Math.sin(u * Math.PI) * (1 - s.to[1] / 240), r = 17 - 6.5 * e;
      if (t > .42 && !s.saved) { const q = t - .42; if (s.out) { x += (s.to[0] - 286) * q * .9; y -= q * 90; r = Math.max(10.5 - q * 7, 1); } else y = Math.min(s.to[1] + 320 * q * q, g.b - 8); }
      if (t > .42 && s.saved) { const p = this.hold; if (p) [x, y] = p; }
      this.paintBall(x, y, r, e * 14, u < 1 && u > 0 ? -.14 * (1 - u) : 0); };
    const dive = s && t > .1, caught = this.over && this.won;
    if (s && !dive || !s && !this.over) { this.shadow(this.k, 34, goalLine); this.wolf.draw(c, "ready", this.now * 1.25, { x: this.k, y: goalLine, tall: 88, arg: Math.cos(this.sway) * 1.2, squash: s ? .16 * (t / .1) : 0, lift: s ? 0 : 3 * Math.abs(Math.sin(this.now * 1.25 * TAU)) }); ball(); }
    else if (caught) { this.hold = null; const q = this.over, x = s.from + s.by, h = 12 * Math.abs(Math.sin(q * 7)); this.shadow(x, 34 - h, goalLine); this.wolf.draw(c, "ready", q * 1.1, { x, y: goalLine, tall: 90, lift: h, squash: .08 * Math.max(0, -Math.sin(q * 14)) }); this.paintBall(x + 30, goalLine - 72 - h - 4 * Math.abs(Math.sin(q * 1.1 * TAU)), 11, q * 2); }
    else if (this.over || s && t > 1.05 && !s.saved) { const x = this.over ? this.k : this.k; this.shadow(x, 34, goalLine); this.wolf.draw(c, s && s.out ? "ready" : "sad", this.now * .8, { x: s && s.out ? s.from + s.by : x, y: goalLine, tall: 82 }); if (!this.over) ball(); }
    else { const u = clamp((t - .1) / .32, 0, 1), e = 1 - (1 - u) ** 2, fall = clamp((t - .46) / .22, 0, 1), flip = s.by < 0, x = s.from + s.by * e * (s.saved ? 1 : 1), high = clamp((92 - s.to[1]) * .62, 4, 52), lift = high * e * (1 - fall * fall), tilt = track([[.1,-.15],[.3,-.42,"out"],[.46,-.3],[.68,.06]], t) * (high > 18 ? 1 : .35), k = s.saved ? 1 : 1;
      this.k = x; this.shadow(x, 46 - lift * .4, goalLine); if (s.saved && t > .42) this.hold = [x + (flip ? -46 : 46), goalLine - 34 - lift]; if (!s.saved) ball(); this.wolf.draw(c, "leap", e, { x: x - (flip ? -14 : 14) * k, y: goalLine, tall: 84, flip, lift, tilt, squash: fall > .8 && t < .85 ? .1 : 0 }); if (s.saved) ball(); if (fall > 0 && !s.dust) { s.dust = true; this.puff(x, goalLine, 9, "#5A7FA3"); } }
  }
  bot() { if (!this.shot && !this.over) { this.wait = (this.wait ?? .9) - 1 / 60; if (this.wait < 0) { const side = this.score < 2 ? -Math.sign(this.k - 286) || 1 : Math.sign(this.k - 286) || 1; this.press([286 + side * 160, this.score % 2 ? 36 : 84]); this.wait = .7; } } }
}

/** C. Throw: pull the ball and let go; he runs for it and brings it back. */
export class Fetch extends Field {
  constructor(...a) { super(...a); Object.assign(this, { x: 90, v: 0, right: true, step_: 0, mode: "wait", home: 120, ball: { x: 200, y: FLOOR - 13, dx: 0, dy: 0, turn: 0 }, jump: 0, land: 1, glad: 0 }); }
  throw(dx, dy) { Object.assign(this.ball, { dx: clamp(dx, -620, 620), dy: clamp(dy, -420, 200), held: false }); this.mode = "chase"; this.hit(this.ball.x, this.ball.y); this.home = clamp(this.ball.x, 90, FW - 90); this.react = .18; }
  step(dt) {
    const b = this.ball, mouth = this.right ? 47 : -47; this.land += dt; this.glad = Math.max(0, this.glad - dt);
    if (this.pull) { b.x = clamp(this.pointer[0], 15, FW - 15); b.y = clamp(this.pointer[1], 15, FLOOR - 13); b.dx = b.dy = 0; this.right = b.x > this.x; }
    else if (this.mode !== "bring") { b.dy += 760 * dt; b.x += b.dx * dt; b.y += b.dy * dt; if (b.y > FLOOR - 13) { b.y = FLOOR - 13; if (b.dy > 120) this.puff(b.x, FLOOR, 3, "#33475C"); b.dy *= b.dy > 60 ? -.56 : 0; b.dx *= .86; } if (b.x < 13 || b.x > FW - 13) { b.x = clamp(b.x, 13, FW - 13); b.dx *= -.7; } b.turn += b.dx * dt / 13; }
    let want = this.x, top = 400;
    if (this.mode === "chase") { this.react -= dt; if (this.react < 0) { want = b.x - mouth; this.right = Math.abs(b.x - this.x) > 20 ? b.x > this.x : this.right; if (!this.air && Math.abs(b.x - this.x) < 62 && b.y < FLOOR - 62 && b.dy > -60) { this.air = .0001; } if (Math.abs(b.x - this.x - mouth) < 20 && b.y > FLOOR - 62 - (this.air ? 46 : 0)) { this.mode = "bring"; this.score++; this.pop = 1; this.hit(b.x, b.y); if (this.air) { this.say(this.words("hop")); this.burst(b.x, b.y); } } } }
    if (this.mode === "bring") { want = this.home; top = 210; if (Math.abs(want - this.x) > 12) this.right = want > this.x; else { this.mode = "wait"; b.dx = this.right ? 60 : -60; b.dy = -130; this.glad = 1.6; } }
    if (this.air) { this.air += dt; if (this.air > .5) { this.air = 0; this.land = 0; this.puff(this.x, FLOOR, 7, "#33475C"); } }
    const speed = clamp((want - this.x) * 8, -top, top); this.v += (speed - this.v) * (1 - Math.exp(-dt * 9)); this.x = clamp(this.x + this.v * dt, 50, FW - 50); this.step_ += Math.abs(this.v) * dt / (this.mode === "bring" ? 74 : 95);
    if (Math.abs(this.v) > 280 && Math.random() < dt * 16) this.puff(this.x - Math.sign(this.v) * 40, FLOOR, 1, "#33475C");
  }
  paint(dt) {
    this.number(dt); const c = this.c, b = this.ball, flip = !this.right, up = this.air ? Math.sin(this.air / .5 * Math.PI) * 40 : 0, squash = this.land < .22 ? .16 * (1 - this.land / .22) : this.pull ? .1 : 0; c.fillStyle = "#1A2530"; c.fillRect(0, FLOOR + 3, FW, 2); this.shadow(this.x, 46 - up * .5);
    if (this.mode === "bring") { const bob = 3 * Math.abs(Math.sin(this.step_ * TAU)); b.x = this.x + (this.right ? 41 : -41); b.y = FLOOR - 47 - up - bob * .4; } else this.shadow(b.x, 12 * (.4 + .6 * b.y / FLOOR));
    if (this.air) this.wolf.draw(c, "leap", 1, { x: this.x, y: FLOOR, tall: 84, flip, lift: up, tilt: track([[0,-.1],[.16,-.6,"out"],[.5,.15]], this.air) });
    else if (this.mode === "chase" && Math.abs(this.v) > 60) this.wolf.draw(c, "run", this.step_, { x: this.x, y: FLOOR, tall: 82, flip, squash, lift: 5 * Math.abs(Math.sin(this.step_ * Math.PI)) });
    else if (Math.abs(this.v) > 30) this.wolf.draw(c, "trot", this.step_, { x: this.x, y: FLOOR, tall: 92, flip, squash, lift: 3 * Math.abs(Math.sin(this.step_ * TAU)) });
    else { const h = this.glad ? 12 * Math.abs(Math.sin(this.glad * 8)) : 0; this.wolf.draw(c, "still", this.now * .5, { x: this.x, y: FLOOR, tall: 92, flip, squash, lift: h }); }
    this.paintBall(b.x, b.y, 13, b.turn);
  }
  bot() { if (this.mode === "wait") { this.wait = (this.wait ?? .5) - 1 / 60; if (this.wait < 0) { this.wait = .9; const to = this.ball.x < FW / 2 ? 1 : -1; this.throw(to * rnd(330, 430), -rnd(300, 400)); } } }
}
/** Mouse and finger on a field. */
export function connect(canvas, game) {
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * FW, (e.clientY - r.top) / r.height * FH]; }; let trail = [];
  canvas.style.touchAction = "none"; canvas.onpointermove = e => { game.pointer = at(e); game.auto = false; trail.push([...game.pointer, performance.now()]); trail = trail.slice(-6); };
  canvas.onpointerdown = e => { game.pointer = at(e); game.auto = false; canvas.setPointerCapture(e.pointerId); game.press?.(game.pointer); if (game.throw && game.mode !== "bring" && Math.hypot(game.pointer[0] - game.ball.x, game.pointer[1] - game.ball.y) < 46) { game.pull = true; trail = [[...game.pointer, performance.now()]]; } };
  canvas.onpointerup = canvas.onpointercancel = () => { if (!game.pull) return; game.pull = false; const a = trail[0], b = trail.at(-1), t = Math.max((b[2] - a[2]) / 1000, .016); game.throw((b[0] - a[0]) / t * .8, (b[1] - a[1]) / t * .8); };
  canvas.onpointerleave = () => { if (!game.pull) game.pointer = null; };
}

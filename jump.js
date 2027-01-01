// "Download" was pressed on a Mac: the wolf leaves the page and jumps into the notch. The download itself goes on as usual.
import { makeWolf } from "./top.js"; import { track } from "./rig.js";
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(Math.max(v, a), b), rnd = (a, b) => a + Math.random() * (b - a);
const ease = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3, IN = 160;
let wolf;
/** The five pictures, read once; called early, so the jump can begin at once. */
export const ready = () => wolf ??= makeWolf(1536).catch(error => { wolf = null; throw error; });

/** `from`: where he stands and how tall he is, or null to come from below the window. `bump` shakes the notch, `onstart` is the moment he leaves the page. */
export async function jump({ from, notch, bump, onstart }) {
  const draw = (await ready()).draw, canvas = document.createElement("canvas"), c = canvas.getContext("2d"), dpr = Math.min(devicePixelRatio, 2), W = innerWidth, H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr; canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:8;pointer-events:none"; c.scale(dpr, dpr);
  const w = { pose: "leap", t: 0, tall: 190, y: H + 210, x: W / 2 + Math.min(300, W * .25), flip: true, tilt: 0, squash: 0, ...from }, top = notch.h, mid = W / 2, home = { ...w };
  let dt = 0, shake = 0, speed = 0, bits = [], inside = false, gone = false;
  const puff = (x, y, n) => { for (let i = 0; i < n; i++) bits.push({ x: x + rnd(-14, 14), y: y - rnd(0, 6), dx: rnd(-120, 120), dy: rnd(-90, -4), s: rnd(3, 8), life: rnd(.3, .6) }); };
  function* over(sec, step) { let t = 0; while (t < sec) { yield; t += dt; step(clamp(t / sec, 0, 1)); } }
  function* story() {
    puff(w.x, w.y, from ? 9 : 0);
    const { x: x0, y: y0, tall } = w, end = Math.min(IN + 36, tall), y1 = top + end * 1.05; let px = x0, py = y0;
    yield* over(.74, k => { const e = ease(clamp(k * 1.06, 0, 1)); w.tall = mix(tall, end, e); w.x = mix(x0, mid, k); w.y = y1 + (y0 - y1) * (1 - k) ** 2; const a = Math.atan2(w.y - py, Math.abs(w.x - px) + 2.5) * .8; px = w.x; py = w.y; w.t = track([[0, 0], [.3, 1], [1, 1]], k); w.tilt += (clamp(a, -1.25, -.8) - w.tilt) * .3; });
    // Head first into the dark, stuck for a moment, then in.
    inside = true; w.pose = "run"; w.t = .2; speed += 98; const at = y => w.y = y + w.tall / 2, hold = top + 54, xa = w.x, ya = w.y - w.tall / 2, ta = w.tilt, side = w.flip ? -6 : 6;
    yield* over(.2, k => { const e = out(k); w.tall = mix(end, IN, e); w.tilt = mix(ta, -Math.PI / 2, e); w.x = mix(xa, mid + side, e); at(mix(ya, hold, e)); });
    let n = 0; yield* over(.75, k => { w.t += dt * 3.4; const s = Math.sin(k * 11); w.tilt = -Math.PI / 2 + .13 * s; w.x = mid + side + 7 * s; at(hold - 10 * k + 4 * Math.abs(s)); if (Math.floor(k * 5) !== n) { n = Math.floor(k * 5); speed += 42; puff(mid + rnd(-70, 70), top, 2); } });
    yield* over(.16, k => at(mix(hold - 6, hold + 16, ease(k))));
    yield* over(.2, k => { at(mix(hold + 16, -150, k * k)); w.squash = -.2 * k; });
    gone = true; speed += 168; puff(mid, top, 16); yield* over(.5, () => {});
  }
  const play = story(); let before, first = true;
  await new Promise(done => {
    // A hidden tab gets no frames, and he must be home whatever happens.
    const end = () => { clearTimeout(late); canvas.remove(); bump(0); done(); }, late = setTimeout(end, 6000);
    const frame = ms => {
      dt = Math.min((ms - (before ?? ms)) / 1000, .05); before = ms; if (!canvas.isConnected && !first) return;
      const over = play.next().done; speed += (-shake * 420 - speed * 15) * dt; shake += speed * dt; bump(shake);
      c.clearRect(0, 0, W, H);
      if (!gone) {
        c.save();
        if (inside) { c.beginPath(); c.rect(0, top - 2, W, H); c.clip(); }
        else if (from) { const up = clamp((home.y - w.y) / 400, 0, 1); c.fillStyle = `rgba(2,10,24,${.4 * (1 - up)})`; c.beginPath(); c.ellipse(w.x, home.y, w.tall * (.48 - .2 * up), w.tall * .045, 0, 0, TAU); c.fill(); }
        draw(c, w.pose, w.t, w); c.restore();
      }
      bits = bits.filter(b => (b.life -= dt) > 0); for (const b of bits) { b.dy += 120 * dt; b.x += b.dx * dt; b.y += b.dy * dt; c.globalAlpha = clamp(b.life * 3, 0, 1); c.fillStyle = "#CFEBFF"; c.beginPath(); c.arc(b.x, b.y, b.s / 2, 0, TAU); c.fill(); } c.globalAlpha = 1;
      if (first) { first = false; document.body.append(canvas); onstart(); }
      over ? end() : requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

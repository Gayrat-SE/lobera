// The small Lobera at the top of the page. It follows the app: same timer, same meals, same ball game.
const $ = id => document.getElementById(id), all = (q, from = document) => [...from.querySelectorAll(q)];
const notch = $("notch"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMac = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2;
let language = "en", stop = document.querySelector(".hero"), chosen = null, leaving;

/* Words: English is in the page, the others in words.js. */
const marked = all("[data-t]");
words.en = { ...words.en, title: document.title };
for (const e of marked) words.en[e.dataset.t] ??= e.textContent;
const say = (key, n) => (words[language][key] ?? words.en[key]).replace("%@", n);
function speak(l) {
  language = document.documentElement.lang = l;
  document.title = say("title");
  for (const e of marked) e.textContent = say(e.dataset.t);
  for (const b of all("button[lang]")) b.setAttribute("aria-pressed", b.lang === l);
  for (const i of all("[data-shot]")) i.src = `img/${l}-${i.dataset.shot}.avif`;
  if (!matchMedia("(hover: hover)").matches) $("hint").textContent = say("tap");
  // Nobody can install a Mac app on a phone, so there the button sends the page to the Mac instead.
  if (!isMac) for (const a of all("a.get[href$='.dmg']")) a.textContent = say("send");
  drawTimer(); drawPet();
}
for (const a of all("a.get[href$='.dmg']")) if (!isMac) a.onclick = async e => {
  e.preventDefault();
  const url = location.origin + location.pathname;
  try {
    if (navigator.share) return await navigator.share({ title: "Lobera", url });
    await navigator.clipboard.writeText(url);
    a.textContent = say("copied");
  } catch (error) { if (error.name !== "AbortError") location.href = a.href; }
};
for (const b of all("button[lang]")) b.onclick = () => {
  speak(b.lang);
  history.replaceState(null, "", "?lang=" + b.lang + location.hash);
};

/* The notch: what the visitor chose, else what this part of the day shows. */
function draw() {
  const scene = chosen ?? stop.dataset.play ?? null, open = scene !== null;
  notch.classList.toggle("open", open);
  notch.classList.toggle("pic", ["clipboard", "system", "music"].includes(scene));
  document.body.classList.toggle("opened", open);
  $("inside").inert = !open;
  $("head").setAttribute("aria-expanded", open);
  for (const s of all(".scene")) { s.classList.toggle("on", s.dataset.scene === scene); s.inert = s.dataset.scene !== scene; }
  const running = timer.end || timer.done;
  $("head").firstElementChild.src = `img/h-${timer.done ? "06" : timer.end ? "05" : stop.dataset.head}.avif`;
  $("beside").textContent = running ? clock() : stop.dataset.beside ?? "";
}
function choose(scene) {
  if (chosen === "game" && scene !== "game") endGame();
  chosen = scene;
  if (scene === "game") startGame();
  draw();
}
const playing = () => chosen === "game" && game && !game.over;
document.addEventListener("click", e => {
  const b = e.target.closest("[data-to]");
  if (b) choose(b.dataset.to);
});
$("head").onclick = () => choose("pet");
notch.addEventListener("pointerenter", e => { clearTimeout(leaving); if (e.pointerType === "mouse" && !chosen && !stop.dataset.play) leaving = setTimeout(choose, 120, "pet"); });
notch.addEventListener("pointerleave", e => { clearTimeout(leaving); if (e.pointerType === "mouse" && chosen && !playing()) leaving = setTimeout(choose, 500, null); });
document.addEventListener("pointerdown", e => { if (chosen && !notch.contains(e.target) && !e.target.closest("[data-to]")) choose(null); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && chosen) { choose(null); $("head").focus(); } });

const watcher = new IntersectionObserver(seen => {
  for (const s of seen) if (s.isIntersecting && s.target !== stop) {
    stop = s.target;
    document.body.style.setProperty("--sky", stop.dataset.sky);
    document.body.style.setProperty("--ink", stop.dataset.ink);
    if (chosen && !playing()) choose(null); else draw();
  }
}, { rootMargin: "-55% 0px -45%" });
for (const s of all("[data-sky]")) watcher.observe(s);

/* Timer */
const timer = { minutes: 25, left: 1500, end: 0, done: false };
function clock() {
  const s = Math.max(0, Math.ceil(timer.end ? (timer.end - Date.now()) / 1000 : timer.left));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}
function drawTimer() {
  $("clock").textContent = clock();
  $("go").textContent = say(timer.done ? "ok" : timer.end ? "pause" : timer.left < timer.minutes * 60 ? "resume" : "start");
  $("timerwolf").src = `img/b-${timer.done ? "07" : timer.end ? "05" : "00"}.avif`;
  for (const b of all("#lengths button")) { b.setAttribute("aria-pressed", +b.dataset.min === timer.minutes); b.disabled = !!timer.end; }
}
$("lengths").onclick = e => {
  const m = +e.target.dataset.min;
  if (m && !timer.end) { Object.assign(timer, { minutes: m, left: m * 60, done: false }); drawTimer(); draw(); }
};
$("go").onclick = () => {
  if (timer.done) Object.assign(timer, { done: false, left: timer.minutes * 60 });
  else if (timer.end) Object.assign(timer, { left: (timer.end - Date.now()) / 1000, end: 0 });
  else timer.end = Date.now() + timer.left * 1000;
  drawTimer(); draw();
};
setInterval(() => {
  if (!timer.end) return;
  if (Date.now() >= timer.end) { Object.assign(timer, { end: 0, left: 0, done: true }); drawTimer(); if (!playing()) choose("timer"); return; }
  $("clock").textContent = $("beside").textContent = clock();
}, 250);

/* The wolf */
const pet = { food: .3, joy: .5 };
let petRest;
function drawPet() { $("food").style.setProperty("--v", pet.food); $("joy").style.setProperty("--v", pet.joy); }
$("feed").onclick = () => {
  const full = pet.food > .9;
  if (!full) { pet.food = Math.min(1, pet.food + .4); pet.joy = Math.min(1, pet.joy + .05); }
  $("petwolf").src = `img/b-${full ? "01" : "15"}.avif`;
  $("says").textContent = say(full ? "full" : "thanks");
  drawPet();
  clearTimeout(petRest);
  petRest = setTimeout(() => { $("petwolf").src = "img/b-01.avif"; $("says").textContent = ""; }, 3000);
};
let bubbleRest, phrase = -1;
$("wolf").onclick = () => {
  const phrases = words[language].phrases;
  phrase = (phrase + 1) % phrases.length;
  $("bubble").textContent = phrases[phrase];
  $("bubble").hidden = false;
  $("wolf").classList.remove("hop"); void $("wolf").offsetWidth; $("wolf").classList.add("hop");
  clearTimeout(bubbleRest);
  bubbleRest = setTimeout(() => { $("bubble").hidden = true; $("wolf").classList.remove("hop"); }, 2400);
};

/* Keep the ball in the air: the numbers are the app's own. */
const R = 18;
let game = null, frame = 0, best = 0;
try { best = +localStorage.getItem("best") || 0; } catch {}
function startGame() {
  const f = $("field");
  cancelAnimationFrame(frame);
  game = { w: f.clientWidth, h: f.clientHeight, x: f.clientWidth / 2, y: 64, dx: 0, dy: 0, wolf: f.clientWidth / 2, right: true, score: 0, over: false, last: 0 };
  $("over").hidden = true; $("tip").hidden = false; $("score").textContent = ""; $("runner").src = "img/b-04.avif";
  frame = requestAnimationFrame(play);
}
function endGame() { cancelAnimationFrame(frame); game = null; }
function play(now) {
  const g = game;
  if (!g) return;
  let left = g.score ? Math.min((now - (g.last || now)) / 1000, .1) : 0;
  g.last = now;
  const pace = Math.min(1 + g.score * .035, 2.2);
  for (; left > 0 && !g.over; left -= 1 / 120) {
    const t = Math.min(left, 1 / 120);
    g.dy += 170 * pace * t; g.x += g.dx * pace * t; g.y += g.dy * t;
    if (g.x < R || g.x > g.w - R) { g.x = Math.min(Math.max(g.x, R), g.w - R); g.dx = -g.dx; }
    if (g.y < R) { g.y = R; g.dy = Math.abs(g.dy) * .4; }
    if (g.y >= g.h - R) { g.y = g.h - R; g.over = true; }
    const gap = g.x - g.wolf;
    if (Math.abs(gap) > 12) { g.right = gap > 0; g.wolf += Math.min(Math.abs(gap), 190 * pace * t) * Math.sign(gap); }
  }
  $("ball").style.transform = `translate(${g.x - R}px, ${g.y - R}px) rotate(${g.x * 2.4}deg)`;
  $("runner").style.transform = `translateX(${Math.min(Math.max(g.wolf, 58), g.w - 58) - 58}px) scaleX(${g.right ? 1 : -1})`;
  if (!g.over) return frame = requestAnimationFrame(play);
  const record = g.score > best;
  if (record) { best = g.score; try { localStorage.setItem("best", best); } catch {} }
  pet.joy = Math.min(1, pet.joy + .15 + g.score * .02); drawPet();
  $("runner").src = "img/b-17.avif";
  $("result").textContent = say("score", g.score) + "  ·  " + say("best", best);
  $("over").hidden = false;
}
$("field").addEventListener("pointerdown", e => {
  const g = game;
  if (!g || g.over) return;
  const box = $("field").getBoundingClientRect(), off = e.clientX - box.left - g.x;
  if (Math.hypot(off, e.clientY - box.top - g.y) > 42) return;
  g.score++;
  const pace = Math.min(1 + g.score * .035, 2.2);
  g.dx = Math.min(Math.max(g.dx * .4 - off * 7, -210), 210); g.dy = -185 * Math.sqrt(pace);
  $("score").textContent = g.score; $("tip").hidden = true;
});
$("again").onclick = startGame;

const asked = new URLSearchParams(location.search).get("lang");
speak([asked, ...navigator.languages.map(l => l.slice(0, 2))].find(l => Object.hasOwn(words, l)) || "en");
draw();

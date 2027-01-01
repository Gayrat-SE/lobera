// The small Lobera at the top of the page. It follows the app: same timer, same meals, same ball game.
const $ = id => document.getElementById(id), all = (q, from = document) => [...from.querySelectorAll(q)];
const notch = $("notch"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMac = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2;
let language = "en", stop = document.querySelector(".hero"), chosen = null, leaving, told;

/* Words: English is in the page, the others in words.js. */
// The page about the AI limits is made from the same page, with other parts in it.
const usage = document.documentElement.dataset.page === "usage", marked = all("[data-t]");
if (!usage) words.en.title ??= document.title;
// Every language has its own address, and pictures keep coming from the front page's folder whichever address is shown.
const base = document.querySelector("base"), home = base.href = document.baseURI, tongue = l => l === "en" ? "" : l + "/";
const places = { home: "", usage: "claude-usage-tracker/" }, address = l => home + tongue(l) + places[usage ? "usage" : "home"];
for (const e of marked) words.en[e.dataset.t] ??= e.textContent;
const say = (key, n) => (words[language][key] ?? words.en[key]).replace("%@", n);
function speak(l) {
  language = document.documentElement.lang = l;
  document.title = say(usage ? "titleUsage" : "title");
  for (const a of all("[data-go]")) a.href = home + tongue(l) + places[a.dataset.go];
  for (const e of marked) e.textContent = say(e.dataset.t);
  for (const b of all("a[lang]")) b.setAttribute("aria-current", b.lang === l);
  $("lang").dataset.l = l; $("lang").lastElementChild.textContent = l.toUpperCase();
  $("lang").setAttribute("aria-label", "Language: " + document.querySelector(`a[lang=${l}]`).textContent);
  for (const i of all("[data-shot]")) i.src = `img/${l}-${i.dataset.shot}.avif`;
  if (!matchMedia("(hover: hover)").matches) $("hint").textContent = say("tap");
  // Nobody can install a Mac app on a phone, so there the button sends the page to the Mac instead.
  if (!isMac) for (const a of all("a.get[href$='.dmg']")) a.textContent = say("send");
  drawTimer(); drawPet(); drawBook();
}
for (const a of all("a.get[href$='.dmg']")) if (!isMac) a.onclick = async e => {
  e.preventDefault();
  const url = address(language);
  try {
    if (navigator.share) return await navigator.share({ title: "Lobera", url });
    await navigator.clipboard.writeText(url);
    a.textContent = say("copied");
  } catch (error) { if (error.name !== "AbortError") location.href = a.href; }
};

/* On a Mac the download starts by itself, and he sets off: out of the page and into the notch. Once in, he stays there until the page is left behind. */
const loads = isMac && !calm ? all("a.get[href$='.dmg']") : [];
let leaping = false;
const jumper = () => import("./jump.js");
for (const a of loads) {
  for (const e of ["pointerenter", "focus"]) a.addEventListener(e, () => jumper().then(j => j.ready()).catch(() => {}), { once: true });
  a.addEventListener("click", () => leave(a));
}
async function leave(a) {
  if (leaping) return;
  leaping = true; a.textContent = say("loading");
  const he = $("wolf"), image = he.querySelector("img"), r = image.getBoundingClientRect(), here = !he.classList.contains("gone") && r.bottom > 120 && r.top < innerHeight - 40;
  if (here) { tellHop(say("off")); }
  try {
    const [j] = await Promise.all([jumper().then(async j => (await j.ready(), j)), new Promise(ok => setTimeout(ok, here ? 620 : 0))]);
    choose(null); notch.classList.add("away"); document.body.classList.add("leaving"); const q = image.getBoundingClientRect(); if (here) { he.classList.remove("hop"); he.classList.add("low"); }
    await new Promise(ok => setTimeout(ok, 260));
    await j.jump({
      from: here ? { x: q.left + q.width * .54, y: q.bottom - q.height * .03, tall: q.height * .95, flip: q.left + q.width / 2 > innerWidth / 2 } : null,
      notch: { h: notch.clientHeight }, bump: k => notch.style.transform = k ? `translateX(-50%) scale(${1 + k / 190}, ${1 + Math.max(k, -4) / 50})` : "",
      onstart: () => { if (here) { $("bubble").hidden = true; he.classList.replace("low", "gone"); } },
    });
    setTimeout(() => { choose("way"); clearTimeout(told); told = setTimeout(() => { if (chosen === "way" && !notch.matches(":hover")) choose(null); }, 9000); }, 700);
  } catch (error) { console.warn(error); he.classList.remove("low"); }
  notch.classList.remove("away"); document.body.classList.remove("leaving"); draw();
  setTimeout(() => { a.textContent = say("get"); leaping = false; }, 2500);
}

document.querySelector(".home").onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); };
for (const b of all("a[lang]")) b.onclick = e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); speak(b.lang); tongues(false); $("lang").focus({ preventScroll: true });
  history.replaceState(null, "", address(b.lang));
};

function tongues(open) { $("tongues").hidden = !open; $("lang").setAttribute("aria-expanded", open); }
$("lang").onclick = () => tongues($("tongues").hidden);
document.addEventListener("pointerdown", e => { if (!e.target.closest(".langs")) tongues(false); });

/* The notch: what the visitor chose, else what this part of the day shows. Nothing while he is out. */
const showing = () => notch.classList.contains("away") ? null : chosen ?? stop.dataset.play ?? null;
function draw() {
  const scene = showing(), open = scene !== null;
  notch.classList.toggle("open", open);
  notch.classList.toggle("pic", ["clipboard", "system", "music", "money"].includes(scene));
  document.body.classList.toggle("opened", open);
  $("inside").inert = !open;
  $("head").setAttribute("aria-expanded", open);
  for (const s of all(".scene")) { s.classList.toggle("on", s.dataset.scene === scene); s.inert = s.dataset.scene !== scene; }
  const running = timer.end || timer.done;
  $("head").firstElementChild.src = `img/h-${timer.done ? "06" : timer.end ? "05" : stop.dataset.head}.avif`;
  $("sleeps").hidden = running || stop.dataset.head !== "02";
  if (scene === "pet") setTable($("petbowl"), 620);
  if (scene === "bowls") setBowls();
  run();
  $("beside").textContent = running ? clock() : stop.dataset.beside ?? "";
}
function choose(scene) {
  chosen = scene;
  if (scene === "game") startGame();
  draw();
}
/** The notch stays open while the ball or the spoon is in the hand. */
const holding = () => game?.pull || tables.some(t => t.table.grab);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-to]");
  if (b) choose(b.dataset.to);
});
$("head").onclick = () => choose("pet");
notch.addEventListener("pointerenter", e => { clearTimeout(leaving); if (e.pointerType === "mouse" && !chosen && !stop.dataset.play) leaving = setTimeout(choose, 120, "pet"); });
notch.addEventListener("pointerleave", e => { clearTimeout(leaving); if (e.pointerType === "mouse" && chosen && !holding()) leaving = setTimeout(choose, chosen === "game" ? 1600 : 500, null); });
document.addEventListener("pointerdown", e => { if (chosen && !notch.contains(e.target) && !e.target.closest("[data-to], .langs")) choose(null); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("tongues").hidden) { tongues(false); $("lang").focus(); } else if (e.key === "Escape" && chosen) { choose(null); $("head").focus(); } });

/* The part of the day in the middle of the window, read from where the page stands: a fast jump cannot leave an old one behind. */
const parts = all("[data-sky]");
let looking = false;
function look() {
  looking = false;
  const s = parts.find(s => s.getBoundingClientRect().bottom > innerHeight * .55) ?? parts.at(-1);
  if (s === stop) return;
  stop = s;
  if (!notch.classList.contains("away")) $("wolf").classList.remove("gone");
  document.body.style.setProperty("--sky", stop.dataset.sky);
  document.body.style.setProperty("--ink", stop.dataset.ink);
  if (chosen && !holding()) choose(null); else draw();
}
const lookSoon = () => { if (!looking) { looking = true; setTimeout(look, 40); } };
for (const e of ["scroll", "resize", "load"]) addEventListener(e, lookSoon, { passive: true });

/* A wheel stops anywhere, and then the open notch would cover the wolf. So the page goes on, the way it was going, to where a part begins. */
let settled = scrollY, resting;
function settle() {
  const y = scrollY, down = y > settled, n = parts.findLastIndex(s => s.offsetTop <= y + 1), here = parts[n], next = parts[n + 1];
  settled = y;
  if (!next || Math.abs(y - here.offsetTop) < 2) return;
  const from = here.offsetTop + Math.max(0, here.offsetHeight - innerHeight), to = next.offsetTop; // A part taller than the window is read freely.
  if (y <= from + 1) return;
  const gone = (y - from) / (to - from);
  settled = gone > (down ? .08 : .92) ? to : from;
  scrollTo({ top: settled, behavior: calm ? "auto" : "smooth" });
}
if (matchMedia("(hover: hover)").matches) addEventListener("scroll", () => { clearTimeout(resting); if (innerHeight >= 560) resting = setTimeout(settle, 140); }, { passive: true });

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
  if (Date.now() >= timer.end) { Object.assign(timer, { end: 0, left: 0, done: true }); drawTimer(); if (chosen !== "game") choose("timer"); return; }
  $("clock").textContent = $("beside").textContent = clock();
}, 250);

/* The wolf: food, fun, and a real spoon. The pictures stay where WebGL is missing. */
const pet = { food: .3, joy: .5 }, tables = [];
let petRest;
function drawPet() { $("food").style.setProperty("--v", pet.food); $("joy").style.setProperty("--v", pet.joy); }
function tell(key) { $("says").textContent = say(key); clearTimeout(petRest); petRest = setTimeout(() => $("says").textContent = "", 2600); }
function ate() { pet.food = Math.min(1, pet.food + .15); pet.joy = Math.min(1, pet.joy + .02); tell(pet.food > .95 ? "full" : "thanks"); drawPet(); }
async function setTable(box, width) {
  if (box.dataset.ready) return;
  box.dataset.ready = 1;
  try {
    const { makeEater, Table } = await import("./osh.js"), table = new Table(await makeEater(width));
    table.onbite = ate; table.play("c"); box.replaceChildren(table.eater.canvas); box.classList.add(box.id === "feast" ? "feast" : "set"); tables.push({ box, table }); run();
  } catch (error) { console.warn(error); }
}
$("feed").onclick = () => { const t = tables.find(t => t.box.id === "petbowl"); if (t) t.table.feed(); else ate(); };
let bubbleRest, phrase = -1;
$("wolf").onclick = () => {
  const phrases = words[language].phrases;
  phrase = (phrase + 1) % phrases.length;
  tellHop(phrases[phrase]);
};
function tellHop(text) {
  $("bubble").textContent = text;
  $("bubble").hidden = false;
  $("wolf").classList.remove("hop"); void $("wolf").offsetWidth; $("wolf").classList.add("hop");
  clearTimeout(bubbleRest);
  bubbleRest = setTimeout(() => { $("bubble").hidden = true; $("wolf").classList.remove("hop"); }, 2400);
}

/* Three ball games, drawn by top.js on the app's own field. */
let games = null, game = null, kind = 0, best = [0, 0, 0];
try { best = JSON.parse(localStorage.getItem("records")) ?? best; } catch {}
async function startGame(which = kind) {
  kind = which;
  for (const b of all("#games [data-game]")) b.setAttribute("aria-pressed", +b.dataset.game === kind);
  $("tip").textContent = say(["tipPenalty", "tipHeads", "tipFetch"][kind]); $("tip").hidden = false;
  try { games ??= await import("./top.js").then(async top => ({ ...top, wolf: await top.makeWolf(512) })); } catch (error) { console.warn(error); return; }
  const canvas = $("field"), context = canvas.getContext("2d"); context.setTransform(2, 0, 0, 2, 0, 0);
  game = new [games.Keeper, games.Heads, games.Fetch][kind](games.wolf, context, say, best[kind]);
  const mine = kind;
  game.onend = score => { best[mine] = Math.max(best[mine], score); pet.joy = Math.min(1, pet.joy + .15 + score * .02); drawPet(); try { localStorage.setItem("records", JSON.stringify(best)); } catch {} };
  games.connect(canvas, game); run();
}
$("games").addEventListener("click", e => { if (e.target.dataset.game) startGame(+e.target.dataset.game); });
$("field").addEventListener("pointerdown", () => $("tip").hidden = true);

/* His accounts. Each job eats from Claude's bowl, and the whole page feels it. */
const days = [{ left: .62, says: "plenty", sky: "#1B3F93", ink: "#fff" }, { left: .3, says: "some", sky: "#1B3F93", ink: "#fff" }, { left: .09, says: "low", sky: "#F0643A", ink: "#1D0700", wolf: 14 }, { left: 0, says: "gone", sky: "#0B2145", ink: "#EAF1F7", wolf: 17 }, { left: 1, says: "plenty", sky: "#1B3F93", ink: "#fff" }];
const book = { at: 0, left: .62, bill: 12.4, moving: 0, paint: null };
function drawBook() {
  const now = days[book.at], text = Math.round(book.left * 100) + "%", c = all(".bowls canvas");
  $("left").textContent = $("claude").querySelector("i").textContent = text;
  $("claude").classList.toggle("low", book.left <= .15);
  $("line").textContent = say(now.says); $("work").textContent = say(now.left ? "work" : "refill");
  $("bill").textContent = say("bill", "$" + book.bill.toFixed(2));
  $("until").textContent = say(now.left === 1 ? "whole" : "until");
  $("clerk").src = `img/b-${now.wolf ?? 15}.avif`;
  book.paint?.(c[0], book.left);
}
async function setBowls() {
  if (book.paint) return;
  try { book.paint = await (await import("./bowls.js")).bowl("img/bowl.avif"); } catch (error) { return console.warn(error); }
  all(".bowls canvas").forEach((canvas, i) => book.paint(canvas, [book.left, .81, .74][i]));
}
$("work").onclick = () => {
  const from = book.left, bill = book.bill, start = performance.now(), me = ++book.moving;
  book.at = book.at === days.length - 1 ? 0 : book.at + 1;
  const now = days[book.at], more = now.left < from ? (from - now.left) * 31 : 0, part = $("accounts");
  Object.assign(part.dataset, { sky: now.sky, ink: now.ink });
  if (stop === part) { document.body.style.setProperty("--sky", now.sky); document.body.style.setProperty("--ink", now.ink); }
  const step = ms => {
    if (me !== book.moving) return;
    const t = calm ? 1 : Math.min(1, (ms - start) / 800), e = 1 - (1 - t) ** 3;
    book.left = from + (now.left - from) * e; book.bill = bill + more * e; drawBook();
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

/* One clock for everything that moves, and it stops when nothing of it can be seen. */
let ticking = false, before = 0;
const inView = box => { const r = box.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const awake = () => tables.filter(t => t.box.id === "petbowl" ? showing() === "pet" : inView(t.box));
function tick(ms) {
  const eating = awake(), playing = game && showing() === "game", dt = Math.min(Math.max((ms - before) / 1000, 0), .05);
  before = ms;
  for (const t of eating) t.table.frame(ms);
  if (playing) { game.frame(dt); if (game.score) $("tip").hidden = true; }
  ticking = (eating.length || playing) && !document.hidden;
  if (ticking) requestAnimationFrame(tick);
}
function run() { if (!ticking) { ticking = true; before = performance.now(); requestAnimationFrame(tick); } }
addEventListener("scroll", run, { passive: true }); document.addEventListener("visibilitychange", run);
if (!calm && $("feast")) new IntersectionObserver((l, o) => { if (l.some(e => e.isIntersecting)) { o.disconnect(); setTable($("feast"), Math.min(1280, Math.round(innerWidth * Math.min(devicePixelRatio, 2) * .6))); } }, { rootMargin: "70% 0px" }).observe($("feast"));

const asked = new URLSearchParams(location.search).get("lang");
speak([asked, document.documentElement.dataset.lang, ...navigator.languages.map(l => l.slice(0, 2))].find(l => Object.hasOwn(words, l)) || "en");
draw();

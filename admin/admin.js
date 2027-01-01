// The owner's page: what count.js and the app have added up, and the downloads GitHub counts.
const at = "https://firestore.googleapis.com/v1/projects/lobera-stats-37a2/databases/(default)/documents", key = "AIzaSyDKFamO6I32VAYfrDVGL9myOEnLWQ0pclY", project = at.match(/projects\/([^/]+)/)?.[1];
const $ = id => document.getElementById(id), demo = new URLSearchParams(location.search).has("demo"), local = /^http:\/\/127\.0\.0\.1/.test(at);
const today = () => Math.floor((Date.now() + 18e6) / 864e5), monthOf = n => new Date(n * 864e5).toISOString().slice(0, 7);
const months = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const dayName = n => { const d = new Date(n * 864e5); return `${d.getUTCDate()}-${months[d.getUTCMonth()]}`; };
const number = n => n.toLocaleString("fr-FR"); // 12 345
const el = (tag, text, ...inside) => { const e = document.createElement(tag); if (text != null) e.textContent = text; e.append(...inside); return e; };

let days = new Map(), releases = null, span = 30, kind = "people", token = null;
const kinds = { people: ["Saytga kirganlar", "Kishi"], clicks: ["Yuklab olishni bosganlar", "Bosish"], app: ["Ilovani ishlatganlar", "Mac"] };
const places = { direct: "To‘g‘ridan-to‘g‘ri", telegram: "Telegram", instagram: "Instagram", youtube: "YouTube", facebook: "Facebook", tiktok: "TikTok", github: "GitHub", google: "Google", yandex: "Yandex", x: "X", other: "Boshqa saytlar" };
const tongues = { uz: "O‘zbekcha", ru: "Ruscha", en: "Inglizcha", es: "Ispancha", it: "Italyancha" };
const on = (n, k) => days.get(n)?.[k] ?? 0;
const range = () => Array.from({ length: span }, (_, i) => today() - span + 1 + i);
const sum = (k, list = range()) => list.reduce((t, n) => t + on(n, k), 0);

async function read() {
  const found = new Map(); let page = "";
  do {
    const r = await fetch(`${at}/days?pageSize=300${page && "&pageToken=" + encodeURIComponent(page)}`, { headers: token ? { Authorization: "Bearer " + await token() } : {} });
    if (r.status === 401 || r.status === 403) throw Object.assign(new Error("closed"), { closed: true });
    if (!r.ok) throw new Error("status " + r.status);
    const answer = await r.json();
    for (const d of answer.documents ?? []) found.set(+d.name.split("/").pop(), Object.fromEntries(Object.entries(d.fields ?? {}).map(([k, v]) => [k, +v.integerValue || 0])));
    page = answer.nextPageToken ?? "";
  } while (page);
  days = found;
}
async function readReleases() {
  const r = await fetch("https://api.github.com/repos/Gayrat-SE/lobera/releases?per_page=100");
  if (r.ok) releases = (await r.json()).map(v => ({ name: v.tag_name.replace(/^v/, ""), n: v.assets.reduce((t, a) => t + a.download_count, 0) }));
}

function chips(box, options, chosen, choose) {
  box.replaceChildren(...options.map(([value, text]) => { const b = el("button", text); b.setAttribute("aria-pressed", value === chosen); b.onclick = () => { choose(value); draw(); }; return b; }));
}
function list(title, rows, note) {
  const box = el("section", null, el("h2", title)), all = rows.filter(r => r[1] > 0), most = Math.max(...all.map(r => r[1]), 1); box.className = "card";
  for (const [name, n] of all) { const i = el("i"), line = el("div", null, el("span", name), el("b", number(n)), i); i.style.setProperty("--v", n / most); line.className = "line"; box.append(line); }
  if (!all.length) { const p = el("p", "Hali hech narsa yo‘q"); p.className = "none"; box.append(p); }
  if (note) { const p = el("p", note); p.className = "note"; box.append(p); }
  return box;
}
function plot(list) {
  const values = list.map(n => on(n, kind)), most = Math.max(...values, 4), step = [1, 2, 5].flatMap(a => [1, 10, 100, 1e3, 1e4, 1e5].map(b => a * b)).sort((a, b) => a - b).find(s => s * 4 >= most), roof = Math.ceil(most / step) * step;
  const lines = Array.from({ length: roof / step + 1 }, (_, i) => { const g = el("div", null, el("i", number(i * step))); g.className = "grid"; g.style.bottom = i * step / roof * 100 + "%"; return g; });
  const tip = el("div"); tip.className = "tip"; tip.hidden = true;
  const cols = el("div", null, ...list.map((n, i) => {
    const bar = el("i"), b = el("button", null, bar); bar.style.height = values[i] / roof * 100 + "%"; b.setAttribute("aria-label", `${dayName(n)}: ${values[i]}`);
    b.onpointerenter = b.onfocus = () => { tip.replaceChildren(el("b", number(values[i])), dayName(n)); tip.hidden = false; tip.style.left = Math.min(Math.max((i + .5) / list.length * 100, 9), 91) + "%"; };
    b.onpointerleave = b.onblur = () => tip.hidden = true;
    return b;
  }));
  cols.className = "cols"; $("plot").replaceChildren(...lines, cols, tip);
  $("days").replaceChildren(...[0, Math.floor(list.length / 2), list.length - 1].map(i => el("span", i === list.length - 1 ? "bugun" : dayName(list[i]))));
  $("table").replaceChildren(el("tr", null, ...["Kun", "Kishi", "Tashrif", "Yuklash bosildi", "Ilova", "Yangi ilova"].map(t => el("th", t))),
    ...[...list].reverse().map(n => el("tr", null, el("td", dayName(n)), ...["people", "visits", "clicks", "app", "appFresh"].map(k => el("td", number(on(n, k)))))));
}
function draw() {
  const now = today(), here = on(now, "people"), took = on(now, "clicks"), thisMonth = [...days.keys()].filter(n => monthOf(n) === monthOf(now)), total = releases?.reduce((t, r) => t + r.n, 0);
  $("title").textContent = here ? `Bugun ${number(here)} kishi keldi` : "Bugun hali hech kim kelmadi";
  $("says").textContent = demo ? "Bu namuna raqamlar. Haqiqiysi sanoq yoqilgandan keyin chiqadi." : took ? `${number(took)} marta meni olib ketishdi.` : here ? "Meni hali hech kim olib ketmadi." : "Kutib o‘tiribman.";
  $("live").textContent = here ? number(here) + " kishi" : "";
  const tile = (name, n, small) => { const c = el("div", null, el("span", name), el("b", n == null ? "…" : number(n)), el("small", small)); c.className = "card"; return c; };
  $("now").replaceChildren(
    tile("Saytda bugun", here, `shu oyda ${number(sum("month", thisMonth))} kishi`),
    tile("Yuklash bosildi, bugun", took, `shu oyda ${number(sum("clicks", thisMonth))} marta`),
    tile("Ilova bugun ishladi", on(now, "app"), `shu oyda ${number(sum("appMonth", thisMonth))} ta Mac’da`),
    tile("Jami yuklab olingan", total, "GitHub hisobi, hamma versiya"));
  chips($("span"), [[7, "7 kun"], [30, "30 kun"], [90, "90 kun"]], span, v => span = v);
  chips($("kind"), [["people", "Sayt"], ["clicks", "Yuklash"], ["app", "Ilova"]], kind, v => kind = v);
  $("what").textContent = kinds[kind][0] + ", kunma-kun";
  const list_ = range(); plot(list_);
  const sorted = (names, prefix) => Object.entries(names).map(([k, name]) => [name, sum(prefix + k)]).sort((a, b) => b[1] - a[1]);
  $("lists").replaceChildren(
    list("Saytdan ilovagacha", [["Saytga birinchi marta keldi", sum("fresh")], ["Yuklab olishni bosdi", sum("clicks")], ["Ilovani birinchi marta ochdi", sum("appFresh")]], "Ilova 1.5.2 versiyadan boshlab sanaladi."),
    list("Qayerdan keldi", sorted(places, "from_")),
    list("Qaysi tilda", sorted(tongues, "l_")),
    list("Qurilma", [["Mac", sum("mac")], ["Telefon va boshqalar", sum("phone")]]),
    list("Oxirgi versiyalar yuklab olingani", (releases ?? []).slice(0, 5).map(r => [r.name, r.n]), "GitHub hisobi, hamma vaqt uchun."));
  $("board").hidden = false;
}
async function show() {
  $("door").hidden = true; $("board").classList.add("wait");
  try {
    await Promise.all([demo ? pretend() : read(), readReleases().catch(() => {})]);
    try { if (!demo) localStorage.setItem("mine", ""); } catch {} // The owner's own visits are not counted.
    $("wolf").src = "../img/b-08.avif"; draw();
  } catch (error) {
    console.warn(error); $("board").hidden = true;
    $("title").textContent = error.closed ? "Sizni tanimadim" : "Raqamlarni ololmadim"; $("wolf").src = "../img/b-10.avif";
    $("says").textContent = error.closed ? "Bu sahifa faqat egamning Google hisobi bilan ochiladi." : "Internetni tekshirib, sahifani yangilang.";
  }
  $("board").classList.remove("wait");
}
function pretend() {
  for (let i = 0; i < 90; i++) {
    const n = today() - i, first = dayName(n).startsWith("1-") ? 1 : .4, a = Math.round((90 - i) * .7 + 14 * Math.abs(Math.sin(i * 1.7)) + 4), c = Math.round(a * .28);
    days.set(n, { people: a, visits: Math.round(a * 1.3), month: Math.round(a * first), fresh: Math.round(a * .6), clicks: c, mac: Math.round(a * .8), phone: Math.round(a * .5), app: Math.round((90 - i) * .5), appMonth: Math.round((90 - i) * .5 * first), appFresh: Math.round(c * .55),
      l_uz: Math.round(a * .6), l_en: Math.round(a * .3), l_ru: Math.round(a * .25), l_es: Math.round(a * .1), l_it: Math.round(a * .05), from_telegram: Math.round(a * .6), from_direct: Math.round(a * .3), from_google: Math.round(a * .2), from_github: Math.round(a * .1), from_instagram: Math.round(a * .1) });
  }
}

if (demo || local) show();
else {
  const sdk = "https://www.gstatic.com/firebasejs/12.9.0/", [{ initializeApp }, { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged }] = await Promise.all([import(sdk + "firebase-app.js"), import(sdk + "firebase-auth.js")]);
  const auth = getAuth(initializeApp({ apiKey: key, projectId: project, authDomain: project + ".firebaseapp.com" }));
  $("enter").onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(error => { if (!/popup-closed|cancelled/.test(error.code)) $("says").textContent = "Kirib bo‘lmadi: " + error.code; });
  $("out").onclick = () => signOut(auth).then(() => location.reload());
  onAuthStateChanged(auth, user => { $("out").hidden = !user; if (user) { token = () => user.getIdToken(); show(); } else $("door").hidden = false; });
}
// A page left open follows the day.
setInterval(() => { if (!document.hidden && !$("board").hidden) show(); }, 5 * 60e3);

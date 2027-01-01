// Counts visits and downloads: one number goes up by one. Who came is neither asked nor sent.
// This browser remembers only the day it was last here, to tell a new person from the same one.
const at = "https://firestore.googleapis.com/v1/projects/lobera-stats-37a2/databases/(default)/documents", today = Math.floor((Date.now() + 18e6) / 864e5), month = new Date(Date.now() + 18e6).toISOString().slice(0, 7); // Days of Tashkent.
const isMac = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2;
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } } };
const quiet = navigator.webdriver || keep.get("mine") !== null; // Robots, and the browser the numbers are read in.

function add(...fields) {
  if (quiet) return;
  const name = at.slice(at.indexOf("projects/")) + "/days/" + today;
  fetch(at + ":commit", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ writes: [{ transform: { document: name, fieldTransforms: fields.map(fieldPath => ({ fieldPath, increment: { integerValue: "1" } })) } }] }) }).catch(() => {});
}

const places = ["telegram", "instagram", "youtube", "facebook", "tiktok", "github", "google", "yandex", "x"];
function from() {
  const q = new URLSearchParams(location.search), told = (q.get("from") ?? q.get("utm_source") ?? "").toLowerCase();
  let host = ""; try { host = new URL(document.referrer).hostname; } catch {}
  if (!told && (!host || host === location.hostname)) return "direct";
  const parts = told ? [told] : host === "t.co" ? ["x"] : host === "t.me" ? ["telegram"] : host === "youtu.be" ? ["youtube"] : host.split(".");
  return places.find(p => parts.includes(p)) ?? "other";
}

let fresh = true;
try { fresh = !sessionStorage.getItem("here"); sessionStorage.setItem("here", 1); } catch {}
if (fresh) {
  const language = document.documentElement.lang, seen = keep.get("seen")?.split(" "), fields = ["visits", "from_" + from(), "l_" + language, isMac ? "mac" : "phone"];
  if (keep.set("seen", today + " " + month)) {
    if (!seen) fields.push("fresh");
    if (seen?.[0] !== String(today)) fields.push("people");
    if (seen?.[1] !== month) fields.push("month");
  }
  add(...fields);
}
if (isMac) for (const a of document.querySelectorAll("a.get[href$='.dmg']")) a.addEventListener("click", () => add("clicks"));

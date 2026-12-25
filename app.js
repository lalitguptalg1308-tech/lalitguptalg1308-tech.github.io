{
const S = window.SITE, $ = q => document.querySelector(q);
const AR = { wide: 16 / 9, tall: 9 / 16, square: 1 };
const list = S.rows.flat();
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const net = navigator.connection || {};
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Text and contact ---------- */
// The name: each letter is its own piece so it can react to the pointer.
$("#name").setAttribute("aria-label", S.name);
$("#name").replaceChildren(...S.name.split(" ").map(w => el("span", { className: "word", ariaHidden: "true" }, ...[...w].map(c => el("i", { textContent: c })))));
$("#name").querySelectorAll("i").forEach((c, i) => c.style.setProperty("--i", i));
$("#foot").textContent = "© " + new Date().getFullYear() + " " + S.name;
document.title = S.name + ", " + S.role;
$("#sample").hidden = !(S.email === "you@example.com" || S.whatsapp === "910000000000" || S.instagram === "yourhandle");
function contacts() {
  const box = el("div", { className: "links" });
  const add = (label, value, href) => {
    const a = el("a", { href }, el("small", { textContent: label }), el("strong", { textContent: value }));
    if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    box.append(a);
  };
  if (S.whatsapp) add("WhatsApp", "+" + S.whatsapp, "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Hi " + S.name.split(" ")[0] + ", I saw your portfolio and have a project for you."));
  if (S.email) add("Email", S.email, "mailto:" + S.email + "?subject=" + encodeURIComponent("Video editing project"));
  if (S.instagram) add("Instagram", "@" + S.instagram, "https://instagram.com/" + S.instagram);
  if (S.linkedin) add("LinkedIn", S.name, "https://www.linkedin.com/in/" + S.linkedin);
  return box;
}
$("#contact .links").replaceWith(contacts());
$(".tools").append(...S.tools.map(([k, t]) => el("li", { className: k.toLowerCase() }, el("i", { textContent: k, ariaHidden: "true" }), el("span", { textContent: t }))));

/* ---------- Gallery with silent previews ---------- */
let open = false;
const visible = new Set();
const tryPreview = v => {
  if (open) return;
  if (!v.src) v.src = v.dataset.src;
  v.play().catch(() => {});
};
const cardWatch = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { visible.add(v); tryPreview(v); } else { visible.delete(v); if (v.isHero) release(v); else v.pause(); }
}), { threshold: .5 });

// Stop a background loop, and stop downloading it unless it is already complete,
// so the video someone picks gets the whole connection.
function release(v) {
  v.pause();
  const b = v.buffered;
  if (!v.src || (b.length && b.end(b.length - 1) >= v.duration - .3)) return;
  v.classList.remove("on"); v.removeAttribute("src"); v.load();
}

function loopVideo(src) {
  const v = el("video", { className: "loop", muted: true, loop: true, playsInline: true, preload: "none", tabIndex: -1 });
  v.setAttribute("muted", ""); v.dataset.src = src;
  v.addEventListener("playing", () => v.classList.add("on"));
  return v;
}

const loops = !calm && !net.saveData;

/* ---------- Monitor and dial ---------- */
let heroSpeed = 0;   // Mbit/s seen while the highlights loop downloads
{
  const screen = $("#screen"), still = $("#still"), dial = $("#dial"), last = list.length, step = 300 / last;
  const chan = loopVideo("");
  chan.hidden = true;
  let hero = null, pos = 0, timer;
  if (loops && !/2g|3g/.test(net.effectiveType || "")) {
    hero = loopVideo("media/hero-reel.mp4"); hero.isHero = true;
    let t0 = 0;
    hero.addEventListener("loadstart", () => t0 = performance.now());
    hero.addEventListener("progress", () => {
      const s = (performance.now() - t0) / 1000;
      if (t0 && s > .8 && hero.buffered.length) heroSpeed = Math.max(heroSpeed, hero.buffered.end(hero.buffered.length - 1) * 1.8 / s);   // the file is 1.8 Mbit/s
    });
    still.after(hero); cardWatch.observe(hero);
  }
  still.after(chan); if (loops) cardWatch.observe(chan);

  const NS = "http://www.w3.org/2000/svg", ticks = [];
  for (let i = 0; i <= last; i++) {
    const t = document.createElementNS(NS, "line"), a = (i * step - 150) * Math.PI / 180, r = i ? 88 : 84;
    t.setAttribute("x1", 100 + Math.sin(a) * r); t.setAttribute("y1", 100 - Math.cos(a) * r);
    t.setAttribute("x2", 100 + Math.sin(a) * 97); t.setAttribute("y2", 100 - Math.cos(a) * 97);
    t.style.setProperty("--i", i); $("#ticks").append(t); ticks.push(t);
  }
  dial.setAttribute("aria-valuemax", last);

  function turn(p) {
    p = (p + last + 1) % (last + 1);
    if (p === pos && ticks[p].classList.contains("on")) return;
    pos = p;
    const it = list[p - 1];
    dial.style.setProperty("--a", p * step - 150 + "deg");
    ticks.forEach((t, i) => { t.classList.toggle("on", i === p); t.classList.toggle("lit", i < p); });
    dial.setAttribute("aria-valuenow", p); dial.setAttribute("aria-valuetext", it ? it.title : "Highlights");
    $("#ch-title").textContent = it ? it.title : "Highlights";
    $("#ch-kind").textContent = it ? it.kind : "Turn the dial to browse";
    $("#ch-play").textContent = it ? "Play" : "Play all";
    $("#osd").textContent = it && it.shape !== "wide" ? it.title : "";
    screen.className = it ? it.shape : ""; screen.setAttribute("aria-label", it ? "Play " + it.title : "Play all videos");
    still.src = it ? `media/${it.id}.webp` : "media/hero-wide.webp";
    if (hero) hero.hidden = !!it;
    clearTimeout(timer);
    chan.pause(); chan.classList.remove("on"); chan.hidden = !it;
    if (chan.getAttribute("src")) { chan.removeAttribute("src"); chan.load(); }
    chan.dataset.src = it ? `media/${it.id}-preview.mp4` : "";
    if (it && loops) timer = setTimeout(() => { if (visible.has(chan)) tryPreview(chan); }, 160);   // let a fast spin settle first
  }
  turn(0);

  $("#ch-prev").onclick = () => turn(pos - 1); $("#ch-next").onclick = () => turn(pos + 1);
  screen.onclick = $("#ch-play").onclick = () => show(Math.max(0, pos - 1), true);
  dial.addEventListener("keydown", e => {
    const k = { ArrowRight: pos + 1, ArrowUp: pos + 1, ArrowLeft: pos - 1, ArrowDown: pos - 1, Home: 0, End: last }[e.key];
    if (k !== undefined) { e.preventDefault(); turn(k); }
    else if (e.key === "Enter") screen.click();
  });
  // Drag around the knob; it stops at both ends like a real one.
  let from, sum, base;
  const angle = e => { const r = dial.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  dial.addEventListener("pointerdown", e => { dial.setPointerCapture(e.pointerId); from = angle(e); sum = 0; base = pos; });
  dial.addEventListener("pointermove", e => {
    if (from === undefined) return;
    const a = angle(e); let d = a - from; if (d > 180) d -= 360; if (d < -180) d += 360;
    from = a; sum += d;
    turn(Math.max(0, Math.min(last, base + Math.round(sum / step))));
  });
  for (const n of ["pointerup", "pointercancel"]) dial.addEventListener(n, () => from = undefined);
}

/* ---------- Video panels ---------- */
let n = 0;
for (const r of S.rows) {
  const row = el("div", { className: "row" });
  for (const it of r) {
    const i = n++;
    const pic = el("span", { className: "pic" }, el("img", { loading: "lazy", decoding: "async", alt: "", src: `media/${it.id}.webp` }));
    if (loops) {
      const v = loopVideo(`media/${it.id}-preview.mp4`);
      pic.append(v); cardWatch.observe(v);
    }
    const b = el("button", { className: "panel card " + it.shape, type: "button" }, pic,
      el("span", { className: "txt" }, el("span", {}, el("b", { textContent: it.title }), el("span", { textContent: it.kind })), el("i", { className: "key" })));
    b.querySelector(".key").innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';
    b.setAttribute("aria-label", `Play ${it.title}, ${it.kind}`);
    b.style.setProperty("--ar", AR[it.shape]);
    b.onclick = () => show(i, true);
    // Start fetching as soon as a client points at or touches a card, before the click lands.
    let warmT;
    b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") warmT = setTimeout(() => warm(i), 80); });
    b.addEventListener("pointerleave", () => clearTimeout(warmT));
    b.addEventListener("pointerdown", () => warm(i));
    if (it.under) {
      row.classList.add("mix");
      row.style.setProperty("--cols", r.map(x => x.under ? "2fr" : "1fr").join(" "));
      row.append(el("div", { className: "col" }, b, $("#t-" + it.under).content.cloneNode(true)));
    } else row.append(b);
  }
  $("#work").append(row);
}

/* ---------- Motion ---------- */
{
  // India time, for clients in other countries
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true });
  const tickTock = () => { $("#clock").textContent = f.format(new Date()) + " in India"; setTimeout(tickTock, 60050 - Date.now() % 60000); };
  tickTock();

  $("#t-about") && document.querySelectorAll(".about p").forEach(p => p.replaceChildren(...p.textContent.split(" ").flatMap((w, i) => {
    const s = el("span", { textContent: w }); s.style.setProperty("--i", i); return [s, " "];
  })));

  if (!calm) {
    // Panels below the first screen rise into place as they arrive
    const seen = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
    }), { rootMargin: "0px 0px -7% 0px" });
    document.querySelectorAll(".row").forEach(r => r.querySelectorAll(".panel").forEach((p, i) => {
      if (p.getBoundingClientRect().top < innerHeight * .93) return;
      p.classList.add("rise"); p.style.setProperty("--n", i); seen.observe(p);
    }));
  }

  if (!calm && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    /* Pointer: a small ring that opens into a "Play" disc over videos */
    const cur = $("#cur"), label = cur.firstChild;
    const letters = [...document.querySelectorAll("#name i")], plate = $(".name");
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0, last = "", boxes = null;
    const mode = t => {
      if (open || !t || !t.closest) return "";
      if (t.closest("#dial")) return "Turn";
      if (t.closest(".card, #screen")) return "Play";
      return t.closest("a, button") ? "link" : "ring";
    };
    const look = t => {
      const m = mode(t); if (m === last) return;
      last = m; cur.className = !m ? "" : m === "ring" ? "on" : m === "link" ? "on link" : "on disc" + (m === "Turn" ? " turn" : "");
      if (m === "Play" || m === "Turn") label.textContent = m;
    };
    const step = () => {
      cx += (x - cx) * .28; cy += (y - cy) * .28;
      const still = Math.abs(x - cx) + Math.abs(y - cy) < .2;
      cur.style.transform = `translate(${cx}px,${cy}px)`;
      raf = still ? 0 : requestAnimationFrame(step);
    };
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!last) { cx = x; cy = y; }
      look(e.target);
      if (!open && !raf) raf = requestAnimationFrame(step);
    }, { passive: true });
    let sT = 0, eT = 0;
    const relook = () => { if (last) look(document.elementFromPoint(x, y)); };
    addEventListener("scroll", () => { boxes = null; if (last && !sT) sT = setTimeout(() => { sT = 0; relook(); }, 90); clearTimeout(eT); eT = setTimeout(relook, 700); }, { passive: true });
    addEventListener("click", () => setTimeout(() => look(document.elementFromPoint(x, y)), 0));
    document.documentElement.addEventListener("pointerleave", () => look(null));

    /* The letters of the name swell towards the pointer */
    addEventListener("resize", () => boxes = null);
    plate.addEventListener("pointermove", e => {
      if (!boxes) boxes = letters.map(l => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.height]; });
      letters.forEach((l, i) => {
        const [a, b, h] = boxes[i], near = Math.max(0, 1 - Math.hypot(e.clientX - a, e.clientY - b) / (h * 1.5));
        l.style.fontWeight = Math.round(500 + near * 300);
      });
    }, { passive: true });
    plate.addEventListener("pointerleave", () => { boxes = null; letters.forEach(l => l.style.fontWeight = ""); });
  }
}

/* ---------- Player ----------
   Three <video> elements are reused: the current video, the next (already
   loading once there is room) and the previous. That keeps memory low and scrolling instant. */
const viewer = $("#viewer"), reel = $("#reel"), seek = $("#seek");
const slides = list.map((it, i) => {
  const s = el("div", { className: "slide" });
  s.onclick = () => toggle();
  return s;
});
const end = el("div", { className: "slide end" }, el("div", {}, el("h2", { textContent: "Let's make something." }), contacts()));
reel.append(...slides, end);

const pool = [0, 1, 2].map(() => {
  const v = el("video", { playsInline: true, preload: "auto" });
  v.setAttribute("playsinline", ""); v.idx = -1; return v;
});
const at = i => pool[i % 3];
let cur = -1, muted = false, wantPlay = false, dragging = false, opener = null, spinT, slowT;
// Phones get 720p (sharp at that size, quick to start); bigger screens get 1080p.
let quality = Math.min(screen.width, screen.height) < 700 || net.saveData || (net.effectiveType && net.effectiveType !== "4g") || (net.downlink && net.downlink < 1) ? 720 : 1080;

// The gallery previews have already shown how fast this connection is (Mbit/s).
function speed() {
  const r = performance.getEntriesByType("resource").filter(e => /(-preview|hero-reel)\.mp4/.test(e.name) && e.transferSize > 20000 && e.responseEnd > e.responseStart)
    .sort((a, b) => a.responseStart - b.responseStart);
  let bytes = 0, busyMs = 0, end = 0;
  for (const e of r) { bytes += e.transferSize; busyMs += Math.max(0, e.responseEnd - Math.max(end, e.responseStart)); end = Math.max(end, e.responseEnd); }
  return bytes > 4e5 && busyMs ? Math.max(heroSpeed, bytes * 8 / busyMs / 1000) : heroSpeed || Infinity;
}
function pick() { const m = speed(); quality = Math.min(quality, m < 1.6 ? 480 : m < 6 ? 720 : 1080); }

const src = i => `media/${list[i].id}-${quality}.mp4`;
// The host takes a second or two to fetch a video nobody has opened in the last ten
// minutes. Asking for its first two bytes as its card comes near gets that wait out of the way.
const woken = {};
function wake(i) {
  if (i < 0 || i >= list.length || net.saveData) return;
  const u = src(i), now = Date.now();
  if (now - (woken[u] || 0) < 48e4) return;
  woken[u] = now;
  fetch(u, { headers: { Range: "bytes=0-1" }, cache: "no-store", priority: "low" })
    .then(r => { if (r.status !== 206 && r.body) r.body.cancel(); }).catch(() => delete woken[u]);
}
{
  const cards = [...document.querySelectorAll(".card")];
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) wake(cards.indexOf(e.target)); }), { rootMargin: "100% 0px" });
  cards.forEach(c => near.observe(c));
}
function load(i) {
  if (i < 0 || i >= list.length) return;
  const v = at(i);
  if (v.idx === i) return;
  v.pause(); v.from = v.stalls = 0; v.idx = i; v.q = quality; v.src = src(i); v.load();
  slides[i].style.backgroundImage = `url(media/${list[i].id}.webp)`;
  slides[i].append(v);
}
const warm = i => { if (!open && !net.saveData) { pick(); load(i); } };
function start(v) {
  wantPlay = true; v.muted = muted;
  const p = v.play();
  if (p) p.catch(e => {
    if (e.name !== "NotAllowedError" || v.idx !== cur) return;
    v.muted = true; $("#sound").hidden = false;   // browser wants a tap before sound
    v.play().catch(() => { wantPlay = false; paint(); });
  });
}
function activate(i) {
  if (i === cur) return;
  cur = i; busy(false);
  pool.forEach(v => { if (v.idx !== i) v.pause(); });
  viewer.classList.toggle("ending", i >= list.length);
  $("#prev").disabled = i <= 0; $("#next").disabled = i >= list.length;
  if (i >= list.length) { wantPlay = false; $("#sound").hidden = true; return; }
  load(i);
  const v = at(i), it = list[i];
  if (v.currentTime) v.currentTime = 0;
  $("#cap b").textContent = it.title; $("#cap span").textContent = it.kind;
  history.replaceState({ v: 1 }, "", "#" + it.id);
  start(v); paint();
  wake(i + 1); wake(i + 2);
  if (v.readyState < 3) { busy(true); quiet(); }
  neighbours();
}
// Seconds of video already downloaded beyond the current moment.
function ahead(v) {
  for (let k = 0; k < v.buffered.length; k++)
    if (v.buffered.start(k) <= v.currentTime + .1 && v.buffered.end(k) > v.currentTime)
      return v.buffered.end(k) >= v.duration - .5 ? Infinity : v.buffered.end(k) - v.currentTime;
  return 0;
}
// The video being watched always comes first: fetch the next one only when this
// one is well ahead, and stop fetching it if this one starts to run low.
function neighbours() {
  if (!open || cur < 0 || cur >= list.length) return;
  const a = ahead(at(cur));
  if (a >= 8) {
    load(cur + 1);
    if (cur + 1 >= list.length || at(cur + 1).readyState === 4) load(cur - 1);
  } else if (a < 2.5) quiet();
}
function unload(v) { v.pause(); v.removeAttribute("src"); v.load(); v.idx = -1; v.remove(); }
function quiet() { pool.forEach(v => { if (v.idx >= 0 && v.idx !== cur && v.networkState === 2) unload(v); }); }

function busy(on) {
  clearTimeout(spinT); clearTimeout(slowT);
  if (!on) { $("#spin").hidden = true; return; }
  spinT = setTimeout(() => $("#spin").hidden = false, 350);
  const v = at(cur), mid = v.currentTime > .3;
  if (mid) v.stalls = (v.stalls || 0) + 1;
  slowT = setTimeout(lighter, !mid ? 2000 : v.stalls > 1 ? 0 : 500);
}
// Too slow: carry on from the same moment in the next lighter version.
function lighter() {
  if (!open || cur < 0 || cur >= list.length) return;
  const v = at(cur); if (v.q === 480) return;
  quality = Math.min(quality, v.q === 1080 ? 720 : 480);
  const t = v.currentTime || v.from || 0; v.from = t; v.q = quality; v.stalls = 0; v.src = src(cur);
  v.addEventListener("loadedmetadata", () => { if (t) v.currentTime = t; v.from = 0; }, { once: true });
  if (wantPlay) start(v);
  busy(true);
}
for (const v of pool) {
  const me = f => () => { if (v.idx === cur && open) f(); };
  v.addEventListener("waiting", me(() => { quiet(); if (v.seeking) spinT = setTimeout(() => $("#spin").hidden = false, 350); else busy(true); }));
  v.addEventListener("playing", me(() => { busy(false); paint(); }));
  v.addEventListener("canplay", me(() => busy(false)));
  v.addEventListener("pause", me(paint)); v.addEventListener("play", me(paint));
  for (const n of ["progress", "timeupdate", "canplaythrough", "suspend"]) v.addEventListener(n, me(() => { tick(); neighbours(); }));
  v.addEventListener("ended", me(() => go(cur + 1)));
  v.addEventListener("error", me(() => { if (v.getAttribute("src") && v.q > 480) lighter(); else busy(false); }));
}
function tick() {
  const v = at(cur), d = v.duration;
  if (!d) return;
  if (!dragging) seek.value = v.currentTime / d * 1000;
  let b = 0; for (let k = 0; k < v.buffered.length; k++) if (v.buffered.start(k) <= v.currentTime + .1) b = v.buffered.end(k);
  seek.style.setProperty("--p", seek.value / 10 + "%"); seek.style.setProperty("--b", b / d * 100 + "%");
}
function paint() {
  const v = cur >= 0 && cur < list.length ? at(cur) : null, on = !!v && !v.paused;
  viewer.classList.toggle("playing", on); viewer.classList.toggle("muted", muted);
  $("#play").setAttribute("aria-label", on ? "Pause" : "Play"); $("#mute").setAttribute("aria-label", muted ? "Unmute" : "Mute");
  if (v) tick();
}
function toggle() {
  if (cur >= list.length) return;
  const v = at(cur);
  if (!$("#sound").hidden) return unmute();
  if (v.paused) start(v); else { wantPlay = false; v.pause(); busy(false); }
}
function unmute() { $("#sound").hidden = true; muted = false; at(cur).muted = false; start(at(cur)); paint(); }
function go(i) {
  if (i < 0 || i > list.length) return;
  reel.scrollTo({ top: i * reel.clientHeight, behavior: calm ? "auto" : "smooth" });
}

function show(i, tapped) {
  opener = document.activeElement; open = true; pick();
  document.querySelectorAll("video.loop").forEach(release);
  viewer.hidden = false; $("#page").inert = true; document.body.classList.add("locked");
  if (tapped) { pool.forEach(v => { if (v.idx < 0) v.load(); }); history.pushState({ v: 1 }, "", "#" + list[i].id); }  // the tap allows sound on all three
  reel.style.scrollBehavior = "auto"; reel.scrollTop = i * reel.clientHeight;
  cur = -1; activate(i); reel.focus({ preventScroll: true });
}
function hide() {
  if (!open) return;
  open = false; wantPlay = false; busy(false); $("#sound").hidden = true;
  if (document.fullscreenElement) document.exitFullscreen();
  pool.forEach(unload);
  viewer.hidden = true; $("#page").inert = false; document.body.classList.remove("locked"); cur = -1;
  if (opener && opener.focus) opener.focus({ preventScroll: true });
  visible.forEach(tryPreview);
}
let pushed = false;
const close = () => { if (pushed) history.back(); else { history.replaceState(null, "", location.pathname + location.search); hide(); } };
const push = history.pushState.bind(history);
history.pushState = (...a) => { pushed = true; push(...a); };
addEventListener("popstate", () => { pushed = false; hide(); });

let st;
reel.addEventListener("scroll", () => {
  if (!open) return;
  const i = Math.round(reel.scrollTop / reel.clientHeight);
  if (Math.abs(reel.scrollTop / reel.clientHeight - i) < .35) activate(i);
}, { passive: true });
addEventListener("resize", () => { if (open && cur >= 0) reel.scrollTop = cur * reel.clientHeight; });

$("#close").onclick = close; $("#prev").onclick = () => go(cur - 1); $("#next").onclick = () => go(cur + 1);
$("#play").onclick = toggle; $("#sound").onclick = unmute;
$("#mute").onclick = () => { if (!$("#sound").hidden) return unmute(); muted = !muted; at(cur).muted = muted; paint(); };
$("#full").onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (viewer.requestFullscreen) viewer.requestFullscreen().catch(() => {});
  else if (at(cur).webkitEnterFullscreen) at(cur).webkitEnterFullscreen();
};
seek.addEventListener("input", () => { dragging = true; const v = at(cur); if (v.duration) v.currentTime = seek.value / 1000 * v.duration; tick(); });
seek.addEventListener("change", () => { dragging = false; });
document.addEventListener("visibilitychange", () => { if (open && document.hidden && cur < list.length) at(cur).pause(); });
addEventListener("keydown", e => {
  if (!open || e.ctrlKey || e.metaKey || e.altKey) return;
  const v = cur < list.length ? at(cur) : null, k = e.key;
  if (k === "Escape") close();
  else if (k === "ArrowDown" || k === "PageDown") go(cur + 1);
  else if (k === "ArrowUp" || k === "PageUp") go(cur - 1);
  else if (v && k === "ArrowRight") v.currentTime = Math.min(v.duration || 0, v.currentTime + 5);
  else if (v && k === "ArrowLeft") v.currentTime = Math.max(0, v.currentTime - 5);
  else if (v && k === " " && e.target.tagName !== "BUTTON") toggle();
  else if (v && k.toLowerCase() === "m") $("#mute").click();
  else if (v && k.toLowerCase() === "f") $("#full").click();
  else return;
  e.preventDefault();
});

// A link such as yoursite.com/#yellow opens that video directly.
const h = list.findIndex(x => x.id === location.hash.slice(1));
if (h >= 0) show(h, false);
}

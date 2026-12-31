const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const view = { page: "home", when: "now", dev: "desktop" };
const MAX = 160; // roughly where Google cuts a description
const TO = "vatsal.savani@newfold.com";

/* ---------- status, always from the Excel sheet ---------- */
const NAMES = { "Done": ["Done", "done"], "On hold": ["Waiting for approval", "hold"], "Not started": ["Needs a decision", "dev"], "Not needed": ["No action needed", "none"], "Waiting on Ruglas": ["Waiting for Ruglas", "dev"] };
const nice = (s) => NAMES[s] || [s, "dev"];
const count = (rows) => rows.reduce((a, r) => a + r.n, 0);
const rowsOf = (id) => ROWS.filter((r) => r.topic === id);
function topicStatus(id) {
  const t = {}; rowsOf(id).forEach((r) => (t[r.status] = (t[r.status] || 0) + r.n));
  return Object.entries(t).sort((a, b) => b[1] - a[1])[0][0];
}
const badge = (s) => `<span class="s ${nice(s)[1]}">${nice(s)[0]}</span>`;
const laneOf = (t) => (topicStatus(t.id) === "Done" ? "done" : t.lane);
const time = (id) => { const m = rowsOf(id).filter((r) => r.status !== "Not needed").reduce((a, r) => a + r.mins, 0); return m >= 90 ? `About ${Math.round(m / 60)} hours` : `About ${m} minutes`; };
const dots = (n) => `<span class="dots" role="img" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="f"' : ""}></i>`).join("")}</span>`;

/* ---------- pictures and examples per topic ---------- */
const chips = `<div class="chips" data-chips></div>`;
const shot = (id) => `<figure class="shot" id="${id}"><img alt=""><span class="box"></span></figure>`;
const fix = (n, title, text) => `<article class="fix" data-fix="${n}"><h4>${title}</h4><p>${text}</p></article>`;
const VISUAL = {
  titles: `${chips}<div class="two"><div><h4>Before</h4><div class="g" id="tOld"></div></div><div><h4>After (live now)</h4><div class="g" id="tNew"></div></div></div><p class="cap">Drawing of a Google result. Google can take days or weeks to show a new title.</p>`,
  desc: `${chips}<h4>Now <span class="len" id="dNowL"></span></h4><div class="g" id="dNow"></div><div class="two"><div><h4>After, column B <span class="len" id="dBL"></span></h4><div class="g" id="dB"></div></div><div><h4>After, column C <span class="len" id="dCL"></span></h4><div class="g" id="dC"></div></div></div><p class="cap">Both After texts are from Ruglas’s sheet. Drawing of a Google result.</p>`,
  h1: `${chips}<div class="tools"><div class="sw" id="hWhen"><button data-v="now">Now</button><button data-v="new">After (preview)</button></div><div class="sw" id="hDev"><button data-v="desktop">Computer</button><button data-v="phone">Phone</button></div></div><p class="hl" id="hText"></p>${shot("hShot")}<p class="cap" id="hLines"></p>`,
  alt: `${chips}${shot("aShot")}<div class="alt" id="aText"></div>`,
  trust: `<figure class="shot"><img src="img/trustpilot.jpg" alt="Homepage reviews section with the Trustpilot link marked"><span class="box" style="left:60.9%;top:32.3%;width:4.5%;height:3.6%"></span></figure><p class="cap">The page looks the same before and after.</p>`,
  layout: fix("fix-security", "Security: the two sides do not line up", "The text on the left starts higher than the list on the right.")
    + fix("fix-sslline", "SSL: the last line under the prices is split in two", "Ruglas’s screenshot shows these two small lines under the price cards.")
    + fix("fix-dev", "Developer Portal: “On the roadmap” looks unfinished", "It is plain grey text, while the rest of the page has purple labels.")
    + fix("fix-api1", "Platform, part 1: a big gap next to the picture", "The text sits far from the picture and lower than its top.")
    + fix("fix-api2", "Platform, part 2: the text sits far below its heading", "The text can move up, next to the code box."),
  ssl: `<div class="two"><div><h4>New page: /ssl</h4><figure class="shot"><img src="img/ssl-desktop-now.jpg" alt="New SSL page"></figure><p class="cap">For resellers: “Become a reseller”</p></div><div><h4>Old page: /ssl-certificates</h4><figure class="shot"><img src="img/ssl-old.jpg" alt="Old SSL page"></figure><p class="cap">For direct buyers: “Buy now”</p></div></div><h4>After, as Ruglas suggests</h4><ol class="flow"><li><b>/ssl</b><span>sends visitors on</span></li><li><b>/ssl-certificates</b><span>shows the new design</span></li><li><b>Old design</b><span>is replaced</span></li></ol>`,
  code: `<figure class="shot"><img src="img/faq.jpg" alt="Questions on the Hosting page"></figure><p class="cap">The questions on the Hosting page. The hidden code already holds the same text.</p><details><summary>Compare the breadcrumb names on all 10 pages</summary><div class="scroll"><table id="crumbs"></table></div></details>`,
  ai: `<div class="two"><div><h4>Domain Reseller: 43%</h4><figure class="shot"><img src="img/ruglas-ai-domain-reseller.jpg" alt="Ruglas's screenshot for Domain Reseller"></figure></div><div><h4>Developer Portal: 34%</h4><figure class="shot"><img src="img/ruglas-ai-developer-portal.jpg" alt="Ruglas's screenshot for Developer Portal"></figure></div></div><p class="cap">Screenshots from Ruglas’s sheet.</p>`,
};

/* ---------- build the page ---------- */
$("#topics").innerHTML = TOPICS.map((t, i) => {
  const st = topicStatus(t.id), n = count(rowsOf(t.id)), pr = [...new Set(rowsOf(t.id).map((r) => r.ruglas))].sort()[0];
  return `<section id="${t.id}">
  <h2>${i + 1}. ${t.nav} ${badge(st)}</h2>
  <p class="what">${t.what}</p>
  <dl class="score">
    <div><dt>Impact</dt><dd>${dots(t.impact)} ${t.impact}/5</dd></div>
    <div><dt>Risk</dt><dd>${t.risk}</dd></div>
    <div><dt>Work time</dt><dd>${st === "Done" ? "Finished" : t.id === "code" ? "5 minutes" : time(t.id)}</dd></div>
    <div><dt>Ruglas’s priority</dt><dd>${({ P1: "P1 (high)", P2: "P2 (medium)", P3: "P3 (low)" })[pr] || pr}</dd></div>
    <div><dt>Changes</dt><dd>${n}</dd></div>
  </dl>
  <h3>Before and after</h3>${VISUAL[t.id]}
  <h3>Impact</h3>
  <div class="imp"><div class="i-good"><h4>What can get better</h4><p>${t.good}</p></div><div class="i-bad"><h4>What to watch out for</h4><p>${t.bad}</p></div><div class="i-leave"><h4>If nothing changes</h4><p>${t.leave}</p></div></div>
  <div class="src"><div class="said"><h3>What Ruglas said</h3>${t.quotes.slice(0, 2).map(quote).join("")}${t.quotes.length > 2 ? `<details><summary>Show the other ${t.quotes.length - 2}</summary>${t.quotes.slice(2).map(quote).join("")}</details>` : ""}</div>
  <div class="ours"><h3>Vatsal’s view</h3><p>${t.view}</p></div></div>
  <h3>Who does what</h3>
  <ul class="who">${t.who.map(([w, a]) => `<li><span class="p p-${w.split(" ")[0].toLowerCase()}">${w}</span>${a}</li>`).join("")}</ul>
  <form class="inp" data-in="${t.id}"><fieldset><legend>Input on ${t.nav.charAt(0).toLowerCase() + t.nav.slice(1)}</legend>
    <div class="opts">${(t.ask || ["Go ahead", "Let’s discuss", "Don’t change"]).map((o) => `<label><input type="radio" name="o-${t.id}" value="${o}"><span>${o}</span></label>`).join("")}</div>
    <label class="fld" for="c-${t.id}">Comment (optional)<textarea id="c-${t.id}" rows="2"></textarea></label></fieldset></form>
</section>`;
}).join("");
function quote([src, q]) { return `<blockquote>${esc(q)}<cite>${src}</cite></blockquote>`; }

$("#nav").innerHTML = `<a class="brand" href="#start">SEO review</a><a href="#start">Overview</a>` + TOPICS.map((t, i) => `<a href="#${t.id}">${i + 1}. ${t.nav}</a>`).join("") + `<a href="#pages">Look up one page</a><a href="#send">Review and send input</a>`;

const order = ["Done", "On hold", "Not started", "Waiting on Ruglas", "Not needed"];
const tot = {}; ROWS.forEach((r) => (tot[r.status] = (tot[r.status] || 0) + r.n));
const keys = Object.keys(tot).sort((a, b) => (order.indexOf(a) + 9) % 9 - (order.indexOf(b) + 9) % 9);
$("#bar").innerHTML = `<div class="bar" aria-hidden="true">${keys.map((k) => `<span class="b-${nice(k)[1]}" style="flex:${tot[k]}">${tot[k] > 2 ? tot[k] : ""}</span>`).join("")}</div><ul class="key">${keys.map((k) => `<li><i class="b-${nice(k)[1]}"></i><b>${tot[k]}</b> ${nice(k)[0].toLowerCase().replace("ruglas", "Ruglas")}</li>`).join("")}</ul><p class="cap">Status from the SEO working sheet, ${UPDATED}.</p>`;

$("#board").innerHTML = LANES.map(([k, name, sub]) => {
  const l = TOPICS.filter((t) => laneOf(t) === k).sort((a, b) => b.impact - a.impact);
  return l.length ? `<div class="lane l-${k}"><h3>${name}</h3><p class="cap">${sub}</p><div class="scroll"><table><tr><th>Topic</th><th>Impact</th><th>Risk</th><th>Who acts next</th></tr>${l.map((t) => `<tr><td><a href="#${t.id}">${t.nav}</a><small>${t.short}</small></td><td>${dots(t.impact)}</td><td>${t.risk}</td><td>${k === "done" ? "Vatsal checks results from 28 Jan 2027" : t.who[0][0]}</td></tr>`).join("")}</table></div></div>` : "";
}).join("");

$("#crumbs").innerHTML = `<tr><th>Page</th><th>Name on the website</th><th>Ruglas’s name</th></tr>` + PAGES.map((p) => `<tr><td>${esc(p.label)}</td><td>${esc(p.crumbNow)}</td><td>${esc(p.crumbRug)}</td></tr>`).join("");

/* ---------- page examples ---------- */
const google = (p, title, desc, mark) => `<small>india.resellerclub.com${p.id === "home" ? "" : " › " + p.id}</small>
  <div class="t">${mark === "t" ? `<mark>${esc(title)}</mark>` : esc(title)}</div>
  <div class="d">${mark === "d" ? `<mark>${esc(desc.slice(0, MAX))}</mark>` + (desc.length > MAX ? `<s>${esc(desc.slice(MAX))}</s>` : "") : esc(desc.length > MAX ? desc.slice(0, MAX - 4) + " ..." : desc)}</div>`;
const place = (el, b) => { el.hidden = !b; if (b) ["left", "top", "width", "height"].forEach((k, i) => (el.style[k] = b[i] + "%")); };
function draw() {
  const p = PAGES.find((x) => x.id === view.page);
  $$("[data-chips] button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === p.id));
  $("#tOld").innerHTML = google(p, p.titleOld, p.descNow, "t"); $("#tNew").innerHTML = google(p, p.titleNew, p.descNow, "t");
  [["#dNow", p.descNow], ["#dB", p.descB], ["#dC", p.descC]].forEach(([id, d]) => { $(id).innerHTML = google(p, p.titleNew, d, "d"); $(id + "L").textContent = `(${d.length} characters${d.length > MAX ? ", Google may cut the crossed-out part" : ""})`; });
  $$("#hWhen button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === view.when));
  $$("#hDev button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === view.dev));
  const h = $("#hShot"), key = view.dev + "-" + view.when, img = h.querySelector("img");
  h.classList.toggle("phone", view.dev === "phone");
  img.src = `img/${p.id}-${key}.jpg`; img.alt = `${p.label} page, ${view.when === "now" ? "heading today" : "preview of the new heading"}`;
  place(h.querySelector(".box"), p.box[key]);
  $("#hText").textContent = view.when === "now" ? p.h1Now : p.h1New;
  const [a, b] = view.dev === "desktop" ? p.lines : p.lines.slice(2);
  $("#hLines").textContent = `${view.when === "now" ? "Live today." : "Preview only, not live."} On a ${view.dev === "desktop" ? "computer" : "phone"}, ${a === b ? `both the current and the new heading take ${a} lines` : `the current heading takes ${a} lines and the new one takes ${b}`}.`;
  const s = $("#aShot"); s.querySelector("img").src = `img/${p.id}-desktop-now.jpg`; s.querySelector("img").alt = `${p.label} page banner`; place(s.querySelector(".box"), p.imgBox);
  $("#aText").innerHTML = p.alt ? `<div><b>Now:</b> ${p.imgBox ? "Empty" : "This page has no banner photo."}</div><div><b>After:</b> “${esc(p.alt)}”</div>` : `<div>Ruglas has no suggestion for this page. It has no banner picture.</div>`;
  $("#pageView").innerHTML = pageTable(p);
}
function pageTable(p) {
  const text = { titles: () => `“${p.titleOld}” changed to “${p.titleNew}”`, desc: () => "New text, two versions", h1: () => `“${p.h1Now}” to “${p.h1New}”`, alt: () => `Add “${p.alt}”`, layout: () => "Even out the spacing or style", trust: () => "Add the “nofollow” setting", ssl: () => "Move the new page to /ssl-certificates", ai: () => "Optional light rewrite" };
  const rows = ROWS.filter((r) => r.page === p.id || (r.n > 1 && p.id !== "ssl"));
  return `<p><a href="${p.url}" target="_blank" rel="noopener">Open the live ${esc(p.label)} page</a></p><div class="scroll"><table class="pv"><tr><th>Topic</th><th>What Ruglas suggested</th><th>Status</th></tr>${TOPICS.flatMap((t) => rows.filter((r) => r.topic === t.id).map((r) => {
    const what = t.id === "code" ? (r.type === "FAQ schema" ? "Replace the FAQ code" : "Replace the breadcrumb code") : text[t.id]();
    return `<tr><td><a href="#${t.id}">${t.nav}</a></td><td>${esc(what)}</td><td>${badge(r.status)}</td></tr>`; })).join("")}</table></div>`;
}
$$("[data-chips]").forEach((c) => {
  c.setAttribute("role", "group"); c.setAttribute("aria-label", "Choose a page");
  c.innerHTML = PAGES.map((p) => `<button data-p="${p.id}">${esc(p.label)}</button>`).join("");
  c.onclick = (e) => { if (e.target.dataset.p) { view.page = e.target.dataset.p; draw(); } };
});
$("#hWhen").onclick = (e) => { if (e.target.dataset.v) { view.when = e.target.dataset.v; draw(); } };
$("#hDev").onclick = (e) => { if (e.target.dataset.v) { view.dev = e.target.dataset.v; draw(); } };
$$("[data-fix]").forEach((a) => {
  const n = a.dataset.fix, sw = document.createElement("div"), f = document.createElement("figure");
  sw.className = "sw"; f.className = "shot"; f.innerHTML = `<img alt="">`;
  sw.innerHTML = `<button data-v="now">Now</button><button data-v="new">After (one possible fix)</button>`;
  const set = (v) => { [...sw.children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v)); f.firstChild.src = `img/${n}-${v}.jpg`; f.firstChild.alt = v === "now" ? "How it looks today" : "Preview of one possible fix"; };
  sw.onclick = (e) => e.target.dataset.v && set(e.target.dataset.v);
  a.append(sw, f); set("now");
});

/* ---------- input: saved in this browser, sent as an email ---------- */
const KEY = "rc-seo-input-v1";
let inp = { t: {}, who: "", general: "" };
try { inp = Object.assign(inp, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const given = () => TOPICS.filter((t) => inp.t[t.id] && (inp.t[t.id].o || (inp.t[t.id].c || "").trim()));
function refresh() {
  try { localStorage.setItem(KEY, JSON.stringify(inp)); } catch (e) {}
  const g = given();
  $("#dockN").textContent = `Input on ${g.length} of ${TOPICS.length}`;
  $("#dock").hidden = !g.length;
  $("#sum").innerHTML = g.length ? `<div class="scroll"><table><tr><th>Topic</th><th>Answer</th><th>Comment</th></tr>${g.map((t) => `<tr><td><a href="#${t.id}">${t.nav}</a></td><td>${esc(inp.t[t.id].o || "No answer picked")}</td><td>${esc(inp.t[t.id].c || "")}</td></tr>`).join("")}</table></div>` : `<p>No input yet. Pick an answer under any topic and it will show here.</p>`;
}
$$("[data-in]").forEach((f) => {
  const id = f.dataset.in, s = inp.t[id] || {}, ta = f.querySelector("textarea");
  f.querySelectorAll("input").forEach((r) => (r.checked = r.value === s.o)); ta.value = s.c || "";
  f.onsubmit = (e) => e.preventDefault();
  f.oninput = () => { const r = f.querySelector("input:checked"); inp.t[id] = { o: r ? r.value : "", c: ta.value }; refresh(); };
});
$("#who").value = inp.who; $("#general").value = inp.general;
$("#who").oninput = (e) => { inp.who = e.target.value; refresh(); };
$("#general").oninput = (e) => { inp.general = e.target.value; refresh(); };
const say = (m) => ($("#msg").textContent = m);
const letter = () => `SEO review input from ${inp.who.trim() || "(no name)"}\n\n` + given().map((t) => `${t.nav}: ${inp.t[t.id].o || "No answer picked"}${(inp.t[t.id].c || "").trim() ? "\nComment: " + inp.t[t.id].c.trim() : ""}`).join("\n\n") + (inp.general.trim() ? `\n\nAnything else: ${inp.general.trim()}` : "") + "\n";
function ready() {
  if (!given().length && !inp.general.trim()) { say("There is no input yet. Pick an answer under any topic first."); return false; }
  if (!inp.who.trim()) { say("Please add a name first."); $("#who").focus(); return false; }
  return true;
}
async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { prompt("Copy this text:", text); return false; } }
async function send(base, sep) {
  if (!ready()) return;
  const subject = encodeURIComponent(`SEO review input: ${inp.who.trim()}`), full = letter();
  const link = (b) => `${base}${sep}subject=${subject}&body=${encodeURIComponent(b)}`;
  let url = link(full), long = url.length > 1900; // longer links get cut by some email apps
  if (long) url = link("Please paste the input here (Ctrl+V). It is already copied.\n");
  const w = base.startsWith("mailto") ? null : window.open("about:blank", "_blank");
  if (long) await copy(full);
  if (w) { w.opener = null; w.location = url; } else location.href = url;
  say(long ? "The input is long, so it was copied. Paste it into the email with Ctrl+V, then press Send." : "The email is open. Press Send there so it reaches Vatsal.");
}
$("#bOwa").onclick = () => send(`https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(TO)}`, "&");
$("#bMail").onclick = () => send(`mailto:${TO}`, "?");
$("#bCopy").onclick = async () => { if (ready() && (await copy(letter()))) say("Copied. Paste it in an email or Teams message to Vatsal."); };

/* ---------- enlarge pictures, highlight current section ---------- */
const dlg = $("#zoom");
document.addEventListener("click", (e) => { const f = e.target.closest(".shot"); if (f) { const i = f.querySelector("img"); dlg.querySelector("img").src = i.src; dlg.querySelector("img").alt = i.alt; dlg.showModal(); } });
dlg.onclick = () => dlg.close();
const links = $$("#nav a:not(.brand)");
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((l) => { const on = l.hash === "#" + e.target.id; l.classList.toggle("on", on); if (on && innerWidth <= 900) l.parentElement.scrollTo({ left: l.offsetLeft - 20 }); }); }), { rootMargin: "-20% 0px -70% 0px" });
$$("section").forEach((s) => io.observe(s));
draw(); refresh();
if (location.hash) { const t = $(location.hash); if (t) t.scrollIntoView(); }

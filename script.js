const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const state = { page: "hosting", when: "now", dev: "desktop" };
const MAX = 160; // roughly where Google cuts a description

const google = (p, title, desc, mark) => `<small>india.resellerclub.com${p.id === "home" ? "" : " › " + p.id}</small>
  <div class="t">${mark === "t" ? `<mark>${esc(title)}</mark>` : esc(title)}</div>
  <div class="d">${mark === "d" ? `<mark>${esc(desc.slice(0, MAX))}</mark>` + (desc.length > MAX ? `<s>${esc(desc.slice(MAX))}</s>` : "") : esc(desc.length > MAX ? desc.slice(0, MAX - 4) + " ..." : desc)}</div>`;
const len = (t) => `${t.length} characters${t.length > MAX ? ", Google may cut the part crossed out" : ""}`;
const place = (el, b) => { el.hidden = !b; if (b) ["left", "top", "width", "height"].forEach((k, i) => (el.style[k] = b[i] + "%")); };

function draw() {
  const p = PAGES.find((x) => x.id === state.page);
  $$("[data-chips] button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === p.id));

  $("#tOld").innerHTML = google(p, p.titleOld, p.descNow, "t");
  $("#tNew").innerHTML = google(p, p.titleNew, p.descNow, "t");

  [["#dNow", p.descNow], ["#dB", p.descB], ["#dC", p.descC]].forEach(([id, d]) => {
    $(id).innerHTML = google(p, p.titleNew, d, "d");
    $(id + "L").textContent = "(" + len(d) + ")";
  });

  $$("#hWhen button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === state.when));
  $$("#hDev button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === state.dev));
  const h = $("#hShot"), key = state.dev + "-" + state.when, text = state.when === "now" ? p.h1Now : p.h1New;
  h.classList.toggle("phone", state.dev === "phone");
  h.querySelector("img").src = `img/${p.id}-${key}.jpg`;
  h.querySelector("img").alt = `${p.label} page, ${state.when === "now" ? "heading today" : "preview of the new heading"}`;
  place(h.querySelector(".box"), p.box[key]);
  $("#hText").textContent = text;
  const [a, b] = state.dev === "desktop" ? p.lines : p.lines.slice(2);
  $("#hLines").textContent = `${state.when === "now" ? "Live today." : "Preview only, not live."} On a ${state.dev === "desktop" ? "computer" : "phone"} this heading ${a === b ? `stays at ${a} lines` : `goes from ${a} lines to ${b}`}.`;

  const s = $("#aShot");
  s.querySelector("img").src = `img/${p.id}-desktop-now.jpg`;
  s.querySelector("img").alt = `${p.label} page banner`;
  place(s.querySelector(".box"), p.imgBox);
  $("#aText").innerHTML = altText(p);

  $("#pageView").innerHTML = pageTable(p);
}

function altText(p) {
  if (!p.alt) return `<div><b>Ruglas has no suggestion for this page.</b> It has no banner picture.</div>`;
  const now = p.imgBox ? "Empty" : "This page has no banner photo. The right side is a code drawing, so ask Ruglas which picture they mean.";
  return `<div><b>Now:</b> ${now}</div><div><b>Ruglas suggests:</b> “${esc(p.alt)}”</div>`;
}

const EXTRA = {
  home: [["Trustpilot link", "Add the “nofollow” setting", "hold", "On hold", "trust"]],
  security: [["Layout", "Line up the two sides of “Attacks are constant”", "hold", "On hold", "layout"]],
  ssl: [["Layout", "Fit the flagged text on one line (ask which text)", "hold", "On hold", "layout"], ["Web address", "Move the new page to /ssl-certificates", "dev", "Needs a decision", "ssl"]],
  "developer-portal": [["Layout", "Style “On the roadmap” like the rest of the page", "hold", "On hold", "layout"], ["AI-sounding text", "Scored 34%", "dev", "Waiting for Ruglas", "ai"]],
  "platform-api": [["Layout", "Even out the spacing in two parts", "hold", "On hold", "layout"]],
  "domain-reseller": [["AI-sounding text", "Scored 43%", "dev", "Waiting for Ruglas", "ai"]],
};
function pageTable(p) {
  const rows = [
    ["Page title", `${esc(p.titleNew)}`, "done", "Done", "titles"],
    ["Description", "New text suggested (two versions)", "hold", "On hold", "desc"],
    ["Main heading", `“${esc(p.h1Now)}” becomes “${esc(p.h1New)}”`, "hold", "On hold", "h1"],
  ];
  if (p.alt) rows.push(["Banner image text", `“${esc(p.alt)}”`, "hold", "On hold", "alt"]);
  rows.push(...(EXTRA[p.id] || []));
  if (p.faqs.length) rows.push(["FAQ code", `Same ${p.faqs.length} questions are already live`, "none", "Already there", "code"]);
  rows.push(["Breadcrumb code", p.id === "ssl" ? "Already live, but fix the typo “SSl”" : "Already live", p.id === "ssl" ? "hold" : "none", p.id === "ssl" ? "Typo on hold" : "Already there", "code"]);
  return `<p><a href="${p.url}" target="_blank" rel="noopener">Open the live ${esc(p.label)} page</a></p><div class="scroll"><table class="pv"><tr><th>Topic</th><th>What Ruglas suggested</th><th>Status</th></tr>${rows
    .map((r) => `<tr><td><a href="#${r[4]}">${r[0]}</a></td><td>${r[1]}</td><td><span class="s ${r[2]}">${r[3]}</span></td></tr>`).join("")}</table></div>`;
}

// page buttons (one choice shared by every section)
$$("[data-chips]").forEach((c) => {
  c.setAttribute("role", "group"); c.setAttribute("aria-label", "Choose a page");
  c.innerHTML = PAGES.map((p) => `<button data-p="${p.id}">${esc(p.label)}</button>`).join("");
  c.onclick = (e) => { if (e.target.dataset.p) { state.page = e.target.dataset.p; draw(); } };
});
$("#hWhen").onclick = (e) => { if (e.target.dataset.v) { state.when = e.target.dataset.v; draw(); } };
$("#hDev").onclick = (e) => { if (e.target.dataset.v) { state.dev = e.target.dataset.v; draw(); } };

// Now / After switch for each layout fix
$$("[data-fix]").forEach((a) => {
  const n = a.dataset.fix, sw = document.createElement("div"), f = document.createElement("figure");
  sw.className = "sw"; f.className = "shot";
  sw.innerHTML = `<button data-v="now">Now</button><button data-v="new">After (preview)</button>`;
  f.innerHTML = `<img alt="">`;
  const set = (v) => { [...sw.children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v)); f.firstChild.src = `img/${n}-${v}.jpg`; f.firstChild.alt = v === "now" ? "How it looks today" : "Preview of one possible fix"; };
  sw.onclick = (e) => e.target.dataset.v && set(e.target.dataset.v);
  a.append(sw, f); set("now");
});

$("#crumbs").innerHTML = `<tr><th>Page</th><th>Our name now</th><th>Ruglas’s name</th><th>Better one</th></tr>` + PAGES.map((p) => {
  const same = p.crumbNow === p.crumbRug;
  return `<tr><td>${esc(p.label)}</td><td>${esc(p.crumbNow)}</td><td>${esc(p.crumbRug)}</td><td>${same ? "Same" : p.id === "ssl" ? "Neither: use “SSL Certificates”" : ["platform-api", "who-its-for"].includes(p.id) ? "Ours" : "Both are fine"}</td></tr>`;
}).join("");

// click a picture to enlarge
const dlg = $("#zoom");
document.addEventListener("click", (e) => {
  const f = e.target.closest(".shot");
  if (f) { const i = f.querySelector("img"); dlg.querySelector("img").src = i.src; dlg.querySelector("img").alt = i.alt; dlg.showModal(); }
});
dlg.onclick = () => dlg.close();

// highlight the section you are reading
const links = $$("#nav a:not(.brand)");
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  links.forEach((l) => { const on = l.hash === "#" + e.target.id; l.classList.toggle("on", on); if (on && innerWidth <= 900) l.parentElement.scrollTo({ left: l.offsetLeft - 20 }); });
}), { rootMargin: "-20% 0px -70% 0px" });
$$("section").forEach((s) => io.observe(s));

draw();

{
const $ = id => document.getElementById(id);
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: ticks last for this visit */ } }
};

/* Theme */
const labelTheme = () => {
  const dark = root.dataset.theme === "dark";
  $("theme").setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#111327" : "#eceef2";
};
$("theme").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("jo-theme", root.dataset.theme); } catch { /* not saved */ }
  labelTheme();
});
labelTheme();
$("year").textContent = new Date().getFullYear();
requestAnimationFrame(() => document.body.classList.add("loaded"));

/* Header shadow once the page moves, and the current section in the menu */
const top = document.querySelector(".top");
const onScroll = () => top.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
onScroll();
const navLinks = [...document.querySelectorAll(".top nav a")];
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const id = ["results", "qa-results", "acceptance"].includes(e.target.id) ? "qa" : e.target.id;
    navLinks.forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
["top", "why", "tools", "experience", "qa", "results", "qa-results", "acceptance", "contact"].forEach(id => $(id) && spy.observe($(id)));

/* Role lengths, worked out from the dates */
const months = (s, e) => {
  const [sy, sm] = s.split("-").map(Number);
  const end = e ? e.split("-").map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1];
  return (end[0] - sy) * 12 + (end[1] - sm) + 1;
};
document.querySelectorAll(".dur").forEach(el => {
  const n = months(el.dataset.start, el.dataset.end), y = Math.floor(n / 12), m = n % 12;
  el.textContent = "· " + [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
});

/* The 19 defects stopped at the production line */
const BUG = '<svg viewBox="0 0 40 40"><path d="M13 9a7 7 0 0 1 14 0v2H13zM10 14h9v22c-6-1-9-6-9-12zM21 14h9v10c0 6-3 11-9 12zM1 12l3-2 5 6v4zM39 12l-3-2-5 6v4zM0 23h8v4H0zM32 23h8v4h-8zM3 37l-2-3 8-6 1 4zM37 37l2-3-8-6-1 4z"/></svg>';
$("bugs").innerHTML = Array.from({ length: 19 }, () => BUG).join("");
[...$("bugs").children].forEach((s, i) => s.style.setProperty("--i", 18 - i));

/* Scroll reveal and counters */
const count = el => {
  const end = +el.dataset.count;
  if (reduced) return;
  const t0 = performance.now(), dur = 1100;
  const step = t => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const reveal = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(count);
    reveal.unobserve(e.target);
  });
}, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
document.querySelectorAll("[data-reveal]").forEach(el => reveal.observe(el));

/* Company stories */
const storyBtns = [...$("story-picker").querySelectorAll("button")];
const showStory = id => {
  storyBtns.forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
  document.querySelectorAll(".story-panel").forEach(p => { p.hidden = p.id !== id; });
};
$("story-picker").addEventListener("click", e => { const b = e.target.closest("button"); if (b) showStory(b.dataset.id); });
showStory("s-softgem");

/* Acceptance criteria: [given, when, then, how it is checked] */
const FEATURES = [
  { id: "transfer", name: "Wallet transfer", story: "As a wallet user, I want to send money to another wallet, so that I can pay people instantly.", ac: [
    ["I have enough balance", "I send an amount to a valid wallet", "both balances update and both histories show the transfer", "Test case"],
    ["my balance is lower than the amount", "I try to send it", "I see an ‘insufficient balance’ message and no money moves", "Test case"],
    ["a transfer fails at the payment provider", "the reversal completes", "my balance is restored and a reversal entry is shown", "UAT"],
    ["the network is slow", "I tap Transfer twice", "only one transfer is made and one amount is deducted", "UAT"]] },
  { id: "kyc", name: "Identity verification (KYC)", story: "As a new customer, I want to verify my identity in the app, so that I can start using my wallet.", ac: [
    ["I haven’t passed verification", "I try to fund my wallet or send money", "I’m blocked with a message that verification is pending", "Test case"],
    ["I upload a blurry ID document", "it’s checked", "it’s rejected with guidance on retaking the photo", "Test case"],
    ["my verification is approved", "I open the app", "funding and sending are unlocked", "UAT"]] },
  { id: "approvals", name: "Multi-level approval", story: "As a finance manager, I want large requests to need a second approver, so that no single person can approve high-value spending.", ac: [
    ["a request is above the approval limit", "the first approver approves it", "it moves to a second approver and isn’t completed yet", "Test case"],
    ["I submitted a request", "I try to approve it myself", "approval is blocked with a clear message", "Test case"],
    ["an approver rejects a request", "the requester opens it", "they can see who rejected it and why", "UAT"]] },
  { id: "quiz", name: "AI quiz generator", story: "As a medical student, I want to generate a quiz on a topic, so that I can test what I’ve learned.", ac: [
    ["I set the quiz length", "the value is outside 1–50", "I see an error and no quiz is created", "Test case"],
    ["a quiz has been generated", "I review the questions", "each question has exactly one correct answer", "Test case"],
    ["I ask the study chatbot something off-topic", "it replies", "it says it can’t help rather than inventing an answer", "Test case"]] }
];
const tick = (id, text, on, note = "") =>
  `<li><label for="${id}"><input type="checkbox" id="${id}"${on ? " checked" : ""}><span>${text}${note && `<small>Checked by: ${note}</small>`}</span></label></li>`;

const AC_KEY = "jo-criteria";
let acTicks = store.get(AC_KEY);
let feature = FEATURES[0];
const acStatus = () => {
  const n = feature.ac.filter((_, i) => acTicks[`${feature.id}-${i}`]).length;
  $("criteria-status").textContent = n === feature.ac.length ? "Meets the definition of done. Ready for UAT." : `${n} of ${feature.ac.length} criteria met`;
  $("criteria-reset").hidden = n === 0;
};
const drawFeature = () => {
  $("picker").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === feature.id));
  $("story").textContent = feature.story;
  $("criteria").innerHTML = feature.ac.map(([g, w, t, by], i) =>
    tick(`${feature.id}-${i}`, `<b>Given</b> ${g}, <b>when</b> ${w}, <b>then</b> ${t}.`, acTicks[`${feature.id}-${i}`], by)).join("");
  acStatus();
};
$("picker").innerHTML = FEATURES.map(f => `<button type="button" data-id="${f.id}">${f.name}</button>`).join("");
$("picker").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b) { feature = FEATURES.find(f => f.id === b.dataset.id); drawFeature(); }
});
$("criteria").addEventListener("change", e => { acTicks[e.target.id] = e.target.checked; store.set(AC_KEY, acTicks); acStatus(); });
$("criteria-reset").addEventListener("click", () => {
  feature.ac.forEach((_, i) => delete acTicks[`${feature.id}-${i}`]);
  store.set(AC_KEY, acTicks); drawFeature(); $("criteria").querySelector("input").focus();
});
drawFeature();

/* UAT checklist */
const UAT = [
  ["Before the session", ["Test environment ready, with the release build deployed", "Test accounts and test data prepared (no real customer data)", "UAT scenarios written from the acceptance criteria and shared with the client"]],
  ["During the session", ["Critical user journeys walked through first", "Client runs each scenario themselves", "Every issue logged with steps, severity and priority", "Issues triaged with developers, each with an owner and a fix date"]],
  ["Sign-off", ["All critical and major defects fixed and re-tested", "Any open minor defects agreed with the client, with dates", "Regression run on the final build", "Client signs off the release in writing"]]
];
const UAT_KEY = "jo-uat";
let uatTicks = store.get(UAT_KEY);
const uatStatus = () => {
  const boxes = [...$("uat-list").querySelectorAll("input")];
  const n = boxes.filter(b => b.checked).length;
  $("uat-bar").max = boxes.length;
  $("uat-bar").value = n;
  $("uat-status").textContent = n === 0 ? "Not started" : n === boxes.length ? "Signed off, ready to release" : `In progress: ${n} of ${boxes.length} done`;
  $("uat-reset").hidden = n === 0;
};
const drawUat = () => {
  $("uat-list").innerHTML = UAT.map(([name, items], g) =>
    `<div><h5>${name}</h5><ul class="ticks">${items.map((t, i) => tick(`uat-${g}-${i}`, t, uatTicks[`uat-${g}-${i}`])).join("")}</ul></div>`).join("");
  uatStatus();
};
$("uat-list").addEventListener("change", e => { uatTicks[e.target.id] = e.target.checked; store.set(UAT_KEY, uatTicks); uatStatus(); });
$("uat-reset").addEventListener("click", () => { uatTicks = {}; store.set(UAT_KEY, uatTicks); drawUat(); $("uat-list").querySelector("input").focus(); });
drawUat();

/* Copy email */
if (navigator.clipboard) {
  $("copy").hidden = false;
  $("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("fruitfuljessica@gmail.com"); $("copy-status").textContent = "Email address copied."; }
    catch { $("copy-status").textContent = "Couldn’t copy. Select the address above instead."; }
  });
}

/* Bug hunt: every bug knows how to break the page and how to put it back */
const el = name => document.querySelector(`[data-bug="${name}"]`);
const swapText = (name, bad) => {
  let good;
  return { plant() { good = el(name).textContent; el(name).textContent = bad; }, fix() { el(name).textContent = good; } };
};
const BUGS = {
  typo: { ...swapText("typo", "wroks."), title: "Headline misspells “works”", severity: "Minor", priority: "High", expected: "“…actually works.”", actual: "“…actually wroks.”", why: "Small to fix, but it’s the first thing anyone reads." },
  undefined: { ...swapText("undefined", "undefined"), title: "Availability shows “undefined”", severity: "Major", priority: "High", expected: "“Available for new roles”", actual: "“Available for undefined”", why: "A missing value reached the screen with no fallback." },
  contrast: { plant() { el("contrast").classList.add("low"); }, fix() { el("contrast").classList.remove("low"); }, title: "“Get in touch” can’t be read", severity: "Major", priority: "High", expected: "Text contrast of at least 4.5:1", actual: "Button text fades into the background", why: "It blocks low-vision users from the main way to make contact." },
  duplicate: {
    plant() {
      const li = $("nav-xp"), copy = li.cloneNode(true);
      copy.id = "nav-copy"; li.dataset.bug = copy.dataset.bug = "duplicate"; li.after(copy);
    },
    fix() { $("nav-copy").remove(); delete $("nav-xp").dataset.bug; },
    title: "“Experience” appears twice in the menu", severity: "Minor", priority: "Medium", expected: "Each section listed once", actual: "Two identical links, one after the other", why: "Harmless to click, but it makes the menu look unfinished." },
  nan: { ...swapText("nan", "NaN"), title: "Years of experience shows “NaN”", severity: "Major", priority: "High", expected: "“4 years of testing software”", actual: "“NaN years of testing software”", why: "A failed calculation is hiding a real number in the introduction." }
};
const NAMES = Object.keys(BUGS);
let open = [];
const say = t => { $("dock-msg").textContent = t; };
/* Plain text isn't focusable, so make those targets reachable by keyboard while they're broken */
const reach = (name, on) => {
  const t = el(name);
  if (!t || t.tagName !== "SPAN") return;
  if (on) { t.tabIndex = 0; t.setAttribute("role", "button"); } else { t.removeAttribute("tabindex"); t.removeAttribute("role"); }
};
const clearHint = () => document.querySelectorAll(".hinted").forEach(n => n.classList.remove("hinted"));
const fix = name => {
  clearHint(); reach(name, false);
  const t = el(name);
  BUGS[name].fix();
  if (t && !reduced) { t.classList.remove("squash"); void t.offsetWidth; t.classList.add("squash"); }
  open = open.filter(n => n !== name);
};
const tally = () => {
  $("dock-count").textContent = `${NAMES.length - open.length} of ${NAMES.length} found`;
  $("hint").hidden = !open.length;
  $("stop").textContent = open.length ? "Fix everything" : "Close";
};
const start = () => {
  if (open.length) return;
  open = [...NAMES];
  NAMES.forEach(n => { BUGS[n].plant(); reach(n, true); });
  document.body.classList.add("hunting");
  $("report").innerHTML = "";
  $("dock").hidden = false;
  $("break-btn").disabled = true;
  tally();
  say("Five bugs are live. Select anything that looks wrong. They’re all in the menu and the first screen.");
};
const stop = () => {
  [...open].forEach(fix);
  document.body.classList.remove("hunting");
  $("dock").hidden = true;
  $("break-btn").disabled = false;
  $("break-btn").focus({ preventScroll: true });
};
const file = name => {
  const b = BUGS[name];
  fix(name);
  tally();
  say(open.length ? "Good catch. Reported and fixed." : "That’s all five, fixed and re-tested. This release is ready to sign off.");
  $("report").innerHTML = `<h3>JO-${NAMES.indexOf(name) + 1}: ${b.title}</h3><dl><dt>Severity</dt><dd>${b.severity}</dd><dt>Priority</dt><dd>${b.priority}</dd><dt>Expected</dt><dd>${b.expected}</dd><dt>Actual</dt><dd>${b.actual}</dd><dt>Impact</dt><dd>${b.why}</dd><dt>Status</dt><dd><b>Fixed and re-tested</b></dd></dl>${open.length ? "" : '<a class="go" href="#contact">Hire the person who finds these</a>'}`;
  $("report").focus({ preventScroll: true });
};
$("break").hidden = false;
$("break-btn").hidden = false;
$("break-btn").addEventListener("click", e => { e.stopPropagation(); start(); });
$("stop").addEventListener("click", stop);
$("report").addEventListener("click", e => { if (e.target.closest(".go")) stop(); });
$("hint").addEventListener("click", () => {
  clearHint();
  const t = el(open[0]);
  t.classList.add("hinted");
  t.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  (t.matches("li") ? t.querySelector("a") : t).focus({ preventScroll: true });
  say("Look at the dashed outline. Select it to report the bug.");
});
document.addEventListener("click", e => {
  if (!open.length || e.target.closest(".dock")) return;
  const hit = e.target.closest("[data-bug]");
  if (hit && open.includes(hit.dataset.bug)) { e.preventDefault(); file(hit.dataset.bug); }
  else if (!e.target.closest("a,button,input,label,summary")) say("That part works as expected. Keep looking.");
});
document.addEventListener("keydown", e => {
  if (open.length && e.key === "Escape") { stop(); return; }
  if (!open.length || (e.key !== "Enter" && e.key !== " ")) return;
  if (e.target.matches('span[data-bug][role="button"]')) { e.preventDefault(); file(e.target.dataset.bug); }
});
}

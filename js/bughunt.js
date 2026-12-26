/* Bug hunt: "Break this page" plants five bugs for visitors to find.
   Each bug knows how to break the page and how to put it back,
   and every catch is written up as a bug report. Also draws the
   19 bugs stopped at the production line. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* The 19 defects stopped before production */
  var gate = $("gate-bugs");
  if (gate) {
    var bug = '<svg viewBox="0 0 40 40"><path d="M13 9a7 7 0 0 1 14 0v2H13zM10 14h9v22c-6-1-9-6-9-12zM21 14h9v10c0 6-3 11-9 12zM1 12l3-2 5 6v4zM39 12l-3-2-5 6v4zM0 23h8v4H0zM32 23h8v4h-8zM3 37l-2-3 8-6 1 4zM37 37l2-3-8-6-1 4z"/></svg>';
    gate.innerHTML = new Array(20).join(bug);
    Array.prototype.forEach.call(gate.children, function (s, i) { s.style.setProperty("--i", 18 - i); });
  }

  if (!$("break-btn")) return;
  var el = function (name) { return document.querySelector('[data-bug="' + name + '"]'); };
  var swapText = function (name, bad) {
    var good;
    return {
      plant: function () { good = el(name).textContent; el(name).textContent = bad; },
      fix: function () { el(name).textContent = good; }
    };
  };
  var withInfo = function (base, info) { for (var k in info) base[k] = info[k]; return base; };

  var BUGS = {
    typo: withInfo(swapText("typo", "wroks."), { title: "Headline misspells \u201cworks\u201d", severity: "Minor", priority: "High", expected: "\u201c\u2026actually works.\u201d", actual: "\u201c\u2026actually wroks.\u201d", why: "Small to fix, but it\u2019s the first thing anyone reads." }),
    undefined: withInfo(swapText("undefined", "undefined"), { title: "Availability shows \u201cundefined\u201d", severity: "Major", priority: "High", expected: "\u201cAvailable for new roles\u201d", actual: "\u201cAvailable for undefined\u201d", why: "A missing value reached the screen with no fallback." }),
    contrast: { plant: function () { el("contrast").classList.add("low"); }, fix: function () { el("contrast").classList.remove("low"); }, title: "\u201cGet in touch\u201d can\u2019t be read", severity: "Major", priority: "High", expected: "Text contrast of at least 4.5:1", actual: "Button text fades into the background", why: "It blocks low-vision users from the main way to make contact." },
    duplicate: {
      plant: function () {
        var li = $("nav-xp"), copy = li.cloneNode(true);
        copy.id = "nav-copy"; li.setAttribute("data-bug", "duplicate"); copy.setAttribute("data-bug", "duplicate"); li.parentNode.insertBefore(copy, li.nextSibling);
      },
      fix: function () { var c = $("nav-copy"); if (c) c.remove(); $("nav-xp").removeAttribute("data-bug"); },
      title: "\u201cExperience\u201d appears twice in the menu", severity: "Minor", priority: "Medium", expected: "Each section listed once", actual: "Two identical links, one after the other", why: "Harmless to click, but it makes the menu look unfinished."
    },
    nan: withInfo(swapText("nan", "NaN"), { title: "Years of testing shows \u201cNaN\u201d", severity: "Major", priority: "High", expected: "\u201c4 years of testing software.\u201d", actual: "\u201cNaN years of testing software.\u201d", why: "A failed calculation is hiding a real number in the introduction." })
  };
  var NAMES = Object.keys(BUGS);
  var open = [];
  var say = function (t) { $("dock-msg").textContent = t; };

  /* Plain text isn't focusable, so make those targets reachable by keyboard while they're broken */
  var reach = function (name, on) {
    var t = el(name);
    if (!t || t.tagName !== "SPAN") return;
    if (on) { t.tabIndex = 0; t.setAttribute("role", "button"); } else { t.removeAttribute("tabindex"); t.removeAttribute("role"); }
  };
  var clearHint = function () { document.querySelectorAll(".hinted").forEach(function (n) { n.classList.remove("hinted"); }); };
  var fix = function (name) {
    clearHint(); reach(name, false);
    var t = el(name);
    BUGS[name].fix();
    if (t && !reduced) { t.classList.remove("squash"); void t.offsetWidth; t.classList.add("squash"); }
    open = open.filter(function (n) { return n !== name; });
  };
  var tally = function () {
    $("dock-count").textContent = (NAMES.length - open.length) + " of " + NAMES.length + " found";
    $("hint").hidden = !open.length;
    $("stop").textContent = open.length ? "Fix everything" : "Close";
  };
  var start = function () {
    if (open.length) return;
    open = NAMES.slice();
    NAMES.forEach(function (n) { BUGS[n].plant(); reach(n, true); });
    document.body.classList.add("hunting");
    $("report").innerHTML = "";
    $("dock").hidden = false;
    $("break-btn").disabled = true;
    tally();
    say("Five bugs are live. Select anything that looks wrong. They\u2019re all in the menu and the first screen.");
  };
  var stop = function () {
    open.slice().forEach(fix);
    document.body.classList.remove("hunting");
    $("dock").hidden = true;
    $("break-btn").disabled = false;
    $("break-btn").focus({ preventScroll: true });
  };
  var file = function (name) {
    var b = BUGS[name];
    fix(name);
    tally();
    say(open.length ? "Good catch. Reported and fixed." : "That\u2019s all five, fixed and re-tested. This release is ready to sign off.");
    $("report").innerHTML =
      '<h3><span class="bug-id">JO-' + (NAMES.indexOf(name) + 1) + "</span> " + b.title + "</h3>" +
      '<dl><dt>Severity</dt><dd><span class="sev sev-' + b.severity.toLowerCase() + '">' + b.severity + "</span></dd>" +
      "<dt>Priority</dt><dd>" + b.priority + "</dd><dt>Expected</dt><dd>" + b.expected + "</dd><dt>Actual</dt><dd>" + b.actual +
      "</dd><dt>Impact</dt><dd>" + b.why + '</dd><dt>Status</dt><dd><span class="sev sev-fixed">Fixed and re-tested</span></dd></dl>' +
      (open.length ? "" : '<a class="btn btn-primary btn-sm go" href="#contact">Hire the person who finds these</a>');
    $("report").focus({ preventScroll: true });
  };

  $("break-btn").hidden = false;
  $("break-note").hidden = false;
  $("break-btn").addEventListener("click", function (e) { e.stopPropagation(); start(); });
  $("stop").addEventListener("click", stop);
  $("report").addEventListener("click", function (e) { if (e.target.closest(".go")) stop(); });
  $("hint").addEventListener("click", function () {
    clearHint();
    var t = el(open[0]);
    t.classList.add("hinted");
    t.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    (t.matches("li") ? t.querySelector("a") : t).focus({ preventScroll: true });
    say("Look at the dashed outline. Select it to report the bug.");
  });
  document.addEventListener("click", function (e) {
    if (!open.length || e.target.closest(".dock")) return;
    var hit = e.target.closest("[data-bug]");
    if (hit && open.indexOf(hit.getAttribute("data-bug")) > -1) { e.preventDefault(); e.stopPropagation(); file(hit.getAttribute("data-bug")); }
    else if (!e.target.closest("a,button,input,label,summary")) say("That part works as expected. Keep looking.");
  }, true);
  document.addEventListener("keydown", function (e) {
    if (open.length && e.key === "Escape") { stop(); return; }
    if (!open.length || (e.key !== "Enter" && e.key !== " ")) return;
    if (e.target.matches('span[data-bug][role="button"]')) { e.preventDefault(); file(e.target.getAttribute("data-bug")); }
  });
})();

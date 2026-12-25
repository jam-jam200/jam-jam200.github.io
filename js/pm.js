/* PM playbook: project stages, burndown chart, two-view tracker, quality calculator and risk matrix.
   Everything in the examples is made up to show the format (see the disclaimers on the page). */
(function () {
  "use strict";

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. How a project runs ---------- */
  var STAGES = [
    { name: "Research", who: "pm",
      does: ["Research the problem, the users and what competitors already do.", "Use what I find to shape the product before anything is designed."],
      gate: "We know who it's for, and why it's worth building." },
    { name: "Requirements", who: "pm",
      does: ["Write the FRD and PRD, and break the project into tasks.", "Use AI as an assistant for first drafts. The thinking, the final call and the sign-off stay with me."],
      gate: "Every requirement is written down and can be tested." },
    { name: "Design review", who: "both",
      does: ["Review user flows with the UI designer at wireframe stage.", "Look for confusing steps and missing failure paths while they're still cheap to fix."],
      gate: "The flows make sense, including what happens when something goes wrong." },
    { name: "Approval", who: "pm",
      does: ["Take the design through approval with product owners and management.", "Nothing goes to development until it's approved."],
      gate: "Product owners and management have approved it." },
    { name: "Sprint planning", who: "both",
      does: ["Plan the sprint and agree priorities.", "Write acceptance criteria for each feature and add them to the definition of done.", "Put a test case behind every requirement."],
      gate: "Everyone agrees what \u201cfinished\u201d means for each task." },
    { name: "Build", who: "pm",
      does: ["Run daily standups, so every blocker has an owner before the day starts.", "Keep the tracker accurate, so each developer can see their own work and management can see the real status."],
      gate: "Features are built and pass their test cases." },
    { name: "Test & demo", who: "qa",
      does: ["Test failure paths, reversals and boundaries, not only the happy path.", "Show the week's working software in a demo, and send the weekly delivery report."],
      gate: "No open critical bugs, and the demo matches the acceptance criteria." },
    { name: "UAT & release", who: "both",
      does: ["Run user acceptance testing sessions.", "Lead defect triage with developers until it's ready for sign-off."],
      gate: "UAT has passed and the release is signed off." }
  ];
  var WHO = { pm: "Project management", qa: "Quality", both: "Both" };

  function initLifecycle() {
    var list = document.getElementById("life-steps");
    var panel = document.getElementById("life-panel");
    if (!list || !panel) return;
    var buttons = [];
    STAGES.forEach(function (s, i) {
      var li = el("li");
      var b = el("button", "life-step " + s.who, '<span class="ls-num">' + (i + 1) + '</span><span class="ls-name">' + s.name + "</span>");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.id = "life-tab-" + i;
      b.setAttribute("aria-controls", "life-panel");
      b.addEventListener("click", function () { select(i); });
      b.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % STAGES.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + STAGES.length) % STAGES.length;
        if (n !== null) { e.preventDefault(); select(n); buttons[n].focus(); }
      });
      li.appendChild(b);
      list.appendChild(li);
      buttons.push(b);
    });

    function select(i) {
      var s = STAGES[i];
      buttons.forEach(function (b, j) {
        b.setAttribute("aria-selected", String(i === j));
        b.tabIndex = i === j ? 0 : -1;
        b.classList.toggle("done", j < i);
      });
      list.style.setProperty("--progress", (i / (STAGES.length - 1)));
      panel.setAttribute("aria-labelledby", "life-tab-" + i);
      panel.innerHTML =
        '<div class="lp-top"><span class="lp-step">Stage ' + (i + 1) + " of " + STAGES.length + '</span><span class="lane-tag ' + s.who + '">' + WHO[s.who] + "</span></div>" +
        "<h3>" + s.name + "</h3>" +
        '<div class="lp-cols"><div><h4>What I do</h4><ul>' + s.does.map(function (d) { return "<li>" + d + "</li>"; }).join("") + "</ul></div>" +
        '<div class="lp-gate"><h4>Moves on when</h4><p><span class="gate-ico" aria-hidden="true">&#10003;</span>' + s.gate + "</p></div></div>" +
        '<div class="lp-nav">' +
        (i > 0 ? '<button type="button" class="btn btn-ghost btn-sm" data-go="' + (i - 1) + '">&larr; ' + STAGES[i - 1].name + "</button>" : "<span></span>") +
        (i < STAGES.length - 1 ? '<button type="button" class="btn btn-primary btn-sm" data-go="' + (i + 1) + '">' + STAGES[i + 1].name + " &rarr;</button>" : "") +
        "</div>";
      panel.classList.remove("swap");
      void panel.offsetWidth;
      panel.classList.add("swap");
      panel.querySelectorAll("[data-go]").forEach(function (b) {
        b.addEventListener("click", function () { var n = +b.getAttribute("data-go"); select(n); });
      });
    }
    select(0);
  }

  /* ---------- 2. Burndown chart ---------- */
  var DAYS = 10, START = 40;
  var ACTUAL = [40, 39, 36, 35, 30, 27, 22, 18];
  function ideal(d) { return START - (START / DAYS) * d; }

  function initBurndown() {
    var wrap = document.getElementById("burn-wrap");
    var svg = document.getElementById("burn");
    var tip = document.getElementById("burn-tip");
    if (!wrap || !svg) return;
    var NS = "http://www.w3.org/2000/svg";
    function s(tag, attrs) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      return n;
    }

    function draw() {
      var W = Math.max(280, wrap.clientWidth), H = W < 480 ? 220 : 260;
      var m = { t: 14, r: W < 480 ? 64 : 78, b: 34, l: 36 };
      var iw = W - m.l - m.r, ih = H - m.t - m.b;
      function x(d) { return m.l + (d / DAYS) * iw; }
      function y(v) { return m.t + ih - (v / START) * ih; }
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      svg.innerHTML = "";

      // grid + y labels
      [0, 10, 20, 30, 40].forEach(function (v) {
        svg.appendChild(s("line", { x1: m.l, x2: m.l + iw, y1: y(v), y2: y(v), class: "b-grid" }));
        var t = s("text", { x: m.l - 8, y: y(v) + 4, class: "b-axis", "text-anchor": "end" });
        t.textContent = v;
        svg.appendChild(t);
      });
      for (var d = 0; d <= DAYS; d++) {
        if (W < 480 && d % 2) continue;
        var t = s("text", { x: x(d), y: H - 12, class: "b-axis", "text-anchor": "middle" });
        t.textContent = d === 0 ? "Start" : "D" + d;
        svg.appendChild(t);
      }

      // ideal line
      svg.appendChild(s("line", { x1: x(0), y1: y(START), x2: x(DAYS), y2: y(0), class: "b-ideal" }));
      // actual line
      var pts = ACTUAL.map(function (v, i) { return x(i) + "," + y(v); }).join(" ");
      var line = s("polyline", { points: pts, class: "b-actual" });
      svg.appendChild(line);
      if (!reduce) {
        var len = 0;
        for (var i = 1; i < ACTUAL.length; i++) len += Math.hypot(x(i) - x(i - 1), y(ACTUAL[i]) - y(ACTUAL[i - 1]));
        line.style.strokeDasharray = len;
        line.style.strokeDashoffset = len;
        line.getBoundingClientRect();
        line.style.transition = "stroke-dashoffset 1.2s ease";
        requestAnimationFrame(function () { line.style.strokeDashoffset = 0; });
      }
      // gap between actual and ideal today
      var today = ACTUAL.length - 1;
      svg.appendChild(s("line", { x1: x(today), x2: x(today), y1: y(ideal(today)), y2: y(ACTUAL[today]), class: "b-gap" }));

      // direct labels
      var la = s("text", { x: x(today) + 10, y: y(ACTUAL[today]) + 4, class: "b-label" });
      la.textContent = "Actual " + ACTUAL[today];
      svg.appendChild(la);
      var li = s("text", { x: x(DAYS) + 8, y: y(0) - 6, class: "b-label muted" });
      li.textContent = "Ideal";
      svg.appendChild(li);

      // markers (drawn last, ringed by the surface)
      ACTUAL.forEach(function (v, i) {
        svg.appendChild(s("circle", { cx: x(i), cy: y(v), r: i === today ? 5 : 4, class: "b-dot" + (i === today ? " now" : "") }));
      });

      // hover layer
      var cross = s("line", { x1: 0, x2: 0, y1: m.t, y2: m.t + ih, class: "b-cross" });
      cross.style.display = "none";
      svg.appendChild(cross);
      var hit = s("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent" });
      svg.appendChild(hit);

      function show(clientX) {
        var r = svg.getBoundingClientRect();
        var d = Math.round(((clientX - r.left) - m.l) / iw * DAYS);
        d = Math.max(0, Math.min(DAYS, d));
        cross.setAttribute("x1", x(d)); cross.setAttribute("x2", x(d));
        cross.style.display = "";
        var a = ACTUAL[d];
        tip.innerHTML = "<strong>" + (d === 0 ? "Sprint start" : "Day " + d) + "</strong>" +
          '<span><i class="lg-actual"></i>Actual: ' + (a == null ? "not yet" : a + " pts") + "</span>" +
          '<span><i class="lg-ideal"></i>Ideal: ' + Math.round(ideal(d)) + " pts</span>" +
          (a != null && d > 0 ? '<span class="muted">' + (a - Math.round(ideal(d)) > 0 ? (a - Math.round(ideal(d))) + " pts behind" : "On track") + "</span>" : "");
        tip.hidden = false;
        var left = x(d) + 14;
        if (left + tip.offsetWidth > W) left = x(d) - tip.offsetWidth - 14;
        tip.style.left = left + "px";
        tip.style.top = Math.max(0, y(a == null ? ideal(d) : a) - tip.offsetHeight / 2) + "px";
      }
      function hide() { cross.style.display = "none"; tip.hidden = true; }
      hit.addEventListener("mousemove", function (e) { show(e.clientX); });
      hit.addEventListener("mouseleave", hide);
      hit.addEventListener("touchstart", function (e) { show(e.touches[0].clientX); }, { passive: true });
      hit.addEventListener("touchmove", function (e) { show(e.touches[0].clientX); }, { passive: true });
    }

    // table view
    var btn = document.getElementById("burn-table-btn");
    var tbl = document.getElementById("burn-table");
    if (btn && tbl) {
      var rows = "";
      for (var d = 0; d <= DAYS; d++) {
        rows += "<tr><td>" + (d === 0 ? "Start" : "Day " + d) + "</td><td>" + Math.round(ideal(d)) + "</td><td>" + (ACTUAL[d] == null ? "&ndash;" : ACTUAL[d]) + "</td></tr>";
      }
      tbl.innerHTML = '<table class="trace-table burn-tbl"><thead><tr><th>Day</th><th>Ideal (pts left)</th><th>Actual (pts left)</th></tr></thead><tbody>' + rows + "</tbody></table>";
      btn.addEventListener("click", function () {
        var open = tbl.hidden;
        tbl.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        btn.textContent = open ? "Hide the table" : "Show as a table";
      });
    }

    var started = false;
    function start() { if (!started) { started = true; draw(); } }
    if ("IntersectionObserver" in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { start(); io.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(wrap);
    } else {
      start();
    }
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { if (started) { var r = reduce; reduce = true; draw(); reduce = r; } }, 150);
    });
  }

  /* ---------- 3. Project tracker ---------- */
  var PEOPLE = ["Ada", "Tunde", "Kemi", "Sam"];
  var TASKS = [
    { p: "Wallet app", t: "Transfer between wallets", who: "Ada", st: "done", due: "Mon" },
    { p: "Wallet app", t: "Transaction history filters", who: "Kemi", st: "done", due: "Tue" },
    { p: "Wallet app", t: "Bill payments", who: "Tunde", st: "blocked", due: "Thu", why: "Provider test environment down. Owner: Tunde, with the provider." },
    { p: "Wallet app", t: "Multi-level approval", who: "Ada", st: "progress", due: "Fri", why: "Approval rules changed after sign-off. Owner: product owner, decision due Wednesday." },
    { p: "HR system", t: "Leave requests", who: "Sam", st: "review", due: "Wed" },
    { p: "HR system", t: "Payslip download", who: "Kemi", st: "progress", due: "Thu" },
    { p: "HR system", t: "Regression run (Playwright)", who: "Sam", st: "todo", due: "Fri" },
    { p: "Onboarding (KYC)", t: "ID upload", who: "Tunde", st: "done", due: "Mon" },
    { p: "Onboarding (KYC)", t: "Selfie check", who: "Kemi", st: "review", due: "Wed" },
    { p: "Onboarding (KYC)", t: "Verification status screen", who: "Ada", st: "todo", due: "Fri" }
  ];
  var ST = {
    todo: { label: "To do", ico: "&#9675;" },
    progress: { label: "In progress", ico: "&#9680;" },
    review: { label: "In review", ico: "&#9673;" },
    blocked: { label: "Blocked", ico: "!" },
    done: { label: "Done", ico: "&#10003;" }
  };
  var PROJECTS = [
    { p: "Wallet app", status: "risk", next: "Demo on Friday" },
    { p: "HR system", status: "ok", next: "Regression run on Friday" },
    { p: "Onboarding (KYC)", status: "ok", next: "UAT next week" }
  ];
  var PSTAT = { ok: { label: "On track", ico: "&#10003;" }, risk: { label: "At risk", ico: "!" } };

  function initTracker() {
    var body = document.getElementById("tr-body");
    var seg = document.getElementById("tr-view");
    var who = document.getElementById("tr-who");
    var whoWrap = document.getElementById("tr-who-wrap");
    if (!body || !seg || !who) return;
    PEOPLE.forEach(function (p) { var o = el("option", null, p); o.value = p; who.appendChild(o); });
    var view = "dev";

    function badge(st) { return '<span class="st st-' + st + '"><span aria-hidden="true">' + ST[st].ico + "</span>" + ST[st].label + "</span>"; }

    function render() {
      whoWrap.hidden = view !== "dev";
      var html = "";
      if (view === "dev") {
        var mine = TASKS.filter(function (t) { return t.who === who.value; });
        var done = mine.filter(function (t) { return t.st === "done"; }).length;
        html += '<p class="tr-sum"><strong>' + who.value + "</strong>, you have " + mine.length + " tasks this sprint. " + done + " done.</p>";
        html += '<ul class="tr-list">' + mine.map(function (t, i) {
          return '<li class="tr-task" style="--k:' + i + '"><div><strong>' + t.t + '</strong><span class="muted small">' + t.p + " &middot; due " + t.due + "</span>" +
            (t.why ? '<span class="tr-why">' + t.why + "</span>" : "") + "</div>" + badge(t.st) + "</li>";
        }).join("") + "</ul>";
      } else {
        html += '<div class="tr-projects">' + PROJECTS.map(function (pr, i) {
          var ts = TASKS.filter(function (t) { return t.p === pr.p; });
          var done = ts.filter(function (t) { return t.st === "done"; }).length;
          var pct = Math.round(done / ts.length * 100);
          var causes = ts.filter(function (t) { return t.why; });
          return '<article class="tr-proj" style="--k:' + i + '"><header><h4>' + pr.p + '</h4><span class="pst pst-' + pr.status + '"><span aria-hidden="true">' + PSTAT[pr.status].ico + "</span>" + PSTAT[pr.status].label + "</span></header>" +
            '<div class="tr-prog" role="img" aria-label="' + done + " of " + ts.length + ' tasks done"><span style="--w:' + pct + '%"></span></div>' +
            '<p class="small muted">' + done + " of " + ts.length + " tasks done &middot; " + pr.next + "</p>" +
            (causes.length ? '<div class="tr-causes"><strong>Cause of delay</strong><ul>' + causes.map(function (c) { return "<li><em>" + c.t + ":</em> " + c.why + "</li>"; }).join("") + "</ul></div>"
              : '<p class="tr-none small">No delays.</p>') +
            "</article>";
        }).join("") + "</div>";
      }
      body.innerHTML = html;
      body.classList.remove("swap");
      void body.offsetWidth;
      body.classList.add("swap");
    }

    seg.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        view = b.getAttribute("data-view");
        seg.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
        render();
      });
    });
    who.addEventListener("change", render);
    render();
  }

  /* ---------- 4. Quality calculator ---------- */
  function initCalc() {
    var b = document.getElementById("c-before"), a = document.getElementById("c-after"), p = document.getElementById("c-points");
    if (!b || !a || !p) return;
    var outD = document.getElementById("c-density"), outE = document.getElementById("c-escape");
    var meter = document.getElementById("c-meter"), note = document.getElementById("c-note");
    function num(i, min) { var v = parseInt(i.value, 10); return isNaN(v) ? min : Math.max(min, v); }
    function bump(n) { n.classList.remove("bump"); void n.offsetWidth; n.classList.add("bump"); }
    function calc() {
      var before = num(b, 0), after = num(a, 0), pts = num(p, 1), all = before + after;
      var density = all / pts;
      var escape = all ? after / all : 0;
      outD.textContent = density.toFixed(2);
      outE.textContent = Math.round(escape * 100) + "%";
      bump(outD); bump(outE);
      meter.style.setProperty("--w", Math.min(100, escape * 100) + "%");
      note.textContent = all === 0
        ? "No bugs found at all. Worth asking whether enough was tested."
        : after === 0
          ? "Every bug was caught before release. That's the goal."
          : "Lower is better. " + after + " of " + all + " bugs reached users, so I'd look at what testing missed.";
    }
    [b, a, p].forEach(function (i) { i.addEventListener("input", calc); });
    calc();
  }

  /* ---------- 5. Risk matrix ---------- */
  var LV = ["Low", "Medium", "High"];
  var RISK_EX = {
    "2-2": "A payment is taken twice when the user taps Transfer twice.",
    "2-1": "Users can't finish sign-up when the ID check service is slow.",
    "2-0": "Data is lost if two admins edit the same record at the same second.",
    "1-2": "Every long form times out and loses what the user typed.",
    "1-1": "The export button is hard to find.",
    "1-0": "Amounts show in the wrong format for a rarely used currency.",
    "0-2": "A typo on the receipt screen.",
    "0-1": "Placeholder text shows on a settings page.",
    "0-0": "An icon is slightly misaligned on one old phone."
  };
  function initRisk() {
    var grid = document.getElementById("risk-grid"), out = document.getElementById("risk-out");
    if (!grid || !out) return;
    var cells = [];
    // rows: impact High -> Low; columns: likelihood Low -> High
    for (var imp = 2; imp >= 0; imp--) {
      for (var lik = 0; lik <= 2; lik++) {
        var score = (imp + 1) * (lik + 1);
        var level = score >= 6 ? "p1" : score >= 3 ? "p2" : "p3";
        var c = el("button", "risk-cell " + level, '<span>' + (level === "p1" ? "P1" : level === "p2" ? "P2" : "P3") + "</span>");
        c.type = "button";
        c.setAttribute("role", "gridcell");
        c.setAttribute("aria-label", "Impact " + LV[imp] + ", likelihood " + LV[lik] + ", priority " + level.toUpperCase());
        c.dataset.imp = imp; c.dataset.lik = lik; c.dataset.level = level;
        c.addEventListener("click", function () { pick(this); });
        grid.appendChild(c);
        cells.push(c);
      }
    }
    var WHAT = { p1: "Fix before release. It blocks sign-off.", p2: "Fix this sprint, or agree a workaround.", p3: "Log it and fix when there's room." };
    function pick(c) {
      cells.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      var imp = +c.dataset.imp, lik = +c.dataset.lik, lv = c.dataset.level;
      out.innerHTML = '<span class="pst pst-' + (lv === "p1" ? "bad" : lv === "p2" ? "risk" : "ok") + '"><span aria-hidden="true">' + (lv === "p3" ? "&#10003;" : "!") + "</span>" + lv.toUpperCase() + "</span>" +
        "<p><strong>" + LV[imp] + " impact, " + LV[lik].toLowerCase() + " likelihood.</strong> " + WHAT[lv] + "</p>" +
        '<p class="muted small"><em>Example:</em> ' + RISK_EX[imp + "-" + lik] + "</p>";
      out.classList.remove("swap"); void out.offsetWidth; out.classList.add("swap");
    }
    pick(cells[2]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initLifecycle();
    initBurndown();
    initTracker();
    initCalc();
    initRisk();
  });
})();

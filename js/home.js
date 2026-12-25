/* Home page: the interactive "Where PM and QA merge" track. */
(function () {
  var STAGES = [
    {
      id: "plan", name: "Plan", x: 125,
      pm: [
        "Run sprint planning so priorities are set before the work starts.",
        "Take every project through design and approval with product owners and management before development.",
        "Lead product research and competitive analysis that shapes each product before it's built."
      ],
      qa: [
        "Agree acceptance criteria before development, as part of the definition of done.",
        "Write a test case for every requirement.",
        "Review user flows with the designer at wireframe stage, catching design problems before the build."
      ],
      meet: "Everyone agrees what \u201cfinished\u201d means before a line of code is written.",
      fact: "Roughly halved customer-reported bugs at Loopscribe by making acceptance criteria part of the definition of done."
    },
    {
      id: "build", name: "Build", x: 375,
      pm: [
        "Lead daily standups so every blocker has an owner before the day starts.",
        "Keep project trackers that show each developer their own work and give management an accurate status, including the cause of any delay.",
        "Use AI as an assistant for first drafts of FRDs, PRDs and task breakdowns. The thinking, the final call and the sign-off stay with me."
      ],
      qa: [
        "Use AI as an assistant to speed up first drafts of test cases and Playwright scripts, and as a second pair of eyes on acceptance criteria. I review and refine everything before it's used.",
        "Verify API endpoints against their documented contracts before merge, using Postman and Swagger.",
        "Run exploratory testing to uncover edge cases."
      ],
      meet: "Problems surface while they're still cheap to fix, not after release.",
      fact: "Verified 130 API endpoints against their documented contracts before merge at Lectie."
    },
    {
      id: "test", name: "Test", x: 625,
      pm: [
        "Track defect density, defect escape rate and burndown to forecast delivery and flag risk early.",
        "Lead defect triage with developers, so every report has reproduction steps and a clear owner.",
        "Prioritise findings with a risk matrix."
      ],
      qa: [
        "Run functional, regression, integration, API and exploratory tests on web and mobile.",
        "Test failure and reversal paths in payments, not only successful transactions.",
        "Test AI features (quizzes, chatbot, onboarding), including when the AI gives wrong answers."
      ],
      meet: "Quality numbers become delivery numbers: risk is visible in the plan, not hidden in a bug list.",
      fact: "Caught 19 critical payment defects before production, across 650+ test cases on 7 products at SoftGEM."
    },
    {
      id: "ship", name: "Ship", x: 875,
      pm: [
        "Send a weekly delivery report: what shipped, what slipped and why.",
        "Host a weekly demo of working software instead of status updates.",
        "Keep management and clients updated with clear, honest progress they can act on."
      ],
      qa: [
        "Run full regression before every release.",
        "Facilitate user acceptance testing with clients to secure sign-off.",
        "Follow each defect through to its fix."
      ],
      meet: "What ships is what was agreed, and it actually works.",
      fact: "About 30% fewer post-release defects at SoftGEM by requiring a test case behind every requirement."
    }
  ];

  var section = document.getElementById("merge");
  if (!section) return;
  var stagesEl = document.getElementById("stages");
  var panel = document.getElementById("stage-panel");
  var rect = document.getElementById("progress-rect");
  var shipped = document.getElementById("shipped");
  var runBtn = document.getElementById("run-sprint");
  var lensBtns = section.querySelectorAll(".lens button");

  var current = 0;
  var reached = -1; // furthest stage ticked
  var timer = null;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  stagesEl.innerHTML = STAGES.map(function (s, i) {
    return '<button type="button" role="tab" class="stage" id="stage-' + s.id + '" data-i="' + i + '"' +
      ' aria-controls="stage-panel" aria-selected="false" tabindex="-1">' +
      '<span class="node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg></span>' +
      '<span class="stage-name">' + esc(s.name) + '</span>' +
      '<span class="stage-step">Step ' + (i + 1) + ' of 4</span>' +
      '</button>';
  }).join("");
  var stageBtns = stagesEl.querySelectorAll(".stage");

  function list(items) {
    return "<ul>" + items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }

  function render() {
    var s = STAGES[current];
    stageBtns.forEach(function (b, i) {
      var on = i === current;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle("done", i <= reached);
      b.classList.toggle("active", on);
    });
    panel.setAttribute("aria-labelledby", "stage-" + s.id);
    panel.innerHTML =
      '<div class="side side-pm"><h3><span class="dot"></span>As project manager</h3>' + list(s.pm) + '</div>' +
      '<div class="side side-meet"><h3>Where they meet</h3><p class="meet">' + esc(s.meet) + '</p>' +
      '<p class="fact">' + esc(s.fact) + '</p></div>' +
      '<div class="side side-qa"><h3><span class="dot"></span>As QA engineer</h3>' + list(s.qa) + '</div>';
    var x = reached < 0 ? 0 : (reached === STAGES.length - 1 ? 1000 : STAGES[reached].x);
    rect.setAttribute("width", x);
    rect.style.width = x + "px";
    var done = reached === STAGES.length - 1;
    shipped.hidden = !done;
    section.classList.toggle("is-shipped", done);
  }

  function go(i, focus) {
    current = i;
    if (i > reached) reached = i;
    render();
    if (focus) stageBtns[i].focus();
  }

  function stopRun() {
    if (timer) { clearTimeout(timer); timer = null; }
    runBtn.querySelector("span").textContent = "Run the sprint";
    runBtn.setAttribute("aria-pressed", "false");
  }

  stageBtns.forEach(function (b) {
    b.addEventListener("click", function () { stopRun(); go(+b.dataset.i); });
    b.addEventListener("keydown", function (e) {
      var i = +b.dataset.i, n = null;
      if (e.key === "ArrowRight") n = (i + 1) % STAGES.length;
      if (e.key === "ArrowLeft") n = (i - 1 + STAGES.length) % STAGES.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = STAGES.length - 1;
      if (n !== null) { e.preventDefault(); stopRun(); go(n, true); }
    });
  });

  runBtn.addEventListener("click", function () {
    if (timer) { stopRun(); return; }
    reached = -1;
    runBtn.querySelector("span").textContent = "Pause";
    runBtn.setAttribute("aria-pressed", "true");
    var i = 0;
    (function step() {
      go(i);
      i++;
      if (i < STAGES.length) timer = setTimeout(step, reduceMotion ? 2600 : 2200);
      else { timer = null; stopRun(); }
    })();
  });

  lensBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      section.setAttribute("data-lens", b.dataset.lens);
      lensBtns.forEach(function (o) { o.setAttribute("aria-checked", String(o === b)); });
    });
  });

  go(0);
})();

/* Acceptance criteria & UAT page: tickable criteria per feature, and a UAT sign-off checklist.
   Ticks are kept in this browser (localStorage) so they survive a reload. */
(function () {
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------------- Acceptance criteria ---------------- */
  var FEATURES = [
    {
      id: "transfer", name: "Wallet transfer",
      story: { as: "a wallet user", want: "to send money to another wallet", so: "I can pay people instantly" },
      ac: [
        { id: "AC-1", g: "I have enough balance", w: "I send an amount to a valid wallet", t: "both balances update and both histories show the transfer", tc: "TC-01" },
        { id: "AC-2", g: "my balance is lower than the amount", w: "I try to send it", t: "I see an \u2018insufficient balance\u2019 message and no money moves", tc: "TC-02" },
        { id: "AC-3", g: "a transfer fails at the payment provider", w: "the reversal completes", t: "my balance is restored and a reversal entry is shown" },
        { id: "AC-4", g: "the network is slow", w: "I tap Transfer twice", t: "only one transfer is made and one amount is deducted" }
      ]
    },
    {
      id: "kyc", name: "Identity verification (KYC)",
      story: { as: "a new customer", want: "to verify my identity in the app", so: "I can start using my wallet" },
      ac: [
        { id: "AC-1", g: "I haven't passed verification", w: "I try to fund my wallet or send money", t: "I'm blocked with a message that verification is pending", tc: "TC-03" },
        { id: "AC-2", g: "I upload a blurry ID document", w: "it's checked", t: "it's rejected with guidance on retaking the photo", tc: "TC-04" },
        { id: "AC-3", g: "my verification is approved", w: "I open the app", t: "funding and sending are unlocked", tc: null }
      ]
    },
    {
      id: "approvals", name: "Multi-level approval",
      story: { as: "a finance manager", want: "large requests to need a second approver", so: "no single person can approve high-value spending" },
      ac: [
        { id: "AC-1", g: "a request is above the approval limit", w: "the first approver approves it", t: "it moves to a second approver and isn't completed yet", tc: "TC-05" },
        { id: "AC-2", g: "I submitted a request", w: "I try to approve it myself", t: "approval is blocked with a clear message", tc: "TC-06" },
        { id: "AC-3", g: "an approver rejects a request", w: "the requester opens it", t: "they can see who rejected it and why", tc: null }
      ]
    },
    {
      id: "quiz", name: "AI quiz generator",
      story: { as: "a medical student", want: "to generate a quiz on a topic", so: "I can test what I've learned" },
      ac: [
        { id: "AC-1", g: "I set the quiz length", w: "the value is outside 1\u201350", t: "I see an error and no quiz is created", tc: "TC-08" },
        { id: "AC-2", g: "a quiz has been generated", w: "I review the questions", t: "each question has exactly one correct answer", tc: "TC-10" },
        { id: "AC-3", g: "I ask the study chatbot something off-topic", w: "it replies", t: "it says it can't help rather than inventing an answer", tc: "TC-09" }
      ]
    }
  ];

  var AC_KEY = "jo-ac-ticks";
  var acTicks = load(AC_KEY);
  var picker = document.getElementById("feature-picker");
  var card = document.getElementById("ac-card");
  var current = FEATURES[0].id;

  function renderFeature() {
    var f = FEATURES.filter(function (x) { return x.id === current; })[0];
    var done = f.ac.filter(function (a) { return acTicks[f.id + ":" + a.id]; }).length;
    var all = done === f.ac.length;
    card.innerHTML =
      '<div class="ac-head"><div><h3>' + esc(f.name) + '</h3>' +
      '<p class="story"><span>As</span> ' + esc(f.story.as) + ', <span>I want</span> ' + esc(f.story.want) + ', <span>so that</span> ' + esc(f.story.so) + '.</p></div>' +
      '<div class="ac-progress"><span class="ac-done' + (all ? " all" : "") + '">' + (all ? "Meets the definition of done \u00b7 ready for UAT" : done + " of " + f.ac.length + " criteria met") + '</span>' +
      '<div class="progress small" aria-hidden="true"><span style="width:' + Math.round(done / f.ac.length * 100) + '%"></span></div>' +
      (done ? '<button type="button" class="link-btn" id="ac-clear">Clear ticks</button>' : "") + '</div></div>' +
      '<ul class="ac-list">' + f.ac.map(function (a) {
        var key = f.id + ":" + a.id, on = !!acTicks[key], inputId = "ac-" + f.id + "-" + a.id;
        return '<li class="ac-item' + (on ? " ticked" : "") + '">' +
          '<input type="checkbox" id="' + inputId + '" data-key="' + key + '"' + (on ? " checked" : "") + '>' +
          '<label for="' + inputId + '"><span class="ac-id">' + esc(a.id) + '</span>' +
          '<span class="gwt"><span class="kw">Given</span> ' + esc(a.g) + ', <span class="kw">when</span> ' + esc(a.w) + ', <span class="kw">then</span> ' + esc(a.t) + '.</span></label>' +
          (a.tc ? '<a class="tc-link" href="#test-cases" title="Go to this test case in the library">' + esc(a.tc) + '</a>' : '<span class="tc-link none" title="Checked during UAT">UAT</span>') +
          "</li>";
      }).join("") + "</ul>";

    var clear = document.getElementById("ac-clear");
    if (clear) clear.addEventListener("click", function () {
      f.ac.forEach(function (a) { delete acTicks[f.id + ":" + a.id]; });
      save(AC_KEY, acTicks);
      renderFeature();
      var first = card.querySelector('input[type="checkbox"]');
      if (first) first.focus();
    });

    card.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      cb.addEventListener("change", function () {
        if (cb.checked) acTicks[cb.dataset.key] = true; else delete acTicks[cb.dataset.key];
        save(AC_KEY, acTicks);
        renderFeature();
        var again = document.getElementById(cb.id);
        if (again) {
          again.focus();
          // Celebrate only the item just ticked, not every re-render
          if (cb.checked) {
            again.closest(".ac-item").classList.add("just");
            var doneEl = card.querySelector(".ac-done.all");
            if (doneEl) doneEl.classList.add("pop");
          }
        }
      });
    });
  }

  function selectFeature(id, focus) {
    current = id;
    picker.querySelectorAll("button").forEach(function (b) {
      var on = b.dataset.id === id;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    renderFeature();
  }

  if (picker && card) {
    picker.innerHTML = FEATURES.map(function (f) {
      return '<button type="button" role="radio" data-id="' + f.id + '" aria-checked="false" tabindex="-1">' + esc(f.name) + "</button>";
    }).join("");
    picker.querySelectorAll("button").forEach(function (b, i) {
      b.addEventListener("click", function () { selectFeature(b.dataset.id); });
      b.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % FEATURES.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + FEATURES.length) % FEATURES.length;
        if (n !== null) { e.preventDefault(); selectFeature(FEATURES[n].id, true); }
      });
    });
    selectFeature(current);
  }

  /* ---------------- UAT checklist ---------------- */
  var UAT = [
    { id: "before", name: "Before the session", items: [
      { id: "env", t: "Test environment ready, with the release build deployed" },
      { id: "data", t: "Test accounts and test data prepared (no real customer data)" },
      { id: "scripts", t: "UAT scenarios written from the acceptance criteria and shared with the client" }
    ]},
    { id: "during", name: "During the session", items: [
      { id: "walk", t: "Critical user journeys walked through first" },
      { id: "run", t: "Client runs each scenario themselves" },
      { id: "log", t: "Every issue logged with steps, severity and priority" },
      { id: "triage", t: "Issues triaged with developers, each with an owner and a fix date" }
    ]},
    { id: "signoff", name: "Sign-off", items: [
      { id: "fixed", t: "All critical and major defects fixed and re-tested" },
      { id: "minor", t: "Any open minor defects agreed with the client, with dates" },
      { id: "regress", t: "Regression run on the final build" },
      { id: "signed", t: "Client signs off the release in writing" }
    ]}
  ];
  var UAT_KEY = "jo-uat-ticks";
  var uatTicks = load(UAT_KEY);
  var groupsEl = document.getElementById("uat-groups");
  var fill = document.getElementById("uat-fill");
  var bar = document.getElementById("uat-bar");
  var count = document.getElementById("uat-count");
  var state = document.getElementById("uat-state");
  var reset = document.getElementById("uat-reset");
  var total = UAT.reduce(function (n, g) { return n + g.items.length; }, 0);

  function updateUat() {
    var done = 0;
    UAT.forEach(function (g) { g.items.forEach(function (it) { if (uatTicks[g.id + ":" + it.id]) done++; }); });
    var pct = Math.round(done / total * 100);
    fill.style.width = pct + "%";
    bar.setAttribute("aria-valuenow", String(pct));
    count.textContent = done + " of " + total + " done";
    var signedOff = !!uatTicks["signoff:signed"] && done === total;
    state.textContent = done === 0 ? "Not started" : (signedOff ? "Signed off, ready to release" : "In progress");
    state.className = done === 0 ? "" : (signedOff ? "ok" : "wip");
    groupsEl.querySelectorAll(".uat-group").forEach(function (el) {
      var g = UAT.filter(function (x) { return x.id === el.dataset.id; })[0];
      var n = g.items.filter(function (it) { return uatTicks[g.id + ":" + it.id]; }).length;
      el.querySelector(".g-count").textContent = n + "/" + g.items.length;
      el.classList.toggle("complete", n === g.items.length);
    });
  }

  if (groupsEl) {
    groupsEl.innerHTML = UAT.map(function (g, gi) {
      return '<section class="card uat-group" data-id="' + g.id + '"><h3><span class="g-num">' + (gi + 1) + "</span>" + esc(g.name) + '<span class="g-count"></span></h3><ul class="check-list">' +
        g.items.map(function (it) {
          var key = g.id + ":" + it.id, id = "uat-" + g.id + "-" + it.id;
          return '<li><input type="checkbox" id="' + id + '" data-key="' + key + '"' + (uatTicks[key] ? " checked" : "") + '><label for="' + id + '">' + esc(it.t) + "</label></li>";
        }).join("") + "</ul></section>";
    }).join("");
    groupsEl.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      cb.addEventListener("change", function () {
        if (cb.checked) uatTicks[cb.dataset.key] = true; else delete uatTicks[cb.dataset.key];
        save(UAT_KEY, uatTicks);
        updateUat();
        var li = cb.closest("li");
        li.classList.remove("just");
        if (cb.checked) { void li.offsetWidth; li.classList.add("just"); }
      });
    });
    reset.addEventListener("click", function () {
      uatTicks = {}; save(UAT_KEY, uatTicks);
      groupsEl.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.checked = false; });
      updateUat();
    });
    updateUat();
  }
})();

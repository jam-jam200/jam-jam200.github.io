/* QA playbook: company bug report sheet, dev status tracker, and test case library. */
(function () {
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- Bug report sheet ---------------- */
  var STATUSES = ["Open", "In progress", "Fixed", "Retest", "Closed"];

  // Each company: an example bug, plus the fields added there (added: true) and why.
  var SHEETS = {
    softgem: {
      name: "SoftGEM",
      format: "Bug report sheet",
      id: "BUG-01",
      title: "Wallet balance not restored after a failed transfer is reversed",
      fields: [
        { k: "Steps to reproduce", v: ["Log in as a test user with a wallet balance of 10,000.00.", "Transfer 2,500.00 to a second test wallet.", "Force the transfer to fail at the payment provider (test switch).", "Wait for the reversal, then reopen the wallet."] },
        { k: "Expected result", v: "Balance returns to 10,000.00 and a reversal entry appears in the history." },
        { k: "Actual result", v: "Balance stays at 7,500.00. No reversal entry is shown." },
        { k: "Severity", v: "Critical", pill: "sev-critical" },
        { k: "Priority", v: "P1", pill: "pri-1" },
        { k: "Transaction state", v: "Reversed (provider) · Debited (wallet)", added: true, why: "Payment bugs depend on where the money is. Naming the state on both sides tells the developer exactly which path broke." },
        { k: "Evidence", v: "Balance screenshot before and after · API response log", added: true, why: "Proof attached up front means no back-and-forth to reproduce, and a record for triage." },
        { k: "Linked requirement / test case", v: "REQ-01 · found in UAT", added: true, why: "Ties every bug to the requirement and test case behind it, so we can see which requirements are at risk before release." },
        { k: "Environment and device", v: "Staging · Android 14 · app build 2.3.0", added: true, why: "Web, mobile and API were tested in parallel. Knowing where a bug appeared stopped fixes going to the wrong place." },
        { k: "Developer comments", v: "Reversal callback received, but the wallet update was skipped. Fix ready for retest.", added: true, dev: true, why: "Gave developers a space on the report itself, so the cause and the fix stay with the bug, not in chat threads." },
        { k: "Dev status", v: "status", added: true, why: "Shows how far each fix has got (Open → In progress → Fixed → Retest → Closed), so the team and management can see bug-fix progress at a glance." }
      ],
      statusAt: 3
    },
    loopscribe: {
      name: "Loopscribe",
      format: "Bug report sheet",
      id: "BUG-03",
      title: "Quiz generator accepts 0 questions and returns an empty quiz",
      fields: [
        { k: "Steps to reproduce", v: ["Open the quiz generator.", "Set the number of questions to 0.", "Enter a topic and select Generate."] },
        { k: "Expected result", v: "An error asks for a number between 1 and 50." },
        { k: "Actual result", v: "A quiz titled with the topic is created with no questions." },
        { k: "Severity", v: "Major", pill: "sev-major" },
        { k: "Priority", v: "P2", pill: "pri-2" },
        { k: "Acceptance criterion failed", v: "Given a user sets the quiz length, when the value is outside 1–50, then an error is shown and no quiz is created.", added: true, why: "Acceptance criteria were part of the definition of done, so each bug points to the exact criterion it breaks." },
        { k: "Boundary test results", v: "boundary", added: true, why: "I ran boundary tests on inputs and recorded the results in the report, so developers saw the full pattern, not one failing value." },
        { k: "AI input", v: "\u201cGenerate 0 questions on the topic: the cardiac cycle\u201d", added: true, why: "AI bugs can't be reproduced without the exact input, so it's recorded word for word." },
        { k: "AI response", v: "\u201cHere is your quiz on the cardiac cycle:\u201d (no questions follow)", added: true, why: "Shows what the AI actually said, including answers that are wrong or unexpected." },
        { k: "Expected AI behaviour", v: "Ask the user to choose between 1 and 50 questions.", added: true, why: "Makes the right answer explicit, since AI output can't be checked against a single fixed value." }
      ],
      boundary: [
        { v: "0", exp: "Rejected", act: "Accepted", ok: false },
        { v: "1", exp: "Accepted", act: "Accepted", ok: true },
        { v: "50", exp: "Accepted", act: "Accepted", ok: true },
        { v: "51", exp: "Rejected", act: "Rejected", ok: true }
      ]
    },
    "transparency-hub": {
      name: "Transparency Hub",
      format: "GitHub issue",
      id: "#42",
      title: "Pay dues button hidden behind the keyboard on small Android screens",
      fields: [
        { k: "Steps to reproduce", v: ["On a small Android phone, open a chapter's dues page.", "Tap the amount field to edit it.", "Try to reach the Pay dues button."] },
        { k: "Expected result", v: "The page scrolls so the Pay dues button stays reachable above the keyboard." },
        { k: "Actual result", v: "The keyboard covers the button and the page doesn't scroll." },
        { k: "Severity", v: "Major", pill: "sev-major" },
        { k: "Priority", v: "P1", pill: "pri-1" },
        { k: "Labels", v: "labels", added: true, why: "Moving bugs into GitHub Issues put them next to the code. Platform and release labels let developers filter by web or mobile and by release." },
        { k: "Tracked to fix", v: "Linked to the fix and re-tested before the next release", added: true, why: "I followed every issue through to its fix, so fewer bugs reached users with each release." }
      ],
      labels: [{ t: "bug", c: "lb-bug" }, { t: "platform: mobile", c: "lb-mobile" }, { t: "release: next monthly", c: "lb-release" }, { t: "severity: major", c: "lb-sev" }]
    },
    lectie: {
      name: "Lectie",
      format: "Bug report sheet",
      id: "BUG-07",
      title: "Search endpoint returns 500 when the tags filter is an empty list",
      fields: [
        { k: "Steps to reproduce", v: ["Send GET /items with the query tags=[] (empty list).", "Compare the response with the documented API contract."], added: true, req: true, why: "Reproduction steps became required. No steps, no report, which ended the back-and-forth in triage." },
        { k: "Expected result", v: "200 OK with all items, as the API contract says." },
        { k: "Actual result", v: "500 Internal Server Error." },
        { k: "Severity", v: "Major", pill: "sev-major" },
        { k: "Priority", v: "P2", pill: "pri-2" },
        { k: "Owner", v: "Assigned: backend developer on the search team", added: true, why: "Every report had a clear owner, so nothing sat unassigned. Triage went from two days to the same day." },
        { k: "Risk rating", v: "risk", added: true, why: "Findings from fortnightly bug-bashes were ranked with a risk matrix, so the riskiest bugs were fixed first." }
      ],
      risk: { likelihood: "High", impact: "Medium", rating: "High" }
    }
  };
  var ORDER = ["softgem", "loopscribe", "transparency-hub", "lectie"];

  var picker = document.getElementById("sheet-picker");
  var card = document.getElementById("bug-sheet-card");
  var notes = document.getElementById("sheet-notes");
  var statusIndex = {};

  function value(f, key) {
    var s = SHEETS[key];
    if (Array.isArray(f.v)) return "<ol>" + f.v.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
    if (f.pill) return '<span class="pill ' + f.pill + '">' + esc(f.v) + "</span>";
    if (f.v === "status") {
      var at = statusIndex[key];
      return '<div class="status-track" role="group" aria-label="Dev status: ' + esc(STATUSES[at]) + '">' +
        STATUSES.map(function (st, i) {
          var cls = i < at ? "done" : (i === at ? "now" : "");
          return '<button type="button" class="st ' + cls + '" data-i="' + i + '" aria-pressed="' + (i === at) + '">' + esc(st) + "</button>";
        }).join("") + '</div><p class="st-hint">Try it: select a status to move the fix along.</p>';
    }
    if (f.v === "boundary") {
      return '<div class="scroll"><table class="mini-table"><thead><tr><th>Value</th><th>Expected</th><th>Actual</th><th>Result</th></tr></thead><tbody>' +
        s.boundary.map(function (b) {
          return "<tr><td>" + esc(b.v) + "</td><td>" + esc(b.exp) + "</td><td>" + esc(b.act) + '</td><td><span class="res ' + (b.ok ? "pass" : "fail") + '">' + (b.ok ? "Pass" : "Fail") + "</span></td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    if (f.v === "labels") {
      return '<div class="gh-labels">' + s.labels.map(function (l) { return '<span class="gh-label ' + l.c + '">' + esc(l.t) + "</span>"; }).join("") + "</div>";
    }
    if (f.v === "risk") {
      return '<div class="risk"><span>Likelihood <strong>' + esc(s.risk.likelihood) + '</strong></span><span aria-hidden="true">×</span><span>Impact <strong>' + esc(s.risk.impact) + '</strong></span><span aria-hidden="true">=</span><span class="pill sev-critical">' + esc(s.risk.rating) + " risk</span></div>";
    }
    return '<p' + (f.dev ? ' class="dev-comment"' : "") + ">" + esc(f.v) + "</p>";
  }

  function renderSheet(key) {
    var s = SHEETS[key];
    if (statusIndex[key] === undefined) statusIndex[key] = s.statusAt || 0;
    var added = s.fields.filter(function (f) { return f.added; });
    card.innerHTML =
      '<div class="sheet-top"><span class="sheet-format">' + esc(s.format) + '</span><span class="sheet-id">' + esc(s.id) + "</span></div>" +
      '<h3 class="sheet-title">' + esc(s.title) + "</h3>" +
      '<dl class="sheet-fields">' + s.fields.map(function (f, i) {
        return '<div class="sf' + (f.added ? " added" : "") + '"' + (f.added ? ' id="f-' + key + "-" + i + '"' : "") + ">" +
          "<dt>" + esc(f.k) + (f.req ? ' <span class="req">required</span>' : "") + (f.added ? ' <span class="added-tag">Added at ' + esc(s.name) + "</span>" : "") + "</dt>" +
          "<dd>" + value(f, key) + "</dd></div>";
      }).join("") + "</dl>";
    notes.innerHTML =
      '<h3>Why these fields?</h3><p class="muted">' + added.length + " field" + (added.length === 1 ? "" : "s") + " added for " + esc(s.name) + ", on top of the basics I use everywhere: steps, expected and actual results, severity and priority.</p>" +
      '<ol class="why-list">' + added.map(function (f) {
        return '<li><strong>' + esc(f.k) + "</strong><span>" + esc(f.why) + "</span></li>";
      }).join("") + "</ol>";

    card.querySelectorAll(".st").forEach(function (b) {
      b.addEventListener("click", function () {
        statusIndex[key] = +b.dataset.i;
        renderSheet(key);
        var again = card.querySelector('.st[data-i="' + b.dataset.i + '"]');
        if (again) again.focus();
      });
    });
  }

  function selectSheet(key, focus) {
    picker.querySelectorAll("button").forEach(function (b) {
      var on = b.dataset.key === key;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    renderSheet(key);
  }

  if (picker && card) {
    picker.innerHTML = ORDER.map(function (k) {
      return '<button type="button" role="radio" data-key="' + k + '" aria-checked="false" tabindex="-1">' + esc(SHEETS[k].name) + "</button>";
    }).join("");
    picker.querySelectorAll("button").forEach(function (b, i) {
      b.addEventListener("click", function () { selectSheet(b.dataset.key); });
      b.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % ORDER.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + ORDER.length) % ORDER.length;
        if (n !== null) { e.preventDefault(); selectSheet(ORDER[n], true); }
      });
    });
    selectSheet("softgem");

    // "See the X bug report" links in the company stories
    document.querySelectorAll(".story-link[data-company]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        selectSheet(a.dataset.company);
        document.getElementById("bug-sheet").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ---------------- Test case library ---------------- */
  var CASES = [
    { id: "TC-01", title: "Transfer between two wallets updates both balances", area: "Payments", type: "Functional", pri: "High",
      pre: "Two test wallets; sender has enough balance.", steps: ["Send an amount from wallet A to wallet B.", "Check both balances and both histories."], exp: "A goes down and B goes up by the same amount; both histories show the transfer." },
    { id: "TC-02", title: "Transfer is blocked when the balance is too low", area: "Payments", type: "Negative", pri: "High",
      pre: "Sender's balance is lower than the amount.", steps: ["Try to send more than the balance."], exp: "A clear 'insufficient balance' message; no money moves; no pending transaction is left." },
    { id: "TC-03", title: "Unverified user can't transact until KYC is approved", area: "KYC", type: "Functional", pri: "High",
      pre: "New user who has submitted, but not passed, identity checks.", steps: ["Try to fund the wallet.", "Try to send money."], exp: "Both are blocked with a message explaining verification is pending." },
    { id: "TC-04", title: "Blurry ID document upload is rejected with a helpful message", area: "KYC", type: "Negative", pri: "Medium",
      pre: "A blurry test image.", steps: ["Upload the blurry image as an ID document."], exp: "Upload is rejected with guidance on retaking the photo; the user can try again." },
    { id: "TC-05", title: "Request over the approval limit goes to a second approver", area: "Approvals", type: "Functional", pri: "High",
      pre: "Approval limit configured; two approvers set up.", steps: ["Submit a request above the limit.", "Approve it as the first approver."], exp: "It moves to the second approver and isn't completed until both approve." },
    { id: "TC-06", title: "Approver can't approve their own request", area: "Approvals", type: "Negative", pri: "High",
      pre: "User has both requester and approver roles.", steps: ["Submit a request.", "Try to approve it as the same user."], exp: "Approval is blocked with a clear message." },
    { id: "TC-07", title: "API response matches the documented contract", area: "API", type: "Contract", pri: "High",
      pre: "API documentation for the endpoint.", steps: ["Call the endpoint with valid input.", "Compare status code, fields and types with the documentation."], exp: "Status, field names, types and required fields all match the documentation." },
    { id: "TC-08", title: "Quiz length accepts only 1 to 50 questions", area: "AI features", type: "Boundary", pri: "High",
      pre: "Quiz generator available.", steps: ["Try 0, 1, 50 and 51 questions."], exp: "0 and 51 are rejected with an error; 1 and 50 generate a quiz of that length." },
    { id: "TC-09", title: "Chatbot says it doesn't know rather than inventing an answer", area: "AI features", type: "AI behaviour", pri: "High",
      pre: "A question outside the product's topic.", steps: ["Ask the chatbot the off-topic question."], exp: "It says it can't help with that, or points to the right resource, without making up facts." },
    { id: "TC-10", title: "Generated quiz questions have one correct answer each", area: "AI features", type: "AI behaviour", pri: "Medium",
      pre: "A generated quiz.", steps: ["Review each question and its answer options."], exp: "Every question has exactly one correct option, and the marked answer is correct." },
    { id: "TC-11", title: "Session expires after inactivity and needs a fresh login", area: "Security", type: "Negative", pri: "High",
      pre: "Logged-in user; inactivity timeout set.", steps: ["Leave the app idle past the timeout.", "Try any action."], exp: "The user is asked to log in again; no data is shown before that." },
    { id: "TC-12", title: "Transfer button stays reachable when the keyboard is open", area: "Mobile", type: "Usability", pri: "Medium",
      pre: "Small-screen Android device.", steps: ["Open a transfer form.", "Tap into the amount field."], exp: "The form scrolls so the Transfer button can still be reached." },
    { id: "TC-13", title: "Core journeys still pass after a release", area: "Regression", type: "Regression", pri: "Critical",
      pre: "New build deployed to test; automated suite (Playwright) available.", steps: ["Run the automated regression suite.", "Manually check any journey the release touched."], exp: "All critical journeys pass; any failure is logged with severity and priority before sign-off." },
    { id: "TC-14", title: "Bill payment shows a pending state when the provider is slow", area: "Payments", type: "Failure path", pri: "High",
      pre: "Provider delay simulated.", steps: ["Pay a bill.", "Watch the status while the provider is slow."], exp: "Status shows 'pending', not 'failed' or 'paid', and updates when the provider responds." }
  ];

  var list = document.getElementById("tc-list");
  if (!list) return;
  var search = document.getElementById("tc-search");
  var areasEl = document.getElementById("tc-areas");
  var typesEl = document.getElementById("tc-types");
  var countEl = document.getElementById("tc-count");
  var filter = { q: "", area: "All", type: "All" };

  function uniq(key) {
    var seen = {};
    return ["All"].concat(CASES.map(function (c) { return c[key]; }).filter(function (v) { return seen[v] ? false : (seen[v] = true); }));
  }
  function chips(el, label, key, values) {
    el.innerHTML = '<span class="filter-label">' + esc(label) + "</span>" + values.map(function (v) {
      return '<button type="button" class="chip-btn" data-v="' + esc(v) + '" aria-pressed="' + (filter[key] === v) + '">' + esc(v) + "</button>";
    }).join("");
    el.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        filter[key] = b.dataset.v;
        el.querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        renderCases();
      });
    });
  }

  function renderCases() {
    var q = filter.q.trim().toLowerCase();
    var shown = CASES.filter(function (c) {
      if (filter.area !== "All" && c.area !== filter.area) return false;
      if (filter.type !== "All" && c.type !== filter.type) return false;
      if (!q) return true;
      return [c.id, c.title, c.area, c.type, c.pri, c.pre, c.exp].concat(c.steps).join(" ").toLowerCase().indexOf(q) !== -1;
    });
    countEl.textContent = shown.length === CASES.length ? "Showing all " + CASES.length + " example test cases" : "Showing " + shown.length + " of " + CASES.length + " example test cases";
    list.innerHTML = shown.length ? shown.map(function (c) {
      return '<details class="tc">' +
        '<summary><span class="tc-id">' + esc(c.id) + '</span><span class="tc-title">' + esc(c.title) + "</span>" +
        '<span class="tc-meta"><span class="tag">' + esc(c.area) + '</span><span class="tag tag-sand">' + esc(c.type) + '</span><span class="pill pri-' + esc(c.pri.toLowerCase()) + '">' + esc(c.pri) + "</span></span></summary>" +
        '<div class="tc-body"><dl>' +
        "<div><dt>Preconditions</dt><dd>" + esc(c.pre) + "</dd></div>" +
        "<div><dt>Steps</dt><dd><ol>" + c.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></dd></div>" +
        "<div><dt>Expected result</dt><dd>" + esc(c.exp) + "</dd></div>" +
        "</dl></div></details>";
    }).join("") : '<p class="empty">No test cases match. Try another word or clear the filters.</p>';
  }

  chips(areasEl, "Area", "area", uniq("area"));
  chips(typesEl, "Type", "type", uniq("type"));
  search.addEventListener("input", function () { filter.q = search.value; renderCases(); });
  renderCases();

  // Markdown export (Claude viewer): hand over every test case, unfiltered.
  addEventListener("claude:export", function (e) {
    if (e.detail && e.detail.setRows) {
      e.detail.setRows("#tc-list", CASES.map(function (c) {
        return { ID: c.id, Title: c.title, Area: c.area, Type: c.type, Priority: c.pri, Preconditions: c.pre, Steps: c.steps.join(" / "), "Expected result": c.exp };
      }));
    }
  });
})();

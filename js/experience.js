/* Experience page: role durations, the career chart, filters,
   and the timeline line that fills as you scroll. */
(function () {
  var roles = Array.prototype.slice.call(document.querySelectorAll(".role"));
  if (!roles.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var now = new Date();
  var nowY = now.getFullYear(), nowM = now.getMonth() + 1;

  function parse(v) {
    if (!v) return { y: nowY, m: nowM, present: true };
    var p = v.split("-");
    return { y: +p[0], m: +p[1], present: false };
  }
  function monthsBetween(a, b) { return (b.y - a.y) * 12 + (b.m - a.m) + 1; }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function duration(n) {
    var y = Math.floor(n / 12), m = n % 12, out = [];
    if (y) out.push(plural(y, "yr"));
    if (m) out.push(plural(m, "mo"));
    return out.join(" ");
  }
  function label(d) { return d.present ? "Present" : MONTHS[d.m - 1] + " " + d.y; }

  var data = roles.map(function (el) {
    var s = parse(el.dataset.start), e = parse(el.dataset.end);
    var n = monthsBetween(s, e);
    var dur = el.querySelector(".role-dur");
    if (dur) dur.textContent = duration(n);
    return {
      el: el, id: el.id, kind: el.dataset.kind, name: el.dataset.short,
      title: el.querySelector("h3").firstChild.textContent.trim(),
      s: s, e: e, n: n
    };
  });

  /* ---------- Career chart ---------- */
  var axis = document.getElementById("gantt-axis");
  var rowsEl = document.getElementById("gantt-rows");
  var startY = Math.min.apply(null, data.map(function (d) { return d.s.y; }));
  var endY = nowY;
  var total = (endY - startY + 1) * 12;
  function pos(d) { return ((d.y - startY) * 12 + (d.m - 1)) / total * 100; }

  if (axis && rowsEl) {
    var years = "";
    for (var y = startY; y <= endY; y++) {
      years += '<span style="left:' + ((y - startY) * 12 / total * 100) + '%">' + y + "</span>";
    }
    axis.innerHTML = years;

    var nowPct = ((nowY - startY) * 12 + nowM) / total * 100;
    var chrono = data.slice().sort(function (a, b) { return pos(a.s) - pos(b.s); });
    rowsEl.innerHTML =
      '<div class="gantt-grid" aria-hidden="true">' + Array.apply(null, Array(endY - startY + 1)).map(function (_, i) {
        return '<span style="left:' + (i * 12 / total * 100) + '%"></span>';
      }).join("") + '<span class="gantt-now" style="left:' + nowPct + '%"><em>Now</em></span></div>' +
      chrono.map(function (d, i) {
        var left = pos(d.s), width = d.n / total * 100;
        var when = label(d.s) + " \u2013 " + label(d.e);
        var tipSide = left + width / 2 > 62 ? " tip-right" : (left + width / 2 < 22 ? " tip-left" : "");
        return '<div class="g-row" data-kind="' + d.kind + '">' +
          '<span class="g-name">' + d.name + "</span>" +
          '<div class="g-track">' +
          '<button type="button" class="g-bar kind-' + d.kind + tipSide + '" data-target="' + d.id + '" style="left:' + left + "%;width:" + width + "%;--i:" + i + '"' +
          ' aria-label="' + d.name + ", " + d.title + ", " + when + '. Show details.">' +
          '<span class="g-tip" aria-hidden="true"><strong>' + d.title + "</strong>" + d.name + " \u00b7 " + when + "</span>" +
          "</button></div></div>";
      }).join("");

    rowsEl.querySelectorAll(".g-bar").forEach(function (bar) {
      var card = document.getElementById(bar.dataset.target);
      bar.addEventListener("click", function () {
        card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        card.classList.remove("flash");
        void card.offsetWidth;
        card.classList.add("flash");
      });
      bar.addEventListener("mouseenter", function () { card.classList.add("linked"); });
      bar.addEventListener("mouseleave", function () { card.classList.remove("linked"); });
      card.addEventListener("mouseenter", function () { bar.classList.add("linked"); });
      card.addEventListener("mouseleave", function () { bar.classList.remove("linked"); });
    });
  }

  /* ---------- Filters ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".xp-filters .chip-btn"));
  function matches(kind, f) {
    return f === "all" || kind === f || (kind === "both" && (f === "pm" || f === "qa"));
  }
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      data.forEach(function (d) { d.el.classList.toggle("dim", !matches(d.kind, f)); });
      if (rowsEl) rowsEl.querySelectorAll(".g-row").forEach(function (r) {
        r.classList.toggle("dim", !matches(r.dataset.kind, f));
      });
    });
  });

  /* ---------- Timeline line fills as you scroll ---------- */
  var tl = document.getElementById("xp-timeline");
  var fill = document.getElementById("xp-line-fill");
  if (!tl || !fill) return;
  if (reduce) {
    fill.style.height = "100%";
    roles.forEach(function (r) { r.classList.add("reached"); });
    return;
  }
  var ticking = false;
  function update() {
    ticking = false;
    var line = window.innerHeight * 0.6;
    var r = tl.getBoundingClientRect();
    var h = Math.max(0, Math.min(r.height, line - r.top));
    fill.style.height = h + "px";
    roles.forEach(function (el) {
      var dot = el.querySelector(".role-dot");
      el.classList.toggle("reached", dot.getBoundingClientRect().top < line);
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();

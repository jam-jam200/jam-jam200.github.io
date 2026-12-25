/* Contact page: copy buttons, Lagos clock and a working-hours overlap picker. */
(function () {
  "use strict";
  var LAGOS = "Africa/Lagos";
  var ZONES = [
    { id: "Europe/London", label: "UK" },
    { id: "Europe/Berlin", label: "EU (Central)" },
    { id: "America/New_York", label: "US East" },
    { id: "America/Los_Angeles", label: "US West" }
  ];

  // minutes east of UTC for a zone at a given moment
  function offset(zone, date) {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(date);
    var m = {};
    parts.forEach(function (p) { m[p.type] = p.value; });
    var asUTC = Date.UTC(+m.year, +m.month - 1, +m.day, +m.hour % 24, +m.minute);
    return Math.round((asUTC - Math.floor(date.getTime() / 60000) * 60000) / 60000);
  }
  function fmt(mins) {
    mins = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(mins / 60), mm = mins % 60;
    var ap = h < 12 ? "am" : "pm", h12 = h % 12 || 12;
    return h12 + (mm ? ":" + String(mm).padStart(2, "0") : "") + ap;
  }

  function initCopy() {
    document.querySelectorAll(".copy-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var text = b.getAttribute("data-copy");
        function done() {
          b.textContent = "Copied ✓";
          b.classList.add("copied");
          setTimeout(function () { b.textContent = "Copy"; b.classList.remove("copied"); }, 1800);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
        } else { fallback(text); done(); }
      });
    });
    function fallback(t) {
      var ta = document.createElement("textarea");
      ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      ta.remove();
    }
  }

  function initTime() {
    var clock = document.getElementById("tz-clock"), dateEl = document.getElementById("tz-date");
    var seg = document.getElementById("tz-seg"), sentence = document.getElementById("tz-sentence");
    var win = document.getElementById("tz-window"), nowMark = document.getElementById("tz-nowmark");
    if (!clock || !seg) return;
    var current = ZONES[0];

    ZONES.forEach(function (z, i) {
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "radio"); b.textContent = z.label;
      b.setAttribute("aria-checked", String(i === 0));
      b.addEventListener("click", function () {
        current = z;
        seg.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
        render();
      });
      seg.appendChild(b);
    });

    function lagosMinutes(now) {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: LAGOS, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now).split(":");
      return (+p[0]) * 60 + (+p[1]);
    }

    function render() {
      var now = new Date();
      var diff = offset(LAGOS, now) - offset(current.id, now); // Lagos minus theirs
      var start = 9 * 60 + diff, end = 17 * 60 + diff;
      var gap = diff / 60;
      var rel = gap === 0 ? "the same time as" : Math.abs(gap) + (Math.abs(gap) === 1 ? " hour " : " hours ") + (gap > 0 ? "ahead of" : "behind");
      sentence.innerHTML = "Lagos is <strong>" + rel + "</strong> the " + current.label + " right now. A 9am&ndash;5pm day there is <strong>" + fmt(start) + "&ndash;" + fmt(end) + "</strong> in Lagos.";
      var s = ((start % 1440) + 1440) % 1440;
      win.style.left = (s / 1440 * 100) + "%";
      var w2 = document.getElementById("tz-window2");
      if (!w2) { w2 = document.createElement("span"); w2.id = "tz-window2"; w2.className = "tz-window"; win.parentNode.insertBefore(w2, win.nextSibling); }
      var over = s + 480 - 1440;
      win.style.width = (Math.min(480, 1440 - s) / 1440 * 100) + "%";
      w2.style.left = "0%";
      w2.style.width = (Math.max(0, over) / 1440 * 100) + "%";
      w2.hidden = over <= 0;
      nowMark.style.left = (lagosMinutes(now) / 1440 * 100) + "%";
    }

    function tick() {
      var now = new Date();
      clock.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: LAGOS, hour: "numeric", minute: "2-digit", hour12: true }).format(now).replace(" ", "\u202f");
      dateEl.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: LAGOS, weekday: "long", day: "numeric", month: "long" }).format(now) + " · WAT (UTC+1)";
      render();
    }
    tick();
    setInterval(tick, 30000);
  }

  document.addEventListener("DOMContentLoaded", function () { initCopy(); initTime(); });
})();

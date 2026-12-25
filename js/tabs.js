/* Accessible tabs. Works on any [role=tablist] whose tabs point to panels via aria-controls.
   The selected tab follows the page's #hash, so a tab can be linked to directly. */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[role="tablist"].tabs').forEach(function (list) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });

      function select(i, opts) {
        opts = opts || {};
        tabs.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          panels[j].hidden = !on;
        });
        if (opts.focus) tabs[i].focus();
        if (opts.scroll) tabs[i].scrollIntoView({ block: "nearest", inline: "nearest" });
        if (opts.updateHash) {
          try { history.replaceState(null, "", "#" + panels[i].id); } catch (e) {}
        }
      }

      function fromHash() {
        var id = (location.hash || "").slice(1);
        var i = panels.findIndex(function (p) { return p.id === id; });
        return i;
      }

      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { select(i, { updateHash: true }); });
        t.addEventListener("keydown", function (e) {
          var n = null;
          if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
          if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
          if (e.key === "Home") n = 0;
          if (e.key === "End") n = tabs.length - 1;
          if (n !== null) { e.preventDefault(); select(n, { focus: true, scroll: true, updateHash: true }); }
        });
      });

      window.addEventListener("hashchange", function () {
        var i = fromHash();
        if (i >= 0) select(i, { scroll: true });
      });

      var start = fromHash();
      select(start >= 0 ? start : 0, { scroll: start >= 0 });
      list.classList.add("tabs-ready");
    });
  });
})();

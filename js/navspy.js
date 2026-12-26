/* One-page navigation: highlights the menu item for the section on screen,
   and closes the mobile menu after a link is tapped. */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.querySelector(".site-nav");
    if (!nav) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var sections = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var header = document.querySelector(".site-header");
    var menuBtn = document.querySelector(".menu-toggle");

    links.forEach(function (a) {
      a.addEventListener("click", function () {
        if (nav.classList.contains("open")) {
          nav.classList.remove("open");
          if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
        }
      });
    });

    var current = -2;
    function update() {
      ticking = false;
      var line = (header ? header.offsetHeight : 0) + window.innerHeight * 0.3;
      var idx = -1;
      sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) idx = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) idx = sections.length - 1;
      if (idx === current) return;
      current = idx;
      links.forEach(function (a, i) {
        if (i === idx) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    var ticking = false;
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  });
})();

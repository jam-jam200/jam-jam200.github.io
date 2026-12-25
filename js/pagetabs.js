/* In-page tab bar: sticks under the header, highlights the section you're reading,
   and slides the active tab into view on small screens. */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var bar = document.querySelector(".page-tabs");
    if (!bar) return;
    var links = Array.prototype.slice.call(bar.querySelectorAll("a[href^='#']"));
    var sections = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var header = document.querySelector(".site-header");
    var current = -1;

    function offset() { return (header ? header.offsetHeight : 0) + bar.offsetHeight + 24; }
    document.documentElement.style.setProperty("--tabs-offset", offset() + "px");

    function setActive(i) {
      if (i === current) return;
      current = i;
      links.forEach(function (a, j) {
        if (j === i) { a.setAttribute("aria-current", "true"); } else { a.removeAttribute("aria-current"); }
      });
      if (i >= 0) {
        var a = links[i], inner = a.parentElement;
        var left = a.offsetLeft - (inner.clientWidth - a.offsetWidth) / 2;
        inner.scrollTo({ left: left, behavior: "smooth" });
      }
    }

    var ticking = false;
    function update() {
      ticking = false;
      var line = offset() + 40, idx = -1;
      sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) idx = i; });
      // At the very bottom, the last section is the one being read
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) idx = sections.length - 1;
      setActive(idx);
      bar.classList.toggle("stuck", bar.getBoundingClientRect().top <= (header ? header.offsetHeight : 0) + 1);
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", function () {
      document.documentElement.style.setProperty("--tabs-offset", offset() + "px");
      update();
    });
    update();
  });
})();

/* Gentle motion: scroll progress bar, header shadow, reveal on scroll,
   words that light up as you read, counting stats and a photo tilt.
   Everything is skipped for people who ask for reduced motion. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", function () {
    var header = document.querySelector(".site-header");

    // Scroll progress bar (blue into sand, like the two lanes)
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    // Split manifesto paragraphs into words so they can light up one by one
    var litParas = Array.prototype.slice.call(document.querySelectorAll(".scroll-lit"));
    litParas.forEach(function (p) { splitWords(p); });
    var words = Array.prototype.slice.call(document.querySelectorAll(".scroll-lit .w"));

    if (reduce) {
      words.forEach(function (w) { w.classList.add("lit"); });
    } else {
      root.classList.add("motion");
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = window.scrollY;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
        if (header) header.classList.toggle("scrolled", y > 8);
        if (!reduce) lightWords();
      });
    }

    // A word lights up once it rises above ~70% of the screen height
    function lightWords() {
      var line = window.innerHeight * 0.7;
      for (var i = 0; i < words.length; i++) {
        var top = words[i].getBoundingClientRect().top;
        words[i].classList.toggle("lit", top < line);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    // Reveal on scroll
    var revealEls = document.querySelectorAll("[data-reveal]");
    var counters = document.querySelectorAll("[data-count]");
    if (reduce || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });

      // Count the stats up the first time they appear
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          countUp(e.target);
          co.unobserve(e.target);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { co.observe(el); });
    }

    // Photo tilt on hover (mouse and pen only)
    var tilt = document.querySelector("[data-tilt]");
    if (tilt && !reduce && window.matchMedia("(hover: hover)").matches) {
      tilt.addEventListener("pointermove", function (e) {
        var r = tilt.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        tilt.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
        tilt.style.setProperty("--sx", (x * -16).toFixed(1) + "px");
        tilt.style.setProperty("--sy", (y * -16).toFixed(1) + "px");
      });
      tilt.addEventListener("pointerleave", function () {
        ["--rx", "--ry", "--sx", "--sy"].forEach(function (v) { tilt.style.removeProperty(v); });
      });
    }
  });

  function splitWords(el) {
    var nodes = Array.prototype.slice.call(el.childNodes);
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement("span");
          s.className = "w";
          s.textContent = part;
          frag.appendChild(s);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        splitWords(node);
      }
    });
  }

  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var pre = el.getAttribute("data-prefix") || "";
    var suf = el.getAttribute("data-suffix") || "";
    var start = null, dur = 1100;
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(target * eased) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = pre + "0" + suf;
    requestAnimationFrame(step);
  }
})();

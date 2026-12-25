/* Shared site behaviour: theme switch, mobile menu, footer year. */
(function () {
  var root = document.documentElement;
  var STORAGE_KEY = "jo-theme";

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) {}
    var btn = document.querySelector(".theme-toggle");
    if (btn) {
      var isDark = theme === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    // Theme (initial value is set by the inline script in <head> to avoid a flash)
    setTheme(root.getAttribute("data-theme") || "light");
    var themeBtn = document.querySelector(".theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
      });
    }

    // Mobile menu
    var menuBtn = document.querySelector(".menu-toggle");
    var nav = document.querySelector(".site-nav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("open")) {
          nav.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
          menuBtn.focus();
        }
      });
    }

    // Footer year
    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  });
})();

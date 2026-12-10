(function () {
  var root = document.documentElement;

  // Theme toggle (dark is the default; choice is remembered per browser)
  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("sk-mode", next); } catch (e) {}
    });
  }

  // Mobile menu
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.querySelector(".nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Reveal on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Publication filters
  var list = document.querySelector("[data-pubs]");
  if (list) {
    var pubs = Array.prototype.slice.call(list.querySelectorAll("[data-type]"));
    var buttons = document.querySelectorAll("[data-filter]");
    var search = document.querySelector(".search");
    var count = document.querySelector("[data-count]");
    var empty = document.querySelector(".empty");
    var type = "all";
    var apply = function () {
      var q = (search && search.value || "").trim().toLowerCase();
      var shown = 0;
      pubs.forEach(function (el) {
        var ok = (type === "all" || el.getAttribute("data-type") === type) &&
          (!q || el.textContent.toLowerCase().indexOf(q) !== -1);
        el.hidden = !ok;
        if (ok) shown++;
      });
      if (count) count.textContent = shown;
      if (empty) empty.hidden = shown !== 0;
    };
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        type = b.getAttribute("data-filter");
        buttons.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        apply();
      });
    });
    if (search) search.addEventListener("input", apply);
  }
  // Rust-CICFlow race: each bar fills over the tool's measured wall-clock time
  var race = document.querySelector("[data-race]");
  if (race && window.requestAnimationFrame) {
    var lanes = Array.prototype.slice.call(race.querySelectorAll("[data-t]"));
    var replay = race.querySelector("[data-race-replay]");
    var fmt = new Intl.NumberFormat(root.lang === "el" ? "el-GR" : "en-GB", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    var running = false;
    var draw = function (s) {
      var busy = false;
      lanes.forEach(function (l) {
        var t = parseFloat(l.getAttribute("data-t"));
        var p = Math.min(s / t, 1);
        l.querySelector(".race__fill").style.transform = "scaleX(" + p + ")";
        l.querySelector(".race__time").textContent = fmt.format(Math.min(s, t)) + " s";
        l.classList.toggle("is-done", p === 1);
        if (p < 1) busy = true;
      });
      return busy;
    };
    var run = function () {
      if (running) return;
      running = true;
      var start = null;
      var tick = function (now) {
        if (start === null) start = now;
        if (draw((now - start) / 1000)) requestAnimationFrame(tick);
        else running = false;
      };
      draw(0);
      setTimeout(function () { requestAnimationFrame(tick); }, 500);
    };
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (replay) { replay.hidden = false; replay.addEventListener("click", run); }
    if (!still && "IntersectionObserver" in window) {
      draw(0);
      var ro = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { ro.disconnect(); run(); }
      }, { threshold: 0.5 });
      ro.observe(race);
    }
  }
})();

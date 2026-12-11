/* Voicia site script: night-shift hero, journey section, lazy booking calendar. */
(function () {
  "use strict";

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var $ = function (s, r) { return (r || document).querySelector(s); };

  document.documentElement.classList.add(reduce ? "still" : "smooth");
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Nav: solid once you leave the very top ---------- */
  var nav = $("#nav");
  var setNav = function () { nav.classList.toggle("solid", window.scrollY > 24); };

  /* ---------- Hero: scrolling runs the night shift ---------- */
  var pin = $(".hero-pin");
  var hero = $("#hero");
  var rows = Array.prototype.slice.call(document.querySelectorAll(".b-row"));
  var countEl = $("#b-count");
  var barEl = $("#b-bar");
  var clockTime = $("#clock-time");
  var clockNote = $("#clock-note");
  var summary = $("#summary");
  var hint = $("#hint");
  var lastP = -1;

  // 6:00 PM Tuesday to 7:30 AM Wednesday = 810 minutes across the scroll.
  function clockText(p) {
    var mins = 18 * 60 + Math.round((p * 810) / 5) * 5;
    var m = mins % (24 * 60);
    var h = Math.floor(m / 60), mm = m % 60;
    var ap = h >= 12 ? "PM" : "AM";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + (mm < 10 ? "0" : "") + mm + " " + ap;
  }

  function render(p) {
    if (Math.abs(p - lastP) < 0.0005) return;
    lastP = p;
    hero.style.setProperty("--p", p.toFixed(4));
    hero.style.setProperty("--dawn", clamp((p - 0.55) / 0.38, 0, 1).toFixed(4));

    var done = 0;
    for (var i = 0; i < rows.length; i++) {
      var start = 0.06 + i * 0.09;
      var state = p < start ? "wait" : p < start + 0.07 ? "check" : rows[i].getAttribute("data-result");
      if (state === "ok" || state === "flag") done++;
      if (rows[i].getAttribute("data-state") !== state) rows[i].setAttribute("data-state", state);
    }
    countEl.textContent = done;
    barEl.style.setProperty("--done", done / rows.length);

    clockTime.textContent = clockText(p);
    var note = p < 0.04 ? "Office closed" : p < 0.62 ? "Night shift" : p < 0.86 ? "Office opens at 8" : "Ready before you open";
    if (clockNote.textContent !== note) clockNote.textContent = note;

    summary.classList.toggle("show", p > 0.86);
    if (hint) hint.style.opacity = p > 0.03 ? 0 : 1;
  }

  function progress() {
    var r = pin.getBoundingClientRect();
    var total = r.height - hero.offsetHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 1;
  }

  // Phones: the board starts just under the buttons, so words and board never overlap.
  var cta = $(".hero .cta");
  function placeBoard() {
    if (window.innerWidth < 900) {
      var top = cta.getBoundingClientRect().bottom - hero.getBoundingClientRect().top + 64;
      hero.style.setProperty("--board-top", Math.round(top) + "px");
    } else {
      hero.style.removeProperty("--board-top");
    }
  }
  placeBoard();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeBoard);

  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      setNav();
      if (!reduce) render(progress());
    });
  }

  if (reduce) {
    // No pinning: show the finished morning straight away.
    document.documentElement.classList.remove("js");
    render(1);
  } else {
    render(progress());
  }
  setNav();
  window.addEventListener("scroll", onScroll, { passive: true });
  // Phones fire resize when the address bar moves; only react to real width changes.
  var lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastW) return onScroll();
    lastW = window.innerWidth;
    lastP = -1;
    placeBoard();
    onScroll();
  });

  /* ---------- Journey ---------- */
  var J = window.VOICIA_JOURNEY;
  if (J) {
    var esc = function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    };
    var DAY = 86400000;
    var toDate = function (s) { var a = String(s).split("-"); return new Date(+a[0], +a[1] - 1, +a[2]); };
    var dayOf = function (s) { return Math.floor((toDate(s) - toDate(J.startDate)) / DAY) + 1; };
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var dayNow = Math.max(1, Math.floor((today - toDate(J.startDate)) / DAY) + 1);
    var dayEl = $("#day-num");
    if (dayEl) dayEl.textContent = dayNow;
    Array.prototype.forEach.call(document.querySelectorAll(".js-day"), function (el) { el.textContent = dayNow; });

    if (J.linkedin) {
      Array.prototype.forEach.call(document.querySelectorAll('a[href*="linkedin.com/in/"]'), function (a) { a.href = J.linkedin; });
    }

    var road = $("#road");
    if (road && J.road) {
      road.innerHTML = J.road.map(function (s, i) {
        var n = i + 1;
        var cls = n < J.stage ? "done" : n === J.stage ? "now" : "";
        var label = n < J.stage ? "Done" : n === J.stage ? "Now" : "Next";
        return '<li class="' + cls + '"><span class="st"><i></i>' + label + "</span><b>" + esc(s.title) + "</b><p>" + esc(s.note) + "</p></li>";
      }).join("");
    }

    var posts = $("#posts");
    var list = (J.posts || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 6);
    if (posts && list.length) {
      posts.hidden = false;
      $("#posts-head").hidden = false;
      var fmt = function (s) { return toDate(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };
      var arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
      var html = list.map(function (p) {
        var link = p.link ? '<a href="' + esc(p.link) + '" target="_blank" rel="noopener">Read on LinkedIn' + arrow + "</a>" : "";
        return '<li class="post"><span class="d"><i>Day ' + dayOf(p.date) + "</i>" + fmt(p.date) + "</span><h4>" + esc(p.title) + "</h4><p>" + esc(p.text) + "</p>" + link + "</li>";
      }).join("");
      posts.innerHTML = html;
    }

    var spots = $("#spots-text");
    if (spots && typeof J.foundingSpotsLeft === "number") {
      var left = clamp(J.foundingSpotsLeft, 0, 3);
      spots.textContent = left > 0 ? left + " of 3 spots open" : "All 3 spots taken";
    }
  }

  /* ---------- Booking calendar: load Cal.com only when it is near ---------- */
  var calBox = $("#cal-box");
  var calLoaded = false;
  function loadCal() {
    if (calLoaded) return;
    calLoaded = true;
    (function (C, A, L) {
      var p = function (a, ar) { a.q.push(ar); };
      var d = C.document;
      C.Cal = C.Cal || function () {
        var cal = C.Cal; var ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
        if (ar[0] === L) {
          var api = function () { p(api, arguments); };
          var namespace = ar[1]; api.q = api.q || [];
          if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); }
          else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, "https://app.cal.com/embed/embed.js", "init");
    Cal("init", "15min", { origin: "https://app.cal.com" });
    Cal.ns["15min"]("inline", {
      elementOrSelector: "#cal-inline",
      config: { layout: "month_view", useSlotsViewOnSmallScreen: "true", theme: "light" },
      calLink: "voicia/15min"
    });
    Cal.ns["15min"]("ui", { theme: "light", hideEventTypeDetails: false, layout: "month_view", cssVarsPerTheme: { light: { "cal-brand": "#0A1433" } } });
    Cal.ns["15min"]("on", { action: "linkReady", callback: function () { calBox.classList.add("ready"); } });
  }
  if (calBox) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { loadCal(); io.disconnect(); }
      }, { rootMargin: "900px 0px" });
      io.observe(calBox);
    } else {
      loadCal();
    }
    // Anyone jumping straight to the booking section gets the calendar right away.
    if (location.hash === "#book") loadCal();
    Array.prototype.forEach.call(document.querySelectorAll('a[href="#book"]'), function (a) {
      a.addEventListener("click", loadCal);
    });
  }
})();

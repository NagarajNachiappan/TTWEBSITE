(function () {
  "use strict";

  var canvas = document.getElementById("fx-canvas");
  var ctx = canvas && canvas.getContext("2d");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var stars = [];
  var gridStep = 48;
  var tick = 0;

  function initStars() {
    stars = [];
    if (!canvas) return;
    var count = Math.floor((canvas.width / dpr) * (canvas.height / dpr) / 14000);
    count = Math.max(28, Math.min(count, 90));
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.4 + 0.2,
        s: Math.random() * 0.6 + 0.15,
        hue: Math.random() > 0.5 ? 190 : 265,
      });
    }
  }

  function drawFrame() {
    if (!ctx || !canvas) return;
    var w = window.innerWidth;
    var h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    /* Light page (#fefefe): keep grid + particles very subtle so logo white blends */
    ctx.strokeStyle = "rgba(91, 33, 182, 0.06)";
    ctx.lineWidth = 1;
    var offset = (tick * 0.15) % gridStep;
    for (var x = -gridStep + offset; x < w + gridStep; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(14, 116, 144, 0.05)";
    for (var y = -gridStep + offset * 0.7; y < h + gridStep; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();

    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      var tw = 0.55 + 0.45 * Math.sin(tick * st.s * 0.02 + i);
      ctx.beginPath();
      ctx.fillStyle = "hsla(" + st.hue + ", 45%, 45%, " + (0.04 + tw * 0.12) + ")";
      ctx.arc(st.x, st.y, st.r * tw, 0, Math.PI * 2);
      ctx.fill();
    }

    var gx = w * 0.72;
    var gy = h * 0.22;
    var g = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * 0.35);
    g.addColorStop(0, "rgba(124, 58, 237, 0.05)");
    g.addColorStop(0.45, "rgba(14, 116, 144, 0.03)");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    tick++;
  }

  function loop() {
    if (!reducedMotion) drawFrame();
    requestAnimationFrame(loop);
  }

  if (canvas && ctx && !reducedMotion) {
    resizeCanvas();
    initStars();
    window.addEventListener("resize", function () {
      resizeCanvas();
      initStars();
    });
    requestAnimationFrame(loop);
  } else if (canvas && ctx && reducedMotion) {
    resizeCanvas();
    drawFrame();
    window.addEventListener("resize", resizeCanvas);
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* Mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  /* Contact: compose mailto from quote form (static hosting friendly) */
  var qf = document.getElementById("quote-form");
  if (qf) {
    qf.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("qf-name");
      var org = document.getElementById("qf-org");
      var email = document.getElementById("qf-email");
      var type = document.getElementById("qf-type");
      var msg = document.getElementById("qf-msg");
      if (!name || !email || !type || !msg) return;
      if (!name.value.trim() || !email.value.trim() || !msg.value.trim()) {
        qf.reportValidity();
        return;
      }
      var body =
        "Name: " +
        name.value.trim() +
        "\nOrganization: " +
        (org && org.value ? org.value.trim() : "") +
        "\nEmail: " +
        email.value.trim() +
        "\nEngagement: " +
        type.value +
        "\n\n" +
        msg.value.trim();
      var subject = "Quote request - " + type.value;
      window.location.href =
        "mailto:contact@thara-tech.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
    });
  }
})();

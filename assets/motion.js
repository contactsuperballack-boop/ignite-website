/* Ignite interactions. Every page is complete and readable without this file. */
(function () {
  var d = document, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = d.querySelector("header"), menu = d.querySelector(".menu");

  if (header) {
    var solid = function () { header.classList.toggle("solid", window.scrollY > 24); };
    window.addEventListener("scroll", solid, { passive: true }); solid();
  }
  if (menu) {
    var setMenu = function (open) {
      header.classList.toggle("open", open);
      menu.setAttribute("aria-expanded", String(open));
      menu.textContent = open ? "Close" : "Menu";
      d.documentElement.style.overflow = open ? "hidden" : "";
    };
    menu.addEventListener("click", function () { setMenu(!header.classList.contains("open")); });
    header.querySelectorAll("nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && header.classList.contains("open")) { setMenu(false); menu.focus(); } });
    window.matchMedia("(min-width: 1181px)").addEventListener("change", function () { setMenu(false); });
  }

  /* Solutions dropdown closes on a choice, an outside click or Escape */
  var drop = d.querySelector(".drop");
  if (drop) {
    d.addEventListener("click", function (e) { if (!drop.contains(e.target) || e.target.closest("a")) drop.open = false; });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && drop.open) { drop.open = false; drop.querySelector("summary").focus(); } });
  }

  /* A link from another page to one service opens it */
  var wanted = location.hash && d.getElementById(location.hash.slice(1));
  if (wanted && wanted.tagName === "DETAILS") wanted.open = true;

  /* Reading progress, and the header link for the section on screen */
  var bar = d.createElement("div"); bar.className = "progress"; bar.setAttribute("aria-hidden", "true"); d.body.appendChild(bar);
  var links = Array.prototype.slice.call(d.querySelectorAll('.page-nav > a[href^="#"]:not(.btn)'));
  var onScroll = function () {
    var max = d.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
    var here = null;
    links.forEach(function (a) { var t = a.hash && d.getElementById(a.hash.slice(1)); if (t && t.getBoundingClientRect().top < window.innerHeight * 0.4) here = a; });
    links.forEach(function (a) { if (a === here) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Videos: one large play button, one video playing at a time */
  d.querySelectorAll(".player").forEach(function (p) {
    var v = p.querySelector("video"), b = d.createElement("button");
    b.type = "button"; b.className = "play"; b.innerHTML = "<span></span>";
    b.setAttribute("aria-label", "Play " + v.getAttribute("aria-label"));
    v.removeAttribute("controls"); p.appendChild(b);
    b.addEventListener("click", function () { v.controls = true; b.remove(); v.play(); v.focus(); });
    v.addEventListener("play", function () { d.querySelectorAll("video").forEach(function (o) { if (o !== v) o.pause(); }); });
  });

  /* Card spotlight follows the pointer */
  d.querySelectorAll(".grid3>div").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* "Ask about this" and other links into a closed answer open it */
  d.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function () {
      var t = a.hash && d.getElementById(a.hash.slice(1));
      if (t && t.tagName === "DETAILS") t.open = true;
    });
  });

  /* Numbers count up once. The real figure is already in the HTML. */
  if (!still && "IntersectionObserver" in window) {
    d.querySelectorAll(".stats b").forEach(function (b) {
      var m = b.textContent.match(/^(\d+)(.*)$/); if (!m) return;
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect();
        var t0 = performance.now();
        (function step(t) {
          var k = Math.min(1, Math.max(0, (t - t0) / 1200));
          b.textContent = Math.round(m[1] * (1 - Math.pow(1 - k, 3))) + m[2];
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      }, { threshold: 0.6 });
      io.observe(b);
    });
  }

  /* Hero: sparks rise from the flame and drift away from the pointer; the artwork tilts with it */
  var hero = d.querySelector(".hero");
  if (!hero || still) return;
  var c = d.createElement("canvas"); c.setAttribute("aria-hidden", "true"); hero.appendChild(c);
  var x = c.getContext("2d"), W = 0, H = 0, mx = -999, my = -999, sparks = [], on = true, raf = 0;
  function size() {
    var r = Math.min(window.devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight;
    c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0);
  }
  function spark(s, anywhere) {
    s.x = W * (0.58 + Math.random() * 0.42); s.y = anywhere ? Math.random() * H : H + 10;
    s.vx = (Math.random() - 0.5) * 0.3; s.vy = -(0.25 + Math.random() * 0.7); s.r = 0.6 + Math.random() * 1.8; s.a = 0.25 + Math.random() * 0.6;
    return s;
  }
  function draw() {
    x.clearRect(0, 0, W, H);
    x.fillStyle = getComputedStyle(d.body).getPropertyValue("--glow") || "#FF9A3D";
    sparks.forEach(function (s) {
      var dx = s.x - mx, dy = s.y - my, q = dx * dx + dy * dy;
      if (q < 14400 && q > 1) { s.vx += dx / q * 4; s.vy += dy / q * 4; }
      s.vx *= 0.97; s.vy += (-0.6 - s.vy) * 0.02; s.x += s.vx; s.y += s.vy;
      if (s.y < -10 || s.x < -10 || s.x > W + 10) spark(s);
      x.globalAlpha = s.a * Math.min(1, s.y / (H * 0.5));
      x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.283); x.fill();
    });
    raf = on ? requestAnimationFrame(draw) : 0;
  }
  size(); for (var i = 0; i < (W < 760 ? 28 : 70); i++) sparks.push(spark({}, true));
  window.addEventListener("resize", size);
  hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    if (e.pointerType === "mouse") {
      hero.style.setProperty("--px", ((mx / W - 0.5) * -18) + "px"); hero.style.setProperty("--py", ((my / H - 0.5) * -14) + "px");
    }
  });
  hero.addEventListener("pointerleave", function () { mx = my = -999; hero.style.setProperty("--px", "0px"); hero.style.setProperty("--py", "0px"); });
  new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on && !raf) draw(); }).observe(hero);
})();

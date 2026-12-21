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

  /* Hero: a field of squares that light up where the pointer passes */
  var hero = d.querySelector(".hero");
  if (hero) {
    var mc = d.createElement("canvas"); mc.className = "mosaic"; mc.setAttribute("aria-hidden", "true"); hero.insertBefore(mc, hero.firstChild);
    var g = mc.getContext("2d"), CS = 26, cols = 0, rows = 0, base = [], lit = [], dpr = 1, motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches, running = false, ptr = null;
    var tint = function () {
      var mood = d.body.getAttribute("data-mood") || d.body.getAttribute("data-arm");
      if (!mood || mood === "mono" || mood === "home") return [196, 196, 188];
      var h = getComputedStyle(d.body).getPropertyValue("--glow").trim().replace("#", "");
      return h.length === 6 ? [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)] : [196, 196, 188];
    };
    var fit = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = mc.clientWidth, h = mc.clientHeight; mc.width = w * dpr; mc.height = h * dpr;
      cols = Math.ceil(w / CS); rows = Math.ceil(h / CS); base = []; lit = [];
      for (var i = 0; i < cols * rows; i++) { base.push(Math.random()); lit.push(0); }
      paint();
    };
    var paint = function () {
      var t = tint(), w = mc.clientWidth, h = mc.clientHeight; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var i = r * cols + c, b = base[i], v = 34 + b * 30, L = lit[i];
        g.fillStyle = "rgb(" + Math.round(v + (t[0] - v) * L * 0.8) + "," + Math.round(v + (t[1] - v) * L * 0.8) + "," + Math.round(v + 2 + (t[2] - v) * L * 0.8) + ")";
        g.globalAlpha = 0.45 + b * 0.25 + L * 0.3; g.fillRect(c * CS, r * CS, CS - 2, CS - 2);
      }
      g.globalAlpha = 1;
    };
    var tick = function () {
      var any = false;
      if (ptr) for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var dx = c * CS + CS / 2 - ptr.x, dy = r * CS + CS / 2 - ptr.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) lit[r * cols + c] = Math.max(lit[r * cols + c], 1 - dist / 110);
      }
      for (var i = 0; i < lit.length; i++) if (lit[i] > 0.01) { lit[i] *= 0.93; any = true; } else lit[i] = 0;
      paint(); ptr = null;
      if (any) requestAnimationFrame(tick); else running = false;
    };
    fit(); window.addEventListener("resize", fit);
    new MutationObserver(paint).observe(d.body, { attributes: true, attributeFilter: ["data-mood"] });
    if (motion) hero.addEventListener("pointermove", function (e) {
      var b = mc.getBoundingClientRect(); ptr = { x: e.clientX - b.left, y: e.clientY - b.top };
      if (!running) { running = true; requestAnimationFrame(tick); }
    });
  }

  /* Home: the search box hands what you typed to the enquiry form */
  var ab = d.getElementById("askbox");
  if (ab) {
    d.querySelectorAll(".try button").forEach(function (b) { b.addEventListener("click", function () { ab.q.value = b.textContent; ab.q.focus(); }); });
    ab.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = d.getElementById("f"), v = ab.q.value.trim();
      if (f && f.elements.about && v) { f.elements.about.value = v; f.elements.about.dispatchEvent(new Event("input", { bubbles: true })); }
      var t = d.getElementById("contact"); if (t) t.scrollIntoView({ behavior: "smooth" });
      if (f && f.elements.name) setTimeout(function () { f.elements.name.focus({ preventScroll: true }); }, 700);
    });
  }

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

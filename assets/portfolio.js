/* Portfolio builder. Everything stays in the browser until the visitor sends or downloads it. */
(function () {
  var f = document.getElementById("pf"), box = document.getElementById("folio"), msg = document.getElementById("pfmsg");
  if (!f || !box) return;
  var WA = "2347042929458", MAIL = "contact.superballack@gmail.com";
  function g(n) { return f.elements[n].value.trim(); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function link(u) { return /^https?:\/\//i.test(u) ? u : ""; }
  function projects() { return [1, 2].map(function (i) { return { t: g("t" + i), l: link(g("l" + i)), d: g("d" + i) }; }).filter(function (p) { return p.t || p.l || p.d; }); }
  function skills() { return g("skills").split(",").map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 12); }
  function draw() {
    box.textContent = "";
    box.appendChild(el("h3", g("name") || "Your name"));
    box.appendChild(el("p", g("role") || "What you do", "role"));
    box.appendChild(el("p", g("about") || "A few lines about you will show here."));
    var ul = el("ul"); skills().forEach(function (s) { ul.appendChild(el("li", s)); }); box.appendChild(ul);
    projects().forEach(function (p) {
      var a = el("article"); a.appendChild(el("h4", p.t || "Project")); if (p.d) a.appendChild(el("p", p.d));
      if (p.l) { var x = el("a", p.l); x.href = p.l; x.target = "_blank"; x.rel = "noopener"; a.appendChild(x); }
      box.appendChild(a);
    });
    if (g("email")) box.appendChild(el("p", g("email")));
  }
  function text() {
    var out = ["Hi Ignite Dev,", "", "I’m " + g("name") + ", " + g("role") + ". I’d like to be considered for gigs."];
    if (g("about")) out.push("", g("about"));
    if (skills().length) out.push("", "Skills: " + skills().join(", "));
    projects().forEach(function (p) { out.push("", [p.t, p.d, p.l].filter(Boolean).join(" | ")); });
    out.push("", "You can reach me at " + g("email") + ".");
    return out.join("\n");
  }
  f.addEventListener("input", draw);
  f.addEventListener("submit", function (e) {
    e.preventDefault(); window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text()), "_blank");
    msg.textContent = "Your WhatsApp draft has opened. Review it and send it from there.";
  });
  f.querySelector("[data-act=mail]").addEventListener("click", function () {
    if (!f.reportValidity()) return;
    window.location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent("Portfolio: " + g("name")) + "&body=" + encodeURIComponent(text());
    msg.textContent = "Your email draft has opened. Review it and send it from there.";
  });
  f.querySelector("[data-act=save]").addEventListener("click", function () {
    if (!f.reportValidity()) return;
    var title = el("title", g("name") + " | Portfolio").outerHTML;
    var css = "body{margin:0;background:#070706;color:#F2F1EC;font:17px/1.6 system-ui,sans-serif}main{max-width:720px;margin:auto;padding:48px 24px;overflow-wrap:anywhere}.role,a{color:#E2B34A}ul{padding-left:18px}article{border-top:1px solid #333;margin-top:20px}";
    var doc = "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" + title + "<style>" + css + "</style><main>" + box.innerHTML + "</main></html>";
    var a = el("a"); a.href = URL.createObjectURL(new Blob([doc], { type: "text/html" })); a.download = "portfolio.html";
    document.body.appendChild(a); a.click(); a.remove();
    msg.textContent = "Your portfolio file has been downloaded.";
  });
  draw();
})();

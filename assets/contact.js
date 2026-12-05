/* Ignite forms: no backend. Each form opens a WhatsApp or email draft for the visitor to review and send. */
(function () {
  var WA = "2347042929458", MAIL = "contact.superballack@gmail.com";
  function track(n) { try { window.va && window.va("event", { name: n }); } catch (e) {} }
  document.querySelectorAll("form[data-who]").forEach(function (f) {
    var who = f.dataset.who, ev = f.dataset.ev || "inquiry", msg = f.nextElementSibling;
    var draft = false;
    function g(n) { var e = f.elements[n], v = e && e.value ? e.value.trim() : ""; return v || (draft && /^(name|email|need|about)$/.test(n) ? "…" : ""); }
    function end(t) { return /[.!?]$/.test(t) ? t : t + "."; }
    function text() {
      var name = g("name"), email = g("email"), org = g("org"), tm = g("time"), kind;
      kind = f.dataset.ev === "waitlist" ? "waitlist" : (/iBuild|Studios/.test(who) ? "project" : "inquiry");
      var out = ["Hi " + who + ","], first, contact;
      if (kind === "waitlist") {
        var area = g("area"), level = g("level"), phone = g("phone");
        first = "I’m " + name + " and I’d like to join the waitlist.";
        first += /^not sure/i.test(area) ? " I’m not sure yet which area interests me most." : " I’m most interested in " + area + ".";
        var lv = { "Just starting out": "I’m just starting out.", "Some experience": "I have some experience.", "Working professional": "I’m a working professional." };
        if (lv[level]) first += " " + lv[level];
        if (/^Cohort/.test(g("cohort"))) first += " I’d like to be in " + g("cohort") + ".";
        out.push("", first, "", "What I’d like to build or do: " + end(g("goal")));
        contact = "You can reach me at " + email + (phone ? " or on WhatsApp at " + phone : "") + ".";
      } else {
        var need = g("need"), unsure = /^not sure/i.test(need);
        first = "I’m " + name + (org ? ", from " + org : "") + ".";
        first += unsure ? " I’m not sure yet exactly what I need." : (kind === "project" ? " I need " : " I’m interested in ") + need + ".";
        if (tm) first += " My ideal timeframe is " + end(tm);
        out.push("", first, "", (kind === "project" ? "A little about the project: " : "A little more: ") + end(g("about")));
        contact = "You can reach me at " + email + ".";
      }
      out.push("", contact, "", "Thanks,", name);
      return out.join("\n");
    }
    function done(kind) {
      if (!msg) return;
      msg.textContent = "Your " + kind + " draft has opened. Review it and send it from there. This site does not store or send your details." +
        (kind === "WhatsApp" ? " You can also email us instead." : " You can also message us on WhatsApp instead.");
      msg.style.display = "block";
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); track(ev + "_whatsapp");
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text()), "_blank"); done("WhatsApp");
    });
    var em = f.querySelector(".cta button[type=button]");
    if (em) em.addEventListener("click", function () {
      if (!f.reportValidity()) return; track(ev + "_email");
      window.location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(f.dataset.subject || who + " inquiry") + "&body=" + encodeURIComponent(text()); done("email");
    });
    if (f.id === "f" && f.elements.need) enhance();

    /* Main inquiry form: tap-to-choose options, a progress line and a live draft of the message */
    function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
    function enhance() {
      var sel = f.elements.need, label = sel.closest("label"), box = el("div", "pick"), title = el("span", "pick-t", label.firstChild.textContent.trim()), chips = [];
      title.id = "pick-t"; box.setAttribute("role", "group"); box.setAttribute("aria-labelledby", "pick-t"); box.appendChild(title);
      label.parentNode.insertBefore(box, label);
      var row;
      Array.prototype.forEach.call(sel.options, function (o) {
        if (!o.value) return;
        var group = o.parentNode.tagName === "OPTGROUP" ? o.parentNode.label : "";
        if (!row || row.dataset.g !== group) { row = el("div", "chips"); row.dataset.g = group; if (group) row.appendChild(el("small", "", group)); box.appendChild(row); }
        var b = el("button", "chip", o.text); b.type = "button"; b.setAttribute("aria-pressed", "false"); row.appendChild(b); chips.push([b, o]);
        b.addEventListener("click", function () { sel.value = o.value; sel.dispatchEvent(new Event("change", { bubbles: true })); });
      });
      sel.tabIndex = -1; label.className = "pick-native"; box.appendChild(label);

      var meter = el("div", "meter"), fill = el("i"), count = el("span"), track_ = el("div"); track_.appendChild(fill); meter.appendChild(track_); meter.appendChild(count); f.insertBefore(meter, f.firstChild);
      var peek = el("div", "peek"), body = el("p"); peek.appendChild(el("b", "", "Your message so far")); peek.appendChild(body); f.insertBefore(peek, f.querySelector(".cta"));
      var req = Array.prototype.filter.call(f.elements, function (e) { return e.required; });
      function update() {
        chips.forEach(function (c) { c[0].setAttribute("aria-pressed", String(c[1].selected)); });
        var n = req.filter(function (e) { return e.value.trim() && e.checkValidity(); }).length;
        fill.style.width = (n / req.length * 100) + "%";
        count.textContent = n === req.length ? "Ready to send" : n + " of " + req.length + " needed details added";
        peek.hidden = !(g("name") || g("need") || g("about"));
        draft = true; body.textContent = text(); draft = false;
      }
      f.addEventListener("input", update); f.addEventListener("change", update); update();
    }
  });
  // Cohort links preselect the cohort in the waitlist form
  document.querySelectorAll("[data-cohort]").forEach(function (a) {
    a.addEventListener("click", function () { var c = document.querySelector("select[name=cohort]"); if (c) c.value = a.dataset.cohort; });
  });
  // "Ask about this" links preselect the matching option in the main inquiry form
  var main = document.getElementById("f");
  document.querySelectorAll("[data-need]").forEach(function (a) {
    a.addEventListener("click", function () {
      var s = main && main.elements.need; if (!s) return;
      Array.prototype.forEach.call(s.options, function (o) { if (o.text === a.dataset.need) { s.value = o.value || o.text; s.dispatchEvent(new Event("change", { bubbles: true })); } });
    });
  });
  document.querySelectorAll('a[href^="https://wa.me"],a[href^="mailto:"],a[href^="tel:"]').forEach(function (a) {
    a.addEventListener("click", function () { track("contact_" + a.href.split(":")[0].replace("https", "whatsapp")); });
  });
})();

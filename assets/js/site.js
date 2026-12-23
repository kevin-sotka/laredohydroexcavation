/* Shared site behaviour for both A/B sites. Keep identical. */
(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};
  var phone = cfg.phone || {};
  var phoneOn = !!(phone.enabled && phone.tel && phone.display);

  // ---- Phone injection (phone-first track only) ----
  var phoneNodes = document.querySelectorAll("[data-phone]");
  for (var i = 0; i < phoneNodes.length; i++) {
    var el = phoneNodes[i];
    if (!phoneOn) { el.hidden = true; continue; }
    var kind = el.getAttribute("data-phone");
    if (kind === "call") {
      el.setAttribute("href", "tel:" + phone.tel);
      var label = el.querySelector("[data-phone-text]");
      if (label) label.textContent = phone.display; else if (!el.children.length) el.textContent = phone.display;
    } else if (kind === "sms") {
      if (!phone.smsEnabled) { el.hidden = true; continue; }
      el.setAttribute("href", "sms:" + (phone.sms || phone.tel));
    } else if (kind === "text") {
      el.textContent = phone.display;
    }
    el.hidden = false;
  }
  if (phoneOn) document.documentElement.classList.add("has-phone");

  // ---- Mobile nav ----
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // ---- Lead forms ----
  var forms = document.querySelectorAll("form.lead-form");
  var f = cfg.form || {};
  function isPlaceholderKey() {
    return f.provider !== "formspree" && (!f.accessKey || /YOUR_/.test(f.accessKey));
  }
  function setStatus(form, msg, kind) {
    var s = form.querySelector(".form-status");
    if (!s) return;
    s.textContent = msg;
    s.className = "form-status " + (kind || "");
  }
  function validate(form) {
    var ok = true, firstBad = null;
    var fields = form.querySelectorAll("[required]");
    for (var j = 0; j < fields.length; j++) {
      var fld = fields[j];
      var bad = false;
      if (fld.type === "checkbox") bad = !fld.checked;
      else bad = !fld.value.trim();
      if (!bad && fld.type === "email") bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fld.value.trim());
      if (!bad && fld.type === "tel") bad = fld.value.replace(/\D/g, "").length < 10;
      fld.classList.toggle("field-error", bad);
      fld.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) { ok = false; if (!firstBad) firstBad = fld; }
    }
    // Need at least one way to reply
    var email = form.querySelector("[name=email]");
    var tel = form.querySelector("[name=phone]");
    if (email && tel && !email.value.trim() && !tel.value.trim()) {
      ok = false; email.classList.add("field-error"); tel.classList.add("field-error");
      if (!firstBad) firstBad = tel;
    }
    if (firstBad) firstBad.focus();
    return ok;
  }
  for (var k = 0; k < forms.length; k++) (function (form) {
    if (f.endpoint) form.setAttribute("action", f.endpoint);
    var keyInput = form.querySelector("[name=access_key]");
    if (f.provider === "formspree") { if (keyInput) keyInput.parentNode.removeChild(keyInput); }
    else if (keyInput && f.accessKey) keyInput.value = f.accessKey;
    var subj = form.querySelector("[name=subject]");
    if (subj && f.subject) subj.value = f.subject + " (" + (document.title.split("|")[0].trim()) + ")";
    var src = form.querySelector("[name=source_page]");
    if (src) src.value = location.href;
    var trk = form.querySelector("[name=ab_track]");
    if (trk && cfg.track) trk.value = cfg.track;

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var hp = form.querySelector("[name=botcheck]");
      if (hp && hp.checked) return; // silent drop for bots
      if (!validate(form)) { setStatus(form, "Please fill in the highlighted fields. Include a phone number or email so we can reply.", "err"); return; }
      if (isPlaceholderKey() || !f.endpoint) {
        setStatus(form, "Thanks. This form is not connected to a delivery inbox yet, so your request was not sent.", "err");
        return;
      }
      var btn = form.querySelector("button[type=submit]");
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = "Sending..."; }
      setStatus(form, "Sending your request...", "");
      var data = new FormData(form);
      var opts = { method: "POST", headers: { Accept: "application/json" } };
      if (f.provider === "formspree") { opts.body = data; }
      else {
        var obj = {}; data.forEach(function (v, key) { obj[key] = v; });
        opts.headers["Content-Type"] = "application/json";
        opts.body = JSON.stringify(obj);
      }
      fetch(f.endpoint, opts).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j.success !== false && !res.j.errors) {
            form.reset();
            setStatus(form, "Thank you. Your request was received and a local service partner will follow up.", "ok");
          } else {
            setStatus(form, "Sorry, something went wrong sending your request. Please try again" + (phoneOn ? " or call " + phone.display : "") + ".", "err");
          }
        })
        .catch(function () {
          setStatus(form, "Sorry, we could not send your request. Please check your connection and try again" + (phoneOn ? " or call " + phone.display : "") + ".", "err");
        })
        .then(function () { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || "Send request"; } });
    });
  })(forms[k]);

  // ---- Year ----
  var ys = document.querySelectorAll("[data-year]");
  for (var y = 0; y < ys.length; y++) ys[y].textContent = String(new Date().getFullYear());
})();

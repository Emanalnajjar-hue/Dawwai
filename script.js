(function () {
  "use strict";

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MIN_PASS = 8;

  var rules = {
    name: function (v) { return v.trim().length < 2 ? "يرجى إدخال اسمك (حرفان على الأقل)" : ""; },
    email: function (v) {
      if (!v.trim()) return "يرجى إدخال البريد الإلكتروني";
      return EMAIL_RE.test(v.trim()) ? "" : "صيغة البريد الإلكتروني غير صحيحة";
    },
    password: function (v, form) {
      if (!v) return "يرجى إدخال كلمة المرور";
      if (form.id !== "login-form" && v.length < MIN_PASS) return "كلمة المرور يجب ألا تقل عن 8 أحرف";
      return "";
    },
    confirm: function (v, form) {
      if (!v) return "يرجى تأكيد كلمة المرور";
      return v === form.elements.password.value ? "" : "كلمتا المرور غير متطابقتين";
    }
  };

  function setError(input, msg) {
    var box = document.getElementById(input.id + "-err");
    if (box) box.textContent = msg;
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
  }
  function check(input, form) {
    var rule = rules[input.name];
    var msg = rule ? rule(input.value, form) : "";
    setError(input, msg);
    return !msg;
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-toggle]");
    if (!t) return;
    var input = t.parentNode.querySelector("input");
    var show = input.type === "password";
    input.type = show ? "text" : "password";
    t.setAttribute("aria-pressed", String(show));
    t.setAttribute("aria-label", show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور");
  });
  var form = document.querySelector("form");
  if (!form) return;
  var btn = form.querySelector(".btn-primary");
  var inputs = Array.prototype.filter.call(form.elements, function (el) { return rules[el.name]; });

  inputs.forEach(function (input) {
    input.addEventListener("blur", function () { if (input.value) check(input, form); });
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid")) check(input, form);
      if (input.name === "password" && form.elements.confirm && form.elements.confirm.value) check(form.elements.confirm, form);
    });
  });

  form.addEventListener("submit", function (e) {
    var firstBad = null;
    inputs.forEach(function (input) { if (!check(input, form) && !firstBad) firstBad = input; });
    if (firstBad) {
      e.preventDefault();      
      firstBad.focus();
      return;
    }
  
    btn.classList.add("loading");
  });
  window.addEventListener("pageshow", function () { btn.classList.remove("loading"); });
})();
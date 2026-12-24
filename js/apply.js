/* BrightPod – online admission form, fee blocks, contact block and API helpers.
   Loaded after app.js (which creates window.BP) and before boot.js. */
(function () {
  "use strict";
  var S = window.BP_SITE, h = BP.h, X = BP.X;
  var SCHED_COLOURS = ["var(--blue)", "var(--green)", "#ff7a00"];

  /* ---------- API helpers ---------- */
  BP.api = function (path) {
    var base = (window.BP_CONFIG && BP_CONFIG.apiBase) || "";
    // file:// pages must not resolve /api/... against the local disk
    if ((!base || base.charAt(0) === "/") && typeof location !== "undefined" && location.protocol === "file:") {
      base = "http://localhost:3000";
    }
    return String(base).replace(/\/$/, "") + path;
  };

  BP.postJSON = function (path, data) {
    return fetch(BP.api(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.ok === false) {
          var e = new Error(j.error || "We could not send this right now. Please call " + S.phoneDisplay + ".");
          e.fields = j.fields;
          throw e;
        }
        return j;
      });
    }, function () {
      throw new Error("We could not reach the server. Please check your connection or call " + S.phoneDisplay + ".");
    });
  };

  /* Sends a small form, then swaps it for a thank-you card. */
  BP.submit = function (f, path, data, title, text) {
    var btn = f.querySelector("button[type=submit]"), label = btn.textContent;
    var er = f.querySelector(".form-error");
    if (!er) {
      er = h("p", "err form-error");
      er.setAttribute("role", "alert");
      f.insertBefore(er, btn);
    }
    er.textContent = "";
    btn.disabled = true;
    btn.textContent = "Sending…";
    BP.postJSON(path, data).then(function () {
      BP.msg(f, title, text);
    }, function (e) {
      er.textContent = e.message;
      btn.disabled = false;
      btn.textContent = label;
    });
  };

  /* ---------- Fees and contact blocks ---------- */
  BP.fillFeeCards = function (el) {
    el.innerHTML = "";
    S.schedules.filter(function (x) { return x.id !== "evening"; }).forEach(function (s, i) {
      var c = h("article", "prog fee", "<h3></h3><p class=time></p><p class=desc></p>");
      c.style.setProperty("--c", SCHED_COLOURS[i % 3]);
      c.children[0].textContent = s.name;
      c.children[1].textContent = s.time;
      c.children[2].textContent = s.desc;
      el.appendChild(c);
    });
  };

  function factsList() {
    var ul = h("ul", "facts");
    [
      ["Fee details", "Call or WhatsApp us and our team will share them."],
      ["Payment", "Fees are paid in advance every month, before the " + S.feeDueDay + "th of the month."],
      ["Welcome kit", "The Playschool & Nursery Kit is given to your child when they join."]
    ].forEach(function (x) {
      var li = h("li", null, "<strong></strong> ");
      li.children[0].textContent = x[0];
      li.appendChild(document.createTextNode(x[1]));
      ul.appendChild(li);
    });
    return ul;
  }

  ["playschool", "nursery", "daycare"].forEach(function (id) {
    var old = X[id];
    X[id] = function (w) {
      if (old) old(w);
      var v = h("div", "vs");
      v.appendChild(h("h2", null, "Timings"));
      var g = h("div", "grid fee-grid");
      BP.fillFeeCards(g);
      v.appendChild(g);
      v.appendChild(h("p", "note", "For fee details, call or WhatsApp " + S.phoneDisplay + "."));
      w.appendChild(v);
    };
  });

  BP.contactLinks = function (el) {
    el.innerHTML = "";
    var items = [
      ["Call " + S.phoneDisplay, "tel:+91" + S.phone],
      ["WhatsApp us", "https://wa.me/" + S.whatsapp],
      [S.email, "mailto:" + S.email]
    ];
    items.forEach(function (x) {
      var a = h("a", null, "");
      a.textContent = x[0];
      a.href = x[1];
      if (x[1].indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; }
      el.appendChild(a);
    });
    el.appendChild(h("span", null, "")).textContent = S.location;
  };

  BP.contactBlock = function () {
    var d = h("div", "vs");
    d.appendChild(h("h2", null, "Reach us directly"));
    var c = h("div", "contact-links big");
    BP.contactLinks(c);
    d.appendChild(c);
    d.appendChild(h("p", "note", "Visit us at " + S.location + ". Book a campus visit or a free demo class with the tabs above, or just call and ask for admissions."));
    return d;
  };

  BP.admissionInfo = function () {
    var d = h("div", "vs");
    d.appendChild(h("h2", null, "Good to know before you apply"));
    d.appendChild(factsList());
    var b = h("div", "btns");
    var a = h("a", "btn", "Apply for admission");
    a.href = "#apply";
    b.appendChild(a);
    d.appendChild(b);
    return d;
  };

  /* ---------- Admission form ---------- */
  var MOBILE = /^(\+91|91|0)?[6-9]\d{9}$/;
  var isMobile = function (v) { return MOBILE.test(String(v || "").replace(/[\s-]/g, "")); };

  function field(label, input, name, cls) {
    return '<label class="f' + (cls ? " " + cls : "") + '">' + label + input + '<span class="err" data-err="' + name + '"></span></label>';
  }
  function text(name, label, attrs, cls) {
    return field(label, '<input type="text" name="' + name + '" ' + (attrs || "") + ">", name, cls);
  }
  function tel(name, label) {
    return field(label, '<input type="tel" name="' + name + '" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile">', name);
  }
  function chips(name, values, legend) {
    return '<div class="grp" role="radiogroup" aria-label="' + legend + '"><span class="grp-label">' + legend + '</span><div class="ages">' +
      values.map(function (v, i) {
        return '<span><input type="radio" name="' + name + '" id="' + name + i + '" value="' + v + '"><label for="' + name + i + '">' + v + "</label></span>";
      }).join("") + '</div><span class="err" data-err="' + name + '"></span></div>';
  }
  function scheduleCards() {
    return '<div class="grp" role="radiogroup" aria-label="Schedule"><span class="grp-label">Schedule</span><div class="optgrid">' +
      S.schedules.map(function (s, i) {
        return '<span class="optc" data-for="' + s.for.join("|") + '" style="--c:' + SCHED_COLOURS[i % 3] + '"><input type="radio" name="schedule" id="sc' + i + '" value="' + s.name + '">' +
          '<label for="sc' + i + '"><strong>' + s.short + '</strong><span>' + s.time + "</span></label></span>";
      }).join("") + '</div><span class="err" data-err="schedule"></span></div>';
  }

  function ageText(dob) {
    var d = new Date(dob), n = new Date();
    if (isNaN(d) || d > n) return "";
    var m = (n.getFullYear() - d.getFullYear()) * 12 + n.getMonth() - d.getMonth() - (n.getDate() < d.getDate() ? 1 : 0);
    var y = Math.floor(m / 12), r = m % 12;
    return (y ? y + (y === 1 ? " year " : " years ") : "") + (r || !y ? r + (r === 1 ? " month" : " months") : "");
  }

  X.apply = function (w) {
    var today = new Date().toISOString().slice(0, 10);
    var oldest = new Date(Date.now() - 20 * 31557600000).toISOString().slice(0, 10);

    w.appendChild(h("p", null, 'Fields marked * are needed. Prefer to apply in person? Visit the office and our team will help.'));

    var f = h("form", "apply-form",
      '<div class="hp" aria-hidden="true"><label>Company<input type="text" name="company" tabindex="-1" autocomplete="off"></label></div>' +

      '<fieldset class="sec" style="--c:var(--blue)"><legend>Child’s details</legend>' +
        text("childName", "Child’s full name *", 'autocomplete="off" maxlength="80"') +
        '<div class="cols">' +
          field("Date of birth *", '<input type="date" name="dob" min="' + oldest + '" max="' + today + '">', "dob") +
          field("Gender *", '<select name="gender"><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select>', "gender") +
          field("Age", '<input type="text" name="age" readonly tabindex="-1" placeholder="Shown from date of birth">', "age") +
        "</div>" +
        field("Joining date *", '<input type="date" name="joiningDate" min="' + today + '">', "joiningDate") +
        chips("programme", S.programmes, "Programme *") +
        scheduleCards() +
        '<p class="summary" id="fee-summary" aria-live="polite">Choose a programme to see its timings.</p>' +
      "</fieldset>" +

      '<fieldset class="sec" style="--c:var(--green)"><legend>Parent / guardian details</legend>' +
        text("fatherName", "Father’s name", 'autocomplete="off" maxlength="80"') +
        '<div class="cols">' + text("fatherOccupation", "Occupation", 'maxlength="60"') + tel("fatherMobile", "Mobile") + "</div>" +
        text("motherName", "Mother’s name", 'autocomplete="off" maxlength="80"') +
        '<div class="cols">' + text("motherOccupation", "Occupation", 'maxlength="60"') + tel("motherMobile", "Mobile") + "</div>" +
        '<span class="err" data-err="parent"></span>' +
        field("Email", '<input type="email" name="email" autocomplete="email" maxlength="120">', "email") +
        field("Residential address *", '<textarea name="address" rows="3" maxlength="300"></textarea>', "address") +
      "</fieldset>" +

      '<fieldset class="sec" style="--c:#ff7a00"><legend>Emergency &amp; health</legend>' +
        '<div class="cols">' + text("emergencyName", "Emergency contact name *", 'maxlength="80"') + tel("emergencyMobile", "Mobile *") + "</div>" +
        text("emergencyRelation", "Relationship to child *", 'maxlength="40"') +
        field("Allergies / medical conditions", '<textarea name="medical" rows="2" maxlength="300" placeholder="Write None if there are none"></textarea>', "medical") +
      "</fieldset>" +

      '<fieldset class="sec" style="--c:#8a1fc4"><legend>Declaration</legend>' +
        "<p>I confirm that the details above are correct and I agree to the following:</p>" +
        '<ul class="facts plain"><li>Fees are payable in advance every month, before the ' + S.feeDueDay + "th of the month.</li>" +
        "<li>Fee details and the registration fee are as explained by BrightPod’s admissions team.</li>" +
        "<li>The Playschool &amp; Nursery Kit will be provided at the time of joining (Playschool and Nursery).</li></ul>" +
        '<label class="row"><input type="checkbox" name="agree" value="1"> <span>I agree to the declaration above.</span></label>' +
        '<span class="err" data-err="agree"></span>' +
        '<div class="cols">' + text("signedBy", "Parent / guardian name (typed as signature) *", 'maxlength="80"') +
          text("place", "Place *", 'maxlength="60"') +
          field("Date", '<input type="text" name="date" readonly tabindex="-1" value="' + new Date().toLocaleDateString("en-IN") + '">', "date") +
        "</div>" +
      "</fieldset>" +

      '<button class="btn" type="submit">Submit application</button>');
    f.noValidate = true;
    w.appendChild(f);

    var q = function (n) { return f.elements[n]; };
    var errs = function (n) { return f.querySelector('[data-err="' + n + '"]'); };

    q("dob").addEventListener("change", function () { q("age").value = ageText(q("dob").value); });
    f.addEventListener("change", function () {
      var p = (f.querySelector("input[name=programme]:checked") || {}).value;
      f.querySelectorAll(".optc").forEach(function (c) {
        var ok = !p || c.dataset.for.split("|").indexOf(p) > -1;
        c.style.display = ok ? "" : "none";
        if (!ok) c.querySelector("input").checked = false;
      });
      var s = S.schedules.filter(function (x) { return x.name === (f.querySelector("input[name=schedule]:checked") || {}).value; })[0];
      document.getElementById("fee-summary").textContent = s
        ? "Timing: " + (s.label || s.name) + ", " + s.time + "."
        : "Choose a programme to see its timings.";
    });

    function validate() {
      var e = {}, v = function (n) { return String(q(n).value || "").trim(); }, checked = function (n) { return f.querySelector("input[name=" + n + "]:checked"); };
      if (!v("childName")) e.childName = "Enter your child’s full name.";
      var d = new Date(q("dob").value);
      if (!q("dob").value || isNaN(d) || d > new Date()) e.dob = "Choose a valid date of birth.";
      if (!v("gender")) e.gender = "Select a gender.";
      if (!q("joiningDate").value || q("joiningDate").value < today) e.joiningDate = "Choose a joining date from today onwards.";
      if (!checked("programme")) e.programme = "Choose a programme.";
      if (!checked("schedule")) e.schedule = "Choose a schedule.";
      ["fatherMobile", "motherMobile"].forEach(function (n) { if (v(n) && !isMobile(v(n))) e[n] = "Enter a valid 10-digit mobile number."; });
      var fatherOk = v("fatherName") && isMobile(v("fatherMobile")), motherOk = v("motherName") && isMobile(v("motherMobile"));
      if (!fatherOk && !motherOk) e.parent = "Give at least one parent’s name with a valid mobile number.";
      if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) e.email = "Enter a valid email address.";
      if (!v("address")) e.address = "Enter the residential address.";
      if (!v("emergencyName")) e.emergencyName = "Enter the emergency contact’s name.";
      if (!isMobile(v("emergencyMobile"))) e.emergencyMobile = "Enter a valid 10-digit mobile number.";
      if (!v("emergencyRelation")) e.emergencyRelation = "Enter the relationship to your child.";
      if (!q("agree").checked) e.agree = "Please tick to agree to the declaration.";
      if (!v("signedBy")) e.signedBy = "Type the parent or guardian’s name.";
      if (!v("place")) e.place = "Enter the place.";
      return e;
    }

    function showErrors(e) {
      f.querySelectorAll("[data-err]").forEach(function (s) { s.textContent = e[s.dataset.err] || ""; });
      var first = Object.keys(e)[0];
      if (!first) return;
      var el = errs(first);
      if (el) { el.scrollIntoView({ block: "center" }); var inp = q(first); if (inp && inp.focus) inp.focus({ preventScroll: true }); }
    }

    function clearError(ev) {
      var n = ev.target.name, s = n && errs(n);
      if (s) s.textContent = "";
      if (/^(father|mother)/.test(n || "")) errs("parent").textContent = "";
    }
    f.addEventListener("input", clearError);
    f.addEventListener("change", clearError);

    f.onsubmit = function (ev) {
      ev.preventDefault();
      var e = validate();
      showErrors(e);
      if (Object.keys(e).length) return;
      var data = {};
      new FormData(f).forEach(function (val, k) { data[k] = String(val).trim(); });
      data.agree = true;
      var btn = f.querySelector("button[type=submit]"), er = f.querySelector(".form-error");
      if (!er) { er = h("p", "err form-error"); er.setAttribute("role", "alert"); f.insertBefore(er, btn); }
      er.textContent = "";
      btn.disabled = true;
      btn.textContent = "Submitting…";
      BP.postJSON("/api/admissions", data).then(function (res) {
        confirmation(f, res, data);
      }, function (err) {
        if (err.fields) showErrors(err.fields);
        er.textContent = err.message;
        btn.disabled = false;
        btn.textContent = "Submit application";
        er.scrollIntoView({ block: "center" });
      });
    };
  };

  function confirmation(f, res, data) {
    var s = S.schedules.filter(function (x) { return x.name === data.schedule; })[0] || {};
    var d = h("div", "thanks ack");
    d.setAttribute("role", "status");
    d.innerHTML = "<h3>Application received</h3>" +
      '<p class="regno">Registration number <strong></strong></p>' +
      '<dl class="ack-list"></dl>' +
      "<p>Our team will call you to confirm your child’s seat. Please keep these ready for the office visit: birth certificate, recent photographs, parent ID proof, address proof and any earlier school record. " +
      "Our team will share the fee details at that time.</p>" +
      '<div class="btns noprint"></div>';
    d.querySelector(".regno strong").textContent = res.regNo;
    var rows = [
      ["Child", data.childName], ["Programme", data.programme],
      ["Schedule", s.name ? (s.label || s.name) + ", " + s.time : data.schedule],
      ["Joining date", data.joiningDate]
    ];
    var dl = d.querySelector(".ack-list");
    rows.forEach(function (r) {
      dl.appendChild(h("dt")).textContent = r[0];
      dl.appendChild(h("dd")).textContent = r[1];
    });
    var b = d.querySelector(".btns");
    var pr = h("button", "btn", "Print this acknowledgement");
    pr.type = "button";
    pr.onclick = function () { window.print(); };
    var home = h("a", "btn alt", "Back to home");
    home.href = "#home";
    b.appendChild(pr);
    b.appendChild(home);
    f.replaceWith(d);
    d.scrollIntoView({ block: "start" });
  }
})();

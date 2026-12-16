/* js code */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Home: hero slideshow with a pause control (WCAG 2.2.2) ---------- */
  var heroEl = document.getElementById("heroSlides");
  var heroToggle = document.getElementById("heroToggle");
  if (heroEl && window.bootstrap) {
    var hero = bootstrap.Carousel.getOrCreateInstance(heroEl, {
      interval: 3500,
      ride: reduceMotion ? false : "carousel",
      pause: "hover"
    });
    var playing = !reduceMotion;
    if (reduceMotion) { hero.pause(); }

    var setLabel = function () {
      heroToggle.textContent = playing ? "Pause slideshow" : "Play slideshow";
    };
    setLabel();

    heroToggle.addEventListener("click", function () {
      if (playing) { hero.pause(); } else { hero.cycle(); }
      playing = !playing;
      setLabel();
    });
  }

  /* ---------- Contact: Bootstrap validation, then send by email through FormSubmit ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    var alertBox = document.getElementById("formAlert");
    var submitBtn = form.querySelector('button[type="submit"]');
    var btnText = submitBtn.textContent;

    var showAlert = function (ok, text) {
      var icon = ok
        ? '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="#0E7C86"/><path d="M6.5 11.5l3 3 6-6.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        : '';
      alertBox.innerHTML =
        '<div class="alert ' + (ok ? 'alert-sent' : 'alert-danger') + ' alert-dismissible fade show" role="alert">' +
        icon + '<span>' + text + '</span>' +
        '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>';
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        var firstBad = form.querySelector(":invalid");
        if (firstBad) { firstBad.focus(); }
        return;
      }

      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = value; });
      data._replyto = data.email;

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending\u2026";
      alertBox.innerHTML = "";

      fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) { return res.json().then(function (json) { return { ok: res.ok, json: json }; }); })
        .then(function (r) {
          if (r.ok && String(r.json.success) === "true") {
            form.classList.remove("was-validated");
            form.reset();
            showAlert(true, "Message sent. Thanks for reaching out, I\'ll reply within two days.");
          } else {
            throw new Error("not sent");
          }
        })
        .catch(function () {
          showAlert(false, "Your message didn\'t go through, but what you wrote is still here. Try again in a moment, or email me directly at mb.branson@hotmail.com or b.maiab05@gmail.com.");
        })
        .then(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = btnText;
        });
    });
  }

  /* ---------- Gallery: in-page viewer (thumbnails swap into the viewer) ---------- */
  var viewer = document.getElementById("viewer");
  if (viewer) {
    var thumbs = Array.prototype.slice.call(document.querySelectorAll(".g-thumb"));
    var vImg = document.getElementById("viewerImg");
    var vTitle = document.getElementById("viewerTitle");
    var vMedium = document.getElementById("viewerMedium");
    var vCount = document.getElementById("viewerCount");
    var current = 0;

    var show = function (i, moveFocus) {
      current = (i + thumbs.length) % thumbs.length;
      var t = thumbs[current];
      vImg.src = t.getAttribute("data-src");
      vImg.alt = t.getAttribute("data-alt");
      vTitle.textContent = t.getAttribute("data-title");
      vMedium.textContent = t.getAttribute("data-medium");
      vCount.textContent = (current + 1) + " of " + thumbs.length;
      thumbs.forEach(function (b, n) {
        b.classList.toggle("is-current", n === current);
        if (n === current) { b.setAttribute("aria-current", "true"); } else { b.removeAttribute("aria-current"); }
      });
      if (moveFocus) {
        viewer.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        viewer.focus({ preventScroll: true });
      }
    };

    thumbs.forEach(function (b, n) {
      b.addEventListener("click", function () { show(n, true); });
    });
    document.getElementById("viewerPrev").addEventListener("click", function () { show(current - 1, false); });
    document.getElementById("viewerNext").addEventListener("click", function () { show(current + 1, false); });
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1, false); }
      if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1, false); }
    });
  }
})();

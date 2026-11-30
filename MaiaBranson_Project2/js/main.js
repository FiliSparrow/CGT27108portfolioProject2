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

  /* ---------- Contact: Bootstrap validation + success alert (form doesn't really send) ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    var alertBox = document.getElementById("formAlert");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        var firstBad = form.querySelector(":invalid");
        if (firstBad) { firstBad.focus(); }
        return;
      }
      form.classList.remove("was-validated");
      form.reset();
      alertBox.innerHTML =
        '<div class="alert alert-sent alert-dismissible fade show" role="alert">' +
        '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="#0E7C86"/><path d="M6.5 11.5l3 3 6-6.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<span>Message sent. Thanks for reaching out, I\'ll reply within two days.</span>' +
        '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>';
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

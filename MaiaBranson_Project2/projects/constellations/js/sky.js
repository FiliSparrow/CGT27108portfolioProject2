/* ==========================================================================
   The constellation game (constellation pages only)
   --------------------------------------------------------------------------
   How it plays
     • Select a star, then a second star. If the pair is joined in the real
       constellation, a line draws itself between them.
     • The first time a star is selected it changes from gold to its real
       colour (blue, white, yellow or orange).
     • A wrong pair shakes the star and shows a short message.
     • Draw every line and the constellation's artwork and name fade in,
       with a chime.
     • Hint, Undo and Start over help along the way. Progress is saved.

   Sections
     1. Setup: read the page and the constellation data
     2. Drawing the sky: background stars, constellation stars, lines
     3. Pointer and keyboard input
     4. Game rules: select, join, wrong pair, finish
     5. Toolbar: hint, undo, start over, sound
     6. Feedback: tooltip, messages, screen-reader announcements, progress
     7. Saving and restoring progress
     8. "Read the full myth" expand / collapse
   ========================================================================== */

(function () {
  "use strict";

  /* 1. Setup --------------------------------------------------------------- */
  const key = document.body.dataset.constellation;
  /* CONSTELLATIONS comes from js/constellations.js, loaded before this file */
  const data = typeof CONSTELLATIONS !== "undefined" ? CONSTELLATIONS[key] : null;
  const shared = window.ConstellationSite;
  if (!data || !shared) return;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const COLOUR_WORDS = { blue: "blue", white: "white", yellow: "yellow", orange: "orange" };
  const COLOUR_VALUES = { blue: "#9cc2ff", white: "#f6f7ff", yellow: "#fff08a", orange: "#ff9f5a" };

  const sky = document.getElementById("sky");
  const svg = document.getElementById("sky-svg");
  const tip = document.getElementById("star-tip");
  const message = document.getElementById("sky-message");
  const messageText = document.getElementById("sky-message-text");
  const status = document.getElementById("sky-status");
  const countText = document.getElementById("line-count");
  const progressFill = document.getElementById("progress-fill");
  const hintButton = document.getElementById("hint-button");
  const undoButton = document.getElementById("undo-button");
  const restartButton = document.getElementById("restart-button");
  const soundButton = document.getElementById("sound-button");
  const restartDialog = document.getElementById("restart-dialog");
  const restartDetail = document.getElementById("restart-detail");

  /* Game state */
  const starsByName = {};       /* name -> { data, el } */
  const drawn = [];             /* edges drawn so far, in order, e.g. ["Rigel", "Mintaka"] */
  const revealed = new Set();   /* stars whose real colour is showing */
  let selected = null;          /* the star waiting for a partner */
  let pointed = null;           /* the star under the pointer */
  let hinting = false;
  let messageTimer = null;
  const chime = new Audio("audio/chime.wav");
  chime.preload = "auto";

  /* The sky uses the game positions (gx, gy) with some room around them.
     Constellations traced from an artwork picture bring their own frame
     (in the picture's pixels) so the stars line up with the artwork. */
  const xs = data.stars.map(function (s) { return s.gx; });
  const ys = data.stars.map(function (s) { return s.gy; });
  const box = data.frame
    ? { x: data.frame[0], y: data.frame[1], w: data.frame[2], h: data.frame[3] }
    : {
        x: Math.min.apply(null, xs) - 10,
        y: Math.min.apply(null, ys) - 16,   /* extra room on top for the title */
        w: Math.max.apply(null, xs) - Math.min.apply(null, xs) + 20,
        h: Math.max.apply(null, ys) - Math.min.apply(null, ys) + 26
      };
  svg.setAttribute("viewBox", [box.x, box.y, box.w, box.h].join(" "));
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

  /* Star sizes scale with the sky so small and large constellations look alike */
  const unit = Math.max(box.w, box.h) / 100;

  /* 2. Drawing the sky ----------------------------------------------------- */
  function el(name, attributes) {
    const node = document.createElementNS(SVG_NS, name);
    Object.keys(attributes || {}).forEach(function (attr) {
      node.setAttribute(attr, attributes[attr]);
    });
    return node;
  }

  /* Faint background stars. A seeded random number generator means each
     constellation always gets the same scatter of stars. */
  function seededRandom(seedText) {
    let seed = 0;
    for (let i = 0; i < seedText.length; i += 1) seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0;
    return function () {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const random = seededRandom(key);
  const background = el("g", { "aria-hidden": "true" });
  for (let i = 0; i < 220; i += 1) {
    background.appendChild(el("circle", {
      class: "bg-star",
      cx: (box.x - box.w * 0.5 + random() * box.w * 2).toFixed(2),
      cy: (box.y - box.h * 0.3 + random() * box.h * 1.6).toFixed(2),
      r: ((random() < 0.85 ? 0.12 : 0.24) * unit).toFixed(3),
      opacity: (0.2 + random() * 0.45).toFixed(2)
    }));
  }
  svg.appendChild(background);

  /* The artwork (if any) sits under everything else and fades in when
     the constellation is complete */
  if (data.art) {
    svg.appendChild(el("image", {
      class: "sky-art",
      href: data.art.src,
      x: data.art.x,
      y: data.art.y,
      width: data.art.w,
      height: data.art.h,
      "aria-hidden": "true"
    }));
  }

  /* Layers: lines sit under the stars so the stars stay clickable */
  const linkLayer = el("g", { "aria-hidden": "true" });
  const guide = el("line", { class: "guide", "aria-hidden": "true" });
  const starLayer = el("g", { role: "group", "aria-label": data.name + ": " + data.stars.length + " stars to connect" });
  svg.appendChild(linkLayer);
  svg.appendChild(guide);
  svg.appendChild(starLayer);

  /* Each constellation star is a focusable button made of a halo, a core,
     a dashed focus ring and a gold selection ring */
  data.stars.forEach(function (star) {
    const core = Math.max(0.75, 1.55 - star.mag * 0.2) * unit;
    const group = el("g", {
      class: "star",
      tabindex: "0",
      role: "button",
      "aria-pressed": "false",
      "data-color": star.color,
      "data-revealed": "false"
    });
    const body = el("g", { class: "star-body" });
    body.appendChild(el("circle", { class: "star-hit", cx: star.gx, cy: star.gy, r: 4.5 * unit, fill: "transparent" }));
    body.appendChild(el("circle", { class: "star-halo", cx: star.gx, cy: star.gy, r: core * 2.2 }));
    body.appendChild(el("circle", { class: "star-core", cx: star.gx, cy: star.gy, r: core }));
    group.appendChild(body);
    group.appendChild(el("circle", { class: "star-focus", cx: star.gx, cy: star.gy, r: core + 2.2 * unit }));
    group.appendChild(el("circle", { class: "star-ring", cx: star.gx, cy: star.gy, r: core + 1.6 * unit, "stroke-width": 0.35 * unit }));
    starLayer.appendChild(group);
    starsByName[star.name] = { data: star, el: group };

    group.addEventListener("focus", function () { showTip(star.name); });
    group.addEventListener("blur", function () { if (pointed !== star.name) hideTip(); });
    group.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        choose(star.name);
      }
    });
  });

  function edgeKey(a, b) {
    return [a, b].sort().join("|");
  }
  const allEdges = new Set(data.edges.map(function (pair) { return edgeKey(pair[0], pair[1]); }));
  const totalLines = data.edges.length;

  function isDrawn(a, b) {
    const k = edgeKey(a, b);
    return drawn.some(function (pair) { return edgeKey(pair[0], pair[1]) === k; });
  }

  /* Lines left to draw from one star */
  function remainingFrom(name) {
    return data.edges.filter(function (pair) {
      return (pair[0] === name || pair[1] === name) && !isDrawn(pair[0], pair[1]);
    });
  }

  function addLine(a, b, animate) {
    const A = starsByName[a].data;
    const B = starsByName[b].data;
    const line = el("line", { class: "link", x1: A.gx, y1: A.gy, x2: B.gx, y2: B.gy, "data-edge": edgeKey(a, b) });
    line.style.strokeWidth = 0.45 * unit;
    if (animate && !shared.reduceMotion.matches) {
      const length = Math.hypot(B.gx - A.gx, B.gy - A.gy);
      line.style.setProperty("--len", length.toFixed(2));
      line.classList.add("is-new");
    }
    linkLayer.appendChild(line);
  }

  /* 3. Pointer and keyboard input ------------------------------------------
     Clicks and taps go to the nearest star within reach, so small or close
     stars are still easy to hit with a finger. */
  function toSkyPoint(event) {
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }

  function nearestStar(event) {
    const p = toSkyPoint(event);
    const pxPerUnit = svg.getBoundingClientRect().width / box.w;
    /* reach: whichever is larger, 4.5 sky units or 26 screen pixels */
    const reach = Math.max(4.5 * unit, 26 / Math.max(pxPerUnit, 0.01));
    let best = null;
    let bestDistance = Infinity;
    data.stars.forEach(function (star) {
      const d = Math.hypot(star.gx - p.x, star.gy - p.y);
      if (d < bestDistance) {
        bestDistance = d;
        best = star.name;
      }
    });
    return bestDistance <= reach ? best : null;
  }

  svg.addEventListener("click", function (event) {
    const name = nearestStar(event);
    if (name) {
      choose(name);
    } else if (selected) {
      setSelected(null);
      announce("Selection cleared.");
    }
  });

  svg.addEventListener("pointermove", function (event) {
    const name = nearestStar(event);
    if (name !== pointed) {
      if (pointed) starsByName[pointed].el.classList.remove("is-pointed");
      pointed = name;
      if (name) {
        starsByName[name].el.classList.add("is-pointed");
        showTip(name);
      } else {
        hideTip();
      }
    }
    sky.style.cursor = name ? "pointer" : "crosshair";
    /* the dashed guide line follows the pointer from the selected star */
    if (selected && event.pointerType === "mouse") {
      const p = toSkyPoint(event);
      const s = starsByName[selected].data;
      guide.setAttribute("x1", s.gx);
      guide.setAttribute("y1", s.gy);
      guide.setAttribute("x2", p.x);
      guide.setAttribute("y2", p.y);
      guide.style.strokeWidth = 0.3 * unit;
      guide.style.strokeDasharray = unit + " " + unit;
      guide.classList.add("is-visible");
    }
  });

  svg.addEventListener("pointerleave", function () {
    if (pointed) starsByName[pointed].el.classList.remove("is-pointed");
    pointed = null;
    guide.classList.remove("is-visible");
    if (!sky.contains(document.activeElement)) hideTip();
  });

  /* Escape lets go of the selected star */
  sky.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && selected) {
      setSelected(null);
      announce("Selection cleared.");
    }
  });

  /* 4. Game rules ---------------------------------------------------------- */
  function reveal(name) {
    if (revealed.has(name)) return;
    revealed.add(name);
    starsByName[name].el.setAttribute("data-revealed", "true");
  }

  function setSelected(name) {
    if (selected) {
      starsByName[selected].el.classList.remove("is-selected");
      starsByName[selected].el.setAttribute("aria-pressed", "false");
    }
    selected = name;
    if (name) {
      starsByName[name].el.classList.add("is-selected");
      starsByName[name].el.setAttribute("aria-pressed", "true");
    } else {
      guide.classList.remove("is-visible");
    }
    updateStars();
  }

  function choose(name) {
    const firstLook = !revealed.has(name);
    reveal(name);
    /* refresh the tooltip so it shows the newly revealed colour */
    if (tip.classList.contains("is-visible")) showTip(name);
    const colourNote = firstLook ? " It's a " + COLOUR_WORDS[starsByName[name].data.color] + " star." : "";

    if (!selected) {
      setSelected(name);
      announce(name + " selected." + colourNote + " Now choose a star to join it to.");
      save();
      return;
    }

    if (selected === name) {
      setSelected(null);
      announce("Selection cleared.");
      return;
    }

    const from = selected;
    if (!allEdges.has(edgeKey(from, name))) {
      wrongPair(name, colourNote);
      save();
      return;
    }

    if (isDrawn(from, name)) {
      showMessage(from + " and " + name + " are already joined.");
      setSelected(name);
      save();
      return;
    }

    /* A correct pair: draw the line and carry on from the second star */
    drawn.push([from, name]);
    addLine(from, name, true);
    setSelected(name);
    updateProgress();
    save();

    if (drawn.length === totalLines) {
      finish(true);
    } else {
      announce("Line drawn from " + from + " to " + name + "." + colourNote + " " + drawn.length + " of " + totalLines + " lines.");
    }
  }

  function wrongPair(name, colourNote) {
    const star = starsByName[name].el;
    star.classList.remove("is-wrong");
    /* restart the shake animation even if it is already running */
    void star.getBoundingClientRect();
    star.classList.add("is-wrong");
    setTimeout(function () { star.classList.remove("is-wrong"); }, 320);
    showMessage("Those two stars aren't joined. Try another one.");
    announce(selected + " and " + name + " aren't joined." + colourNote + " " + selected + " is still selected.");
  }

  function finish(justNow) {
    sky.classList.add("is-complete");
    setSelected(null);
    if (justNow) {
      const state = shared.loadState();
      state.progress[key] = state.progress[key] || {};
      state.progress[key].done = true;
      shared.saveState(state);
      save();
      shared.refreshCards();
      showMessage("You traced " + data.name + "! Read its story beside the sky.", 5000);
      announce("You traced all " + totalLines + " lines. " + data.name + ", " + data.title + ", is complete.");
      if (shared.loadState().sound !== false) {
        chime.currentTime = 0;
        chime.play().catch(function () { /* the browser blocked sound; nothing to do */ });
      }
    }
  }

  /* 5. Toolbar ------------------------------------------------------------- */

  /* Hint: dim finished stars and pulse one that still needs a line */
  hintButton.addEventListener("click", function () {
    hinting = !hinting;
    hintButton.setAttribute("aria-pressed", String(hinting));
    sky.classList.toggle("is-hinting", hinting);
    updateStars();
    if (hinting) {
      const target = sky.querySelector(".star.is-hint");
      const name = target ? target.getAttribute("data-name") : null;
      showMessage(name ? "Hint on. Try the glowing star: " + name + "." : "Hint on.");
      announce(name ? "Hint on. Try " + name + "." : "Hint on.");
    } else {
      announce("Hint off.");
    }
  });

  /* Undo: take away the last line */
  undoButton.addEventListener("click", function () {
    const last = drawn.pop();
    if (!last) return;
    const line = linkLayer.querySelector('[data-edge="' + edgeKey(last[0], last[1]) + '"]');
    if (line) {
      if (shared.reduceMotion.matches) {
        line.remove();
      } else {
        line.classList.remove("is-new");
        line.classList.add("is-leaving");
        setTimeout(function () { line.remove(); }, 150);
      }
    }
    sky.classList.remove("is-complete");
    setSelected(last[0]);
    updateProgress();
    save();
    announce("Removed the line from " + last[0] + " to " + last[1] + ". " + drawn.length + " of " + totalLines + " lines.");
  });

  /* Start over: always confirm first, because it can't be undone */
  restartButton.addEventListener("click", function () {
    const lines = drawn.length === 1 ? "the 1 line" : "the " + drawn.length + " lines";
    restartDetail.textContent = "This clears " + lines + " you've drawn and turns the stars back to gold. Your traced seal on the card stays.";
    shared.openDialog(restartDialog, restartButton);
  });

  restartDialog.addEventListener("close", function () {
    if (restartDialog.returnValue !== "restart") return;
    drawn.length = 0;
    revealed.clear();
    linkLayer.textContent = "";
    sky.classList.remove("is-complete");
    data.stars.forEach(function (star) {
      starsByName[star.name].el.setAttribute("data-revealed", "false");
    });
    setSelected(null);
    updateProgress();
    save();
    showMessage("Fresh sky. Choose any star to begin.");
    announce(data.name + " has been cleared. Choose any star to begin.");
    /* the Start over button is now disabled, so move focus to the first star */
    setTimeout(function () { starLayer.querySelector(".star").focus(); }, 0);
  });

  /* Sound: on by default; the choice is remembered */
  function setSound(on) {
    soundButton.setAttribute("aria-pressed", String(on));
    soundButton.querySelector(".btn-label").textContent = on ? "Sound on" : "Sound off";
    soundButton.querySelector(".icon-sound-on").style.display = on ? "" : "none";
    soundButton.querySelector(".icon-sound-off").style.display = on ? "none" : "";
  }
  soundButton.addEventListener("click", function () {
    const state = shared.loadState();
    state.sound = state.sound === false;
    shared.saveState(state);
    setSound(state.sound);
    announce(state.sound ? "Sound on." : "Sound off.");
  });
  setSound(shared.loadState().sound !== false);

  /* 6. Feedback ------------------------------------------------------------ */
  function showTip(name) {
    const star = starsByName[name].data;
    const isRevealed = revealed.has(name);
    tip.textContent = "";
    const strong = document.createElement("strong");
    strong.textContent = star.name;
    tip.appendChild(strong);
    if (isRevealed) {
      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.background = COLOUR_VALUES[star.color];
      tip.appendChild(document.createTextNode(" ·"));
      tip.appendChild(swatch);
      tip.appendChild(document.createTextNode(COLOUR_WORDS[star.color]));
    }
    tip.appendChild(document.createTextNode(" · magnitude " + star.mag));

    /* position the tooltip above the star, or below it near the top edge */
    const skyRect = sky.getBoundingClientRect();
    const matrix = svg.getScreenCTM();
    const x = star.gx * matrix.a + matrix.e - skyRect.left;
    const y = star.gy * matrix.d + matrix.f - skyRect.top;
    tip.classList.add("is-visible");
    const half = tip.offsetWidth / 2 + 8;
    tip.style.left = Math.min(Math.max(x, half), skyRect.width - half) + "px";
    tip.style.top = y + "px";
    tip.classList.toggle("is-below", y < 60);
  }

  function hideTip() {
    tip.classList.remove("is-visible");
  }

  function showMessage(text, duration) {
    messageText.textContent = text;
    message.classList.add("is-visible");
    clearTimeout(messageTimer);
    messageTimer = setTimeout(function () {
      message.classList.remove("is-visible");
    }, duration || 3000);
  }

  /* Polite live region: screen readers hear what just happened */
  function announce(text) {
    status.textContent = "";
    setTimeout(function () { status.textContent = text; }, 30);
  }

  /* Keep every star's label, finished state and hint glow up to date */
  function updateStars() {
    let hintTarget = null;
    if (selected && remainingFrom(selected).length) {
      const pair = remainingFrom(selected)[0];
      hintTarget = pair[0] === selected ? pair[1] : pair[0];
    } else {
      const open = data.stars.find(function (s) { return remainingFrom(s.name).length > 0; });
      hintTarget = open ? open.name : null;
    }

    data.stars.forEach(function (star) {
      const node = starsByName[star.name].el;
      const total = data.edges.filter(function (p) { return p[0] === star.name || p[1] === star.name; }).length;
      const left = remainingFrom(star.name).length;
      node.setAttribute("data-name", star.name);
      node.classList.toggle("is-finished", left === 0);
      node.classList.toggle("is-hint", star.name === hintTarget);
      const colour = revealed.has(star.name) ? COLOUR_WORDS[star.color] + " star, " : "";
      node.setAttribute("aria-label", star.name + ", " + colour + "magnitude " + star.mag + ". " + (total - left) + " of " + total + " lines drawn." + (selected === star.name ? " Selected." : ""));
    });
  }

  function updateProgress() {
    countText.textContent = drawn.length + " of " + totalLines + " lines";
    progressFill.style.transform = "scaleX(" + drawn.length / totalLines + ")";
    undoButton.disabled = drawn.length === 0;
    restartButton.disabled = drawn.length === 0 && revealed.size === 0;
    updateStars();
  }

  /* 7. Saving and restoring progress ---------------------------------------- */
  function save() {
    const state = shared.loadState();
    const entry = state.progress[key] || {};
    entry.lines = drawn.slice();
    entry.revealed = Array.from(revealed);
    state.progress[key] = entry;
    shared.saveState(state);
    restartButton.disabled = drawn.length === 0 && revealed.size === 0;
  }

  (function restore() {
    const entry = shared.loadState().progress[key];
    if (entry) {
      (entry.revealed || []).forEach(function (name) {
        if (starsByName[name]) reveal(name);
      });
      (entry.lines || []).forEach(function (pair) {
        if (starsByName[pair[0]] && starsByName[pair[1]] && allEdges.has(edgeKey(pair[0], pair[1])) && !isDrawn(pair[0], pair[1])) {
          drawn.push([pair[0], pair[1]]);
          addLine(pair[0], pair[1], false);
        }
      });
    }
    updateProgress();
    if (drawn.length === totalLines) finish(false);
  })();

  /* Hydra on phones: its sky scrolls sideways, so start at the snake's head
     (the right-hand end), where "How to find it" begins */
  const scroller = sky.closest(".sky-scroll");
  if (scroller && scroller.scrollWidth > scroller.clientWidth) {
    scroller.scrollLeft = scroller.scrollWidth;
  }

  /* 8. Read the full myth ---------------------------------------------------- */
  const mythButton = document.getElementById("myth-toggle");
  const mythMore = document.getElementById("myth-more");
  if (mythButton && mythMore) {
    mythButton.addEventListener("click", function () {
      const open = mythButton.getAttribute("aria-expanded") !== "true";
      mythButton.setAttribute("aria-expanded", String(open));
      mythButton.querySelector(".label").textContent = open ? "Show less" : "Read the full myth";
      if (open) {
        mythMore.hidden = false;
        mythMore.classList.remove("is-closing");
        void mythMore.offsetHeight; /* let the browser see the start state first */
        mythMore.classList.add("is-open");
      } else {
        mythMore.classList.remove("is-open");
        mythMore.classList.add("is-closing");
        setTimeout(function () {
          if (mythButton.getAttribute("aria-expanded") === "false") mythMore.hidden = true;
        }, shared.reduceMotion.matches ? 0 : 150);
      }
    });
  }
})();

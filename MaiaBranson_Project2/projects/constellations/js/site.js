/* ==========================================================================
   Shared behaviour (every page)
   --------------------------------------------------------------------------
     1. Saved progress (localStorage helpers used by every page)
     2. Phone menu: open and close the navigation
     3. Dialogs: open with a fade, close with a fade, return focus
     4. How to play pop-up (nav link, toolbar button, first visit)
     5. Card grid: traced seals and the "You've traced…" line
     6. Card animations: deal on load, flip-and-open on click
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 1. Saved progress ------------------------------------------------------
     Everything is stored under one key so the whole site shares it:
       { progress: { orion: { lines: [[a, b], …], revealed: [names], done: true } },
         sound: true, seenHelp: true }
     Storage can be blocked (private windows, some file:// setups), so every
     read and write is wrapped and the site still works without it. */
  const STORAGE_KEY = "constellation-cards-v1";

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved === "object") {
        saved.progress = saved.progress || {};
        return saved;
      }
    } catch (error) {
      /* fall through to a fresh state */
    }
    return { progress: {}, sound: true, seenHelp: false };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* progress just won't persist between visits */
    }
  }

  /* 2. Phone menu ---------------------------------------------------------- */
  const menuButton = document.querySelector(".menu-toggle");
  const navList = document.getElementById("site-menu");

  function setMenu(open) {
    if (!menuButton || !navList) return;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    navList.classList.toggle("is-open", open);
  }

  if (menuButton && navList) {
    menuButton.addEventListener("click", function () {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      setMenu(open);
      if (open) {
        const first = navList.querySelector("a, button");
        if (first) first.focus();
      }
    });

    /* Escape closes the menu and puts focus back on the button */
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navList.classList.contains("is-open")) {
        setMenu(false);
        menuButton.focus();
      }
    });

    /* Clicking anywhere outside the menu closes it */
    document.addEventListener("click", function (event) {
      if (navList.classList.contains("is-open") && !event.target.closest(".site-header")) {
        setMenu(false);
      }
    });
  }

  /* 3. Dialogs -------------------------------------------------------------
     Native <dialog> keeps keyboard focus inside while open. These helpers
     add the fade-out and send focus back to whatever opened the dialog. */
  function openDialog(dialog, trigger) {
    if (!dialog || dialog.open) return;
    dialog._trigger = trigger || document.activeElement;
    dialog.classList.remove("is-closing");
    dialog.showModal();
    const preferred = dialog.querySelector("[data-autofocus]");
    if (preferred) preferred.focus();
  }

  function closeDialog(dialog, returnValue) {
    if (!dialog || !dialog.open || dialog.classList.contains("is-closing")) return;
    const finish = function () {
      dialog.classList.remove("is-closing");
      dialog.close(returnValue || "");
      const trigger = dialog._trigger;
      if (trigger && document.contains(trigger) && typeof trigger.focus === "function") {
        trigger.focus();
      }
    };
    if (reduceMotion.matches) {
      finish();
      return;
    }
    dialog.classList.add("is-closing");
    setTimeout(finish, 150);
  }

  document.querySelectorAll("dialog").forEach(function (dialog) {
    /* Escape: use our animated close instead of the instant default */
    dialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeDialog(dialog, "cancel");
    });
    /* A click on the dimmed backdrop closes the dialog too */
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeDialog(dialog, "cancel");
    });
    dialog.querySelectorAll("[data-close]").forEach(function (button) {
      button.addEventListener("click", function () {
        closeDialog(dialog, button.value || "cancel");
      });
    });
  });

  /* 4. How to play pop-up -------------------------------------------------- */
  const helpDialog = document.getElementById("help-dialog");

  document.querySelectorAll("[data-open-help]").forEach(function (button) {
    button.addEventListener("click", function () {
      /* If it was opened from the phone menu, focus returns to the menu button
         afterwards (the menu itself closes) */
      const fromPhoneMenu = navList && navList.contains(button) && menuButton && menuButton.offsetParent;
      setMenu(false);
      openDialog(helpDialog, fromPhoneMenu ? menuButton : button);
    });
  });

  /* On a constellation page, show the instructions once on the very first visit */
  if (helpDialog && document.body.dataset.constellation) {
    const state = loadState();
    if (!state.seenHelp) {
      state.seenHelp = true;
      saveState(state);
      setTimeout(function () {
        openDialog(helpDialog, document.querySelector(".sky [tabindex]"));
      }, 400);
    }
  }

  /* 5. Card grid: seals and progress ---------------------------------------- */
  function refreshCards() {
    const progress = loadState().progress;
    const total = 6;
    let traced = 0;
    Object.keys(progress).forEach(function (key) {
      if (progress[key] && progress[key].done) traced += 1;
    });

    document.querySelectorAll(".card[data-key]").forEach(function (card) {
      const done = Boolean(progress[card.dataset.key] && progress[card.dataset.key].done);
      card.classList.toggle("is-traced", done);
      const status = card.querySelector(".card-status");
      if (status) status.textContent = done ? "Traced" : "";
    });

    document.querySelectorAll("[data-progress-line]").forEach(function (line) {
      if (traced === 0) {
        line.textContent = "You haven't traced any constellations yet. Choose a card to begin.";
      } else if (traced === total) {
        line.textContent = "You've traced all 6 constellations. The whole deck is yours.";
      } else {
        line.textContent = "You've traced " + traced + " of " + total + " constellations";
      }
    });
  }
  refreshCards();

  /* 6. Card animations ----------------------------------------------------- */

  /* Deal: number each card so the CSS can stagger them, then start the animation */
  const dealGrid = document.querySelector("[data-deal]");
  if (dealGrid && !reduceMotion.matches) {
    dealGrid.querySelectorAll(".card-slot").forEach(function (slot, index) {
      slot.style.setProperty("--i", index);
    });
    dealGrid.classList.add("card-grid--deal");
  }

  /* Open: flip the card over, let it grow and fade, then go to its page.
     Ctrl/Cmd/Shift clicks and middle clicks still open new tabs as usual. */
  document.querySelectorAll(".card[href]").forEach(function (card) {
    card.addEventListener("click", function (event) {
      if (reduceMotion.matches || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      if (card.classList.contains("is-opening")) return;
      card.classList.add("is-opening");
      const go = function () {
        window.location.href = card.href;
      };
      card.addEventListener("animationend", go, { once: true });
      setTimeout(go, 800); /* safety net if animationend never fires */
    });
  });

  /* Coming back with the browser's Back button can restore the page mid-flip */
  window.addEventListener("pageshow", function () {
    document.querySelectorAll(".card.is-opening").forEach(function (card) {
      card.classList.remove("is-opening");
    });
    refreshCards();
  });

  /* Shared with js/sky.js */
  window.ConstellationSite = {
    loadState: loadState,
    saveState: saveState,
    openDialog: openDialog,
    closeDialog: closeDialog,
    refreshCards: refreshCards,
    reduceMotion: reduceMotion
  };
})();

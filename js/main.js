/* =========================================================
   Earbug Marketing Site — Shared Behaviour
   Mobile nav, dropdown submenus, scroll-reveal animation,
   and the "Get the App" modal with platform toggle.
   ========================================================= */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Mobile nav toggle ---------------- */
  var navToggle = document.querySelector("[data-nav-toggle]");
  var primaryNav = document.querySelector("[data-primary-nav]");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    // Close mobile nav when a plain link is clicked (but not submenu
    // triggers like About/Features/Platforms — those only toggle their
    // submenu open/closed; see the dropdown handler below).
    primaryNav.querySelectorAll("a.nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        if (link.closest(".has-submenu")) return;
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* ---------------- Dropdown submenus (Features / Platforms) ---------------- */
  var submenuParents = document.querySelectorAll(".has-submenu");

  submenuParents.forEach(function (parent) {
    var trigger = parent.querySelector(".nav-link");
    if (!trigger) return;

    trigger.addEventListener("click", function (event) {
      // On small screens (where hover doesn't apply) treat as toggle
      if (window.innerWidth <= 860) {
        event.preventDefault();
        var expanded = parent.getAttribute("aria-expanded") === "true";

        // Close sibling submenus
        submenuParents.forEach(function (sibling) {
          if (sibling !== parent) sibling.setAttribute("aria-expanded", "false");
        });

        parent.setAttribute("aria-expanded", String(!expanded));
      }
    });

    // Close on Escape
    parent.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        parent.setAttribute("aria-expanded", "false");
        trigger.focus();
      }
    });
  });

  // Close any open submenu when clicking outside (desktop keyboard use)
  document.addEventListener("click", function (event) {
    submenuParents.forEach(function (parent) {
      if (!parent.contains(event.target)) {
        parent.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ---------------- Scroll-reveal animation ---------------- */
  var revealEls = document.querySelectorAll(".reveal");

  if (revealEls.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
      );
      revealEls.forEach(function (el) { observer.observe(el); });
    }
  }

  /* ---------------- "Get the App" modal ---------------- */
  var modalOverlay = document.querySelector("[data-app-modal]");
  var modalOpenButtons = document.querySelectorAll("[data-open-app-modal]");
  var modalCloseButtons = document.querySelectorAll("[data-close-app-modal]");
  var lastFocusedEl = null;

  function openModal() {
    if (!modalOverlay) return;
    lastFocusedEl = document.activeElement;
    modalOverlay.classList.add("is-open");
    modalOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    var firstFocusable = modalOverlay.querySelector("button, a[href]");
    if (firstFocusable) firstFocusable.focus();
  }

  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove("is-open");
    modalOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  modalOpenButtons.forEach(function (btn) {
    btn.addEventListener("click", openModal);
  });
  modalCloseButtons.forEach(function (btn) {
    btn.addEventListener("click", closeModal);
  });

  if (modalOverlay) {
    modalOverlay.addEventListener("click", function (event) {
      if (event.target === modalOverlay) closeModal();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && modalOverlay.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  /* ---------------- Footer year ---------------- */
  var yearEl = document.querySelector("[data-current-year]");
  if (yearEl) {
    var specYear = 2026; // matches the spec's footer copyright year
    yearEl.textContent = String(Math.max(specYear, new Date().getFullYear()));
  }
})();

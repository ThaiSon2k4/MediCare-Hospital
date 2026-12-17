/* ==========================================================================
   MediCare Hospital — Navigation Behaviour
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Header shadow on scroll ---------- */
  function initHeaderState() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ---------- Mark active nav link based on current page ---------- */
  function initActiveLink() {
    const links = document.querySelectorAll(".main-nav .nav-link");
    if (!links.length) return;

    let current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    // Detail pages live under their parent navigation sections.
    if (current === "doctor-details.html") current = "doctors.html";
    if (current === "department-details.html") current = "departments.html";
    let matched = false;

    links.forEach((link) => {
      const href = (link.getAttribute("href") || "").split("/").pop().toLowerCase();
      if (href === current && !matched) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
        matched = true;
      } else {
        link.classList.remove("active");
      }
    });
  }

  /* ---------- Highlight nav link of section in view (home page only) ---------- */
  function initScrollSpy() {
    const links = document.querySelectorAll('.main-nav .nav-link[href^="#"]');
    if (!links.length || !("IntersectionObserver" in window)) return;

    const sections = [];
    links.forEach((link) => {
      const id = link.getAttribute("href");
      const section = document.querySelector(id);
      if (section) sections.push({ id, section, link });
    });
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => l.classList.remove("active"));
          const active = sections.find((s) => s.id === "#" + entry.target.id);
          if (active) active.link.classList.add("active");
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s.section));
  }

  function init() {
    initHeaderState();
    initActiveLink();
    initScrollSpy();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

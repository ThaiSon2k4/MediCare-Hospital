/* ==========================================================================
   MediCare Hospital — Services Page
   Search, category filtering and clear-filters behaviour.
   ========================================================================== */
(function () {
  "use strict";

  const searchInput = document.getElementById("serviceSearch");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn[data-category]"));
  const cards = Array.from(document.querySelectorAll(".service-card-item"));
  const noResults = document.getElementById("noResults");
  const clearButtons = Array.from(document.querySelectorAll(".js-clear-filters"));
  const resultsCount = document.getElementById("resultsCount");

  if (!cards.length) return;

  let activeCategory = "all";

  function applyFilters() {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visible = 0;

    cards.forEach(function (card) {
      const name = (card.dataset.name || "").toLowerCase();
      const category = card.dataset.category || "";
      const matchesSearch = !query || name.indexOf(query) !== -1;
      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const show = matchesSearch && matchesCategory;

      card.style.display = show ? "" : "none";
      if (show) visible += 1;
    });

    if (resultsCount) {
      resultsCount.textContent = "Showing " + visible + " of " + cards.length + " services";
    }
    if (noResults) {
      noResults.classList.toggle("visible", visible === 0);
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeCategory = button.dataset.category;
      filterButtons.forEach(function (b) {
        b.classList.toggle("active", b === button);
      });
      applyFilters();
    });
  });

  clearButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (searchInput) searchInput.value = "";
      activeCategory = "all";
      filterButtons.forEach(function (b) {
        b.classList.toggle("active", b.dataset.category === "all");
      });
      applyFilters();
      if (searchInput) searchInput.focus();
    });
  });

  applyFilters();
})();

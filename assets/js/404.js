/* ==========================================================================
   MediCare Hospital — 404 Page
   Safe "Go Back" behaviour with a fallback to the home page.
   ========================================================================== */
(function () {
  "use strict";

  var backButton = document.getElementById("goBackBtn");
  if (!backButton) return;

  function goHome() {
    window.location.assign("index.html");
  }

  backButton.addEventListener("click", function () {
    // Only step back when the previous page belongs to this site. A fresh tab
    // or a cross-origin referrer should fall back to the home page instead.
    var referrer = document.referrer || "";
    var sameSite = false;
    if (referrer) {
      try {
        sameSite = new URL(referrer, window.location.href).origin === window.location.origin;
      } catch (error) {
        sameSite = false;
      }
    }

    if (!sameSite || !window.history || window.history.length <= 1) {
      goHome();
      return;
    }

    window.history.back();

    // If the browser did not navigate away (e.g. history came from another
    // origin), fall back to the home page after a short, harmless delay.
    window.setTimeout(function () {
      var path = (window.location.pathname || "").toLowerCase();
      if (path.indexOf("404.html") !== -1) goHome();
    }, 500);
  });
})();

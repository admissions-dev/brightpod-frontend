/* BrightPod – fills the static placeholders from site-data.js, then starts the router. */
(function () {
  "use strict";
  var S = window.BP_SITE;
  document.querySelectorAll("[data-fee-cards]").forEach(BP.fillFeeCards);
  document.querySelectorAll("[data-contact]").forEach(BP.contactLinks);
  document.querySelectorAll("[data-due-day]").forEach(function (e) { e.textContent = S.feeDueDay + "th"; });
  document.querySelectorAll("[data-site-location]").forEach(function (e) { e.textContent = S.location; });
  BP.start();
})();

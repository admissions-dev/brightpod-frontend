/* API base URL for the BrightPod backend.
   - Served by backend on :3000 → same origin ("")
   - Separate frontend (:8080) or file:// open → http://localhost:3000
*/
(function () {
  var apiBase = "http://localhost:3000";
  try {
    if (typeof location !== "undefined" && /^https?:$/i.test(location.protocol)) {
      if (location.port === "3000" || /:3000$/i.test(location.host)) apiBase = "";
    }
  } catch (e) { /* ignore */ }
  window.BP_CONFIG = { apiBase: apiBase };
})();

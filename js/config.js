
/* API base URL for the BrightPod backend.
   - Local development: http://localhost:3000
   - Production: Vercel backend
   - Served by backend on port 3000: same origin
*/
(function () {
  var apiBase = "https://brightpod-backend.vercel.app";

  try {
    if (typeof location !== "undefined") {
      if (
        location.hostname === "localhost" ||
        location.hostname === "127.0.0.1" ||
        location.protocol === "file:"
      ) {
        apiBase = location.port === "3000"
          ? ""
          : "http://localhost:3000";
      }
    }
  } catch (e) { /* ignore */ }

  window.BP_CONFIG = { apiBase: apiBase };
})();

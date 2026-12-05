// Set this to the base URL of YOUR authorized media API.
window.MEDIA_CONFIG = {
  apiBaseUrl: "",
  useDemoData: true
};
// Expected API contract:
// GET /catalog?type=movie|series|all
// GET /search?q=...
// GET /items/{id}/play -> { "url": "https://...", "mimeType": "video/mp4" }

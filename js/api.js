(function () {
  "use strict";
  const cfg = window.NETMIRROR_CONFIG || {};
  const base = String(cfg.apiBaseUrl || "").replace(/\/+$/, "");
  const demoItems = [
    { id: "demo-01", title: "Sample Film One", type: "movie", year: 2025, description: "Demo catalogue item. Connect your authorized media catalogue to replace this sample.", poster: "", playbackAvailable: false },
    { id: "demo-02", title: "Sample Series", type: "series", year: 2024, description: "Demo series item for testing the TV interface.", poster: "", playbackAvailable: false },
    { id: "demo-03", title: "Sample Documentary", type: "movie", year: 2023, description: "Demo documentary item for testing search and navigation.", poster: "", playbackAvailable: false }
  ];

  async function request(path, options) {
    if (!base) throw new Error("Media API is not configured. Set apiBaseUrl in js/config.js.");
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), cfg.requestTimeoutMs || 12000) : null;
    try {
      const response = await fetch(base + path, Object.assign({
        headers: { "Accept": "application/json" },
        credentials: "omit"
      }, options || {}, controller ? { signal: controller.signal } : {}));
      if (!response.ok) throw new Error("Media API returned HTTP " + response.status);
      return await response.json();
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  function catalog(type) {
    if (!base && cfg.demoMode !== false) {
      return Promise.resolve(demoItems.filter(item => !type || type === "all" || item.type === type));
    }
    return request("/api/v1/catalog" + (type && type !== "all" ? "?type=" + encodeURIComponent(type) : ""));
  }

  function search(query) {
    const q = String(query || "").trim();
    if (!q) return Promise.resolve([]);
    if (!base && cfg.demoMode !== false) {
      return Promise.resolve(demoItems.filter(item => item.title.toLowerCase().includes(q.toLowerCase())));
    }
    return request("/api/v1/search?q=" + encodeURIComponent(q));
  }

  function details(id) {
    return request("/api/v1/items/" + encodeURIComponent(id));
  }

  async function playback(id) {
    const data = await request("/api/v1/items/" + encodeURIComponent(id) + "/playback");
    if (!data || !data.url) throw new Error("The authorized playback API did not return a media URL.");
    const url = new URL(data.url, base);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Unsupported playback URL scheme.");
    return { url: url.href, mimeType: data.mimeType || "application/vnd.apple.mpegurl", title: data.title || "" };
  }

  window.MediaAPI = { catalog, search, details, playback, isConfigured: !!base };
})();

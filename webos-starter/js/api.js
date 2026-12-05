(function () {
  const demo = [
    {id:"demo-1", title:"Sample Movie One", type:"movie", year:"2025", genre:"Adventure", description:"Demo card only. Connect your licensed catalogue API to show real titles.", featured:true},
    {id:"demo-2", title:"Sample Series", type:"series", year:"2024", genre:"Drama", description:"A placeholder series entry for testing TV navigation."},
    {id:"demo-3", title:"Sample Documentary", type:"movie", year:"2023", genre:"Documentary", description:"Replace this sample with content you own or are licensed to distribute."},
    {id:"demo-4", title:"Sample Series Two", type:"series", year:"2022", genre:"Mystery", description:"Demo entry. No video stream is bundled with this app."}
  ];

  async function request(path) {
    const base = (window.MEDIA_CONFIG.apiBaseUrl || "").replace(/\\/$/, "");
    if (!base) throw new Error("API base URL is not configured.");
    const response = await fetch(base + path, {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "no-store"
    });
    const body = await response.text();
    if (!response.ok) {
      let message = "API request failed: " + response.status;
      try {
        const parsed = JSON.parse(body);
        if (parsed && parsed.error) message = parsed.error;
      } catch (_) {}
      throw new Error(message);
    }
    try {
      return JSON.parse(body);
    } catch (_) {
      throw new Error("API returned invalid JSON.");
    }
  }

  function asItems(value) {
    const items = Array.isArray(value) ? value : value && value.items;
    if (!Array.isArray(items)) throw new Error("API response must be an array or an object with an items array.");
    return items.filter(item => item && item.id != null && typeof item.title === "string");
  }

  function validatePlayback(value) {
    if (!value || typeof value.url !== "string") throw new Error("Provider did not return a playback URL.");
    let parsed;
    try { parsed = new URL(value.url); } catch (_) { throw new Error("Provider returned an invalid playback URL."); }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new Error("Only HTTP or HTTPS media URLs are supported.");
    }
    return {
      url: parsed.href,
      mimeType: typeof value.mimeType === "string" ? value.mimeType : ""
    };
  }

  window.MediaAPI = {
    async catalog(type) {
      if (window.MEDIA_CONFIG.useDemoData || !window.MEDIA_CONFIG.apiBaseUrl)
        return demo.filter(x => !type || type === "all" || x.type === type);
      return asItems(await request("/catalog?type=" + encodeURIComponent(type || "all")));
    },
    async search(query) {
      if (window.MEDIA_CONFIG.useDemoData || !window.MEDIA_CONFIG.apiBaseUrl) {
        const q = query.toLowerCase();
        return demo.filter(x => x.title.toLowerCase().includes(q));
      }
      return asItems(await request("/search?q=" + encodeURIComponent(query)));
    },
    async playback(id) {
      if (String(id).startsWith("demo-")) throw new Error("Demo entries do not contain playable video.");
      return validatePlayback(await request("/items/" + encodeURIComponent(id) + "/play"));
    }
  };
})();

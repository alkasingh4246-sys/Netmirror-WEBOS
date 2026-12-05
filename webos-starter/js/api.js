(function () {
  const demo = [
    {id:"demo-1", title:"Sample Movie One", type:"movie", year:"2025", genre:"Adventure", description:"Demo card only. Connect your licensed catalogue API to show real titles.", featured:true},
    {id:"demo-2", title:"Sample Series", type:"series", year:"2024", genre:"Drama", description:"A placeholder series entry for testing TV navigation."},
    {id:"demo-3", title:"Sample Documentary", type:"movie", year:"2023", genre:"Documentary", description:"Replace this sample with content you own or are licensed to distribute."},
    {id:"demo-4", title:"Sample Series Two", type:"series", year:"2022", genre:"Mystery", description:"Demo entry. No video stream is bundled with this app."}
  ];
  async function request(path) {
    const base = (window.MEDIA_CONFIG.apiBaseUrl || "").replace(/\/$/, "");
    if (!base) throw new Error("API base URL is not configured.");
    const response = await fetch(base + path, {headers:{"Accept":"application/json"}});
    if (!response.ok) throw new Error("API request failed: " + response.status);
    return response.json();
  }
  window.MediaAPI = {
    async catalog(type) {
      if (window.MEDIA_CONFIG.useDemoData || !window.MEDIA_CONFIG.apiBaseUrl)
        return demo.filter(x => !type || type === "all" || x.type === type);
      return request("/catalog?type=" + encodeURIComponent(type || "all"));
    },
    async search(query) {
      if (window.MEDIA_CONFIG.useDemoData || !window.MEDIA_CONFIG.apiBaseUrl) {
        const q = query.toLowerCase();
        return demo.filter(x => x.title.toLowerCase().includes(q));
      }
      return request("/search?q=" + encodeURIComponent(query));
    },
    async playback(id) {
      if (id.startsWith("demo-")) throw new Error("Demo entries do not contain playable video.");
      return request("/items/" + encodeURIComponent(id) + "/play");
    }
  };
})();

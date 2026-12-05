(function () {
  const $ = id => document.getElementById(id);
  let currentView = "home", selected = null, lastFocus = null;
  const watchlist = new Set(JSON.parse(localStorage.getItem("media-watchlist") || "[]"));
  const saveList = () => localStorage.setItem("media-watchlist", JSON.stringify([...watchlist]));
  const focusables = () => [...document.querySelectorAll("button:not([disabled]), input:not([disabled]), .card")].filter(el => !el.closest(".hidden"));
  const setStatus = message => $("status").textContent = message;

  function makeCard(item) {
    const el = document.createElement("button");
    el.className = "card focusable";
    el.innerHTML = '<div class="poster"><span></span></div><div class="card-info"><strong></strong><small></small></div>';
    el.querySelector(".poster span").textContent = item.type === "series" ? "SERIES" : "MOVIE";
    el.querySelector("strong").textContent = item.title;
    el.querySelector("small").textContent = [item.year, item.genre].filter(Boolean).join(" · ");
    el.addEventListener("click", () => openDetails(item, el));
    return el;
  }
  async function render(view) {
    currentView = view;
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    $("section-title").textContent = ({home:"Featured", movies:"Movies", series:"Series", watchlist:"My List"})[view] || "Search";
    try {
      let items = await window.MediaAPI.catalog(view === "movies" ? "movie" : view === "series" ? "series" : "all");
      if (view === "watchlist") items = items.filter(x => watchlist.has(x.id));
      $("grid").replaceChildren(...items.map(makeCard));
      setStatus(window.MEDIA_CONFIG.apiBaseUrl && !window.MEDIA_CONFIG.useDemoData ? "Configured API" : "Demo catalogue · API not connected");
      if (!items.length) $("grid").textContent = "Nothing here yet.";
    } catch (err) { setStatus(err.message); $("grid").textContent = "Could not load catalogue. Check API configuration."; }
  }
  function openDetails(item, source) {
    selected = item; lastFocus = source;
    $("detail-title").textContent = item.title;
    $("detail-type").textContent = [item.type, item.year, item.genre].filter(Boolean).join(" · ");
    $("detail-description").textContent = item.description || "No description available.";
    $("list-button").textContent = watchlist.has(item.id) ? "✓ In My List" : "＋ My List";
    $("details").classList.remove("hidden"); $("play-button").focus();
  }
  function closeDetails() {
    $("details").classList.add("hidden"); if (lastFocus) lastFocus.focus();
  }
  async function playSelected() {
    if (!selected) return;
    try {
      const result = await window.MediaAPI.playback(selected.id);
      if (!result || !result.url) throw new Error("Provider did not return a playable URL.");
      $("video").src = result.url;
      $("player-message").textContent = "";
      $("player").classList.remove("hidden");
      await $("video").play();
    } catch (err) {
      $("player-message").textContent = err.message;
      $("player").classList.remove("hidden");
    }
  }
  document.querySelectorAll(".nav-btn").forEach(b => b.addEventListener("click", () => render(b.dataset.view)));
  $("hero-action").addEventListener("click", () => render("movies"));
  $("close-details").addEventListener("click", closeDetails);
  $("play-button").addEventListener("click", playSelected);
  $("list-button").addEventListener("click", () => {
    if (!selected) return;
    watchlist.has(selected.id) ? watchlist.delete(selected.id) : watchlist.add(selected.id);
    saveList(); $("list-button").textContent = watchlist.has(selected.id) ? "✓ In My List" : "＋ My List";
  });
  $("close-player").addEventListener("click", () => {
    $("video").pause(); $("video").removeAttribute("src"); $("video").load(); $("player").classList.add("hidden");
  });
  $("search").addEventListener("input", async e => {
    const q = e.target.value.trim();
    if (!q) return render(currentView);
    try {
      const items = await window.MediaAPI.search(q);
      $("section-title").textContent = "Search results";
      $("grid").replaceChildren(...items.map(makeCard));
    } catch (err) { setStatus(err.message); }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" || e.key === "Backspace") {
      if (!$("player").classList.contains("hidden")) $("close-player").click();
      else if (!$("details").classList.contains("hidden")) closeDetails();
      return;
    }
    if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) return;
    const els = focusables(), i = els.indexOf(document.activeElement);
    if (i < 0) { els[0]?.focus(); return; }
    const cols = Math.max(1, Math.floor($("grid").clientWidth / 230));
    const next = e.key === "ArrowRight" ? i+1 : e.key === "ArrowLeft" ? i-1 : e.key === "ArrowDown" ? i+cols : i-cols;
    if (els[next]) { e.preventDefault(); els[next].focus(); }
  });
  render("home");
})();

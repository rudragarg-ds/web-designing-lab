const cacheState = document.querySelector("#cache-state");

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("/service-worker.js");
      cacheState.textContent = "OFFLINE READY";
      cacheState.classList.add("ready");
    } catch (error) {
      cacheState.textContent = "CACHE UNAVAILABLE";
      console.error("Service worker registration failed:", error);
    }
  });
} else {
  cacheState.textContent = "CACHE UNSUPPORTED";
}

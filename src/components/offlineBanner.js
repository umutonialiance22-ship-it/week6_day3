/**
 * offlineBanner.js
 * Shows/hides the offline banner in response to browser network events.
 */

const banner = document.getElementById("offline-banner")

function showBanner() {
  banner?.classList.remove("hidden")
}

function hideBanner() {
  banner?.classList.add("hidden")
}

/** Call once at app startup to wire up the events. */
export function initOfflineBanner() {
  // Set initial state in case the page loads while already offline
  if (!navigator.onLine) showBanner()

  window.addEventListener("offline", showBanner)
  window.addEventListener("online", hideBanner)
}

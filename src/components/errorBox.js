/**
 * errorBox.js
 * Reusable error display component (vanilla JS).
 *
 * Usage:
 *   renderError(document.getElementById("status-area"), "Something went wrong.", loadProducts)
 */

/**
 * Replace the contents of `container` with a styled error box.
 * @param {HTMLElement} container
 * @param {string} message      - User-friendly sentence to display.
 * @param {Function} [onRetry]  - Callback for the "Try again" button.
 */
export function renderError(container, message, onRetry) {
  container.replaceChildren()

  const box = document.createElement("div")
  box.setAttribute("role", "alert")
  box.className =
    "rounded-lg border border-red-200 bg-red-50 p-5 text-red-800 max-w-xl mx-auto mt-6"

  const icon = document.createElement("p")
  icon.className = "text-2xl mb-1"
  icon.textContent = "⚠️"

  const p = document.createElement("p")
  p.className = "font-medium"
  p.textContent = message

  box.append(icon, p)

  if (typeof onRetry === "function") {
    const btn = document.createElement("button")
    btn.textContent = "Try again"
    btn.className =
      "mt-4 inline-flex items-center gap-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
    btn.addEventListener("click", onRetry)
    box.append(btn)
  }

  container.append(box)
}

/**
 * Clear the status area (call on successful load).
 * @param {HTMLElement} container
 */
export function clearStatus(container) {
  container.replaceChildren()
}

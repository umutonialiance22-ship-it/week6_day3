/**
 * skeleton.js
 * Render placeholder cards while products are loading.
 */

/**
 * @param {HTMLElement} grid      - The product grid container.
 * @param {HTMLElement} status    - The status area (cleared).
 * @param {number}      [count]   - Number of skeleton cards to show.
 */
export function renderSkeleton(grid, status, count = 8) {
  status.replaceChildren()
  grid.replaceChildren()

  for (let i = 0; i < count; i++) {
    const card = document.createElement("div")
    card.className = "bg-white rounded-xl shadow-sm overflow-hidden animate-pulse"
    card.innerHTML = `
      <div class="bg-gray-200 h-48 w-full"></div>
      <div class="p-4 space-y-2">
        <div class="h-4 bg-gray-200 rounded w-3/4"></div>
        <div class="h-3 bg-gray-100 rounded w-1/2"></div>
        <div class="h-5 bg-gray-200 rounded w-1/3 mt-3"></div>
      </div>
    `
    grid.append(card)
  }
}

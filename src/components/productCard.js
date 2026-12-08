/**
 * productCard.js
 * Renders a single product card and wires up the click-to-detail modal.
 */

/**
 * @param {Object} product  - dummyjson product object
 * @returns {HTMLElement}
 */
export function createProductCard(product) {
  const card = document.createElement("article")
  card.className =
    "bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"

  const ratingStars = "★".repeat(Math.round(product.rating ?? 0)) +
    "☆".repeat(5 - Math.round(product.rating ?? 0))

  card.innerHTML = `
    <div class="relative overflow-hidden h-48 bg-gray-100 flex items-center justify-center">
      <img
        src="${product.thumbnail}"
        alt="${product.title}"
        class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        loading="lazy"
        onerror="this.src='https://placehold.co/400x300?text=No+Image'"
      />
      ${product.discountPercentage > 5
        ? `<span class="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">
             -${Math.round(product.discountPercentage)}%
           </span>`
        : ""}
    </div>
    <div class="p-4">
      <p class="text-xs text-indigo-600 font-medium uppercase tracking-wide mb-1">${product.category}</p>
      <h3 class="font-semibold text-gray-800 text-sm leading-snug line-clamp-2 mb-2">${product.title}</h3>
      <p class="text-xs text-yellow-500 mb-2">${ratingStars} <span class="text-gray-400">(${product.rating})</span></p>
      <p class="text-lg font-bold text-gray-900">$${product.price}</p>
      <p class="text-xs text-gray-400 mt-1">Stock: ${product.stock}</p>
    </div>
  `

  return card
}

/**
 * Render product detail inside the modal body.
 * @param {HTMLElement} modalBody
 * @param {Object} product
 */
export function renderProductDetail(modalBody, product) {
  modalBody.innerHTML = `
    <img
      src="${product.thumbnail}"
      alt="${product.title}"
      class="w-full h-56 object-cover rounded-xl mb-4"
      onerror="this.src='https://placehold.co/400x300?text=No+Image'"
    />
    <span class="text-xs text-indigo-600 font-semibold uppercase">${product.category}</span>
    <h2 class="text-xl font-bold text-gray-800 mt-1 mb-2">${product.title}</h2>
    <p class="text-sm text-gray-500 mb-4">${product.description}</p>
    <div class="flex items-center justify-between">
      <p class="text-2xl font-bold text-gray-900">$${product.price}</p>
      <span class="text-sm text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
        ${product.discountPercentage}% off
      </span>
    </div>
    <p class="text-sm text-gray-400 mt-2">Rating: ${product.rating} / 5 · Stock: ${product.stock}</p>
  `
}

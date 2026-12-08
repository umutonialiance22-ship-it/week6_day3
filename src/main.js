/**
 * main.js
 * App entry point. Wires everything together.
 */

import { getProducts, getProductById, getCategories } from "./api/products.js"
import { renderError, clearStatus } from "./components/errorBox.js"
import { renderSkeleton } from "./components/skeleton.js"
import { createProductCard, renderProductDetail } from "./components/productCard.js"
import { initOfflineBanner } from "./components/offlineBanner.js"

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const grid = document.getElementById("product-grid")
const statusArea = document.getElementById("status-area")
const searchInput = document.getElementById("search-input")
const categorySelect = document.getElementById("category-select")
const btnLoad = document.getElementById("btn-load")
const modalBackdrop = document.getElementById("modal-backdrop")
const modalBody = document.getElementById("modal-body")
const modalClose = document.getElementById("modal-close")
const fakeLoginOverlay = document.getElementById("fake-login")
const fakeLoginBtn = document.getElementById("fake-login-btn")
const btnToggleToken = document.getElementById("btn-toggle-token")
const tokenStatus = document.getElementById("token-status")

// ─── Offline banner ──────────────────────────────────────────────────────────
initOfflineBanner()

// ─── Seed a fake token so the auth interceptor has something to attach ───────
if (!localStorage.getItem("token")) {
  localStorage.setItem("token", "demo-token-abc123")
}
updateTokenUI()

// ─── Token toggle (lets you trigger 401 by removing the token) ───────────────
btnToggleToken.addEventListener("click", () => {
  if (localStorage.getItem("token")) {
    localStorage.removeItem("token")
  } else {
    localStorage.setItem("token", "demo-token-abc123")
  }
  updateTokenUI()
})

function updateTokenUI() {
  const has = !!localStorage.getItem("token")
  tokenStatus.textContent = `Token: ${has ? "present ✓" : "absent ✗"}`
  btnToggleToken.textContent = has
    ? "Remove Token (simulate 401)"
    : "Add Token back"
}

// ─── Fake login overlay ───────────────────────────────────────────────────────
fakeLoginBtn.addEventListener("click", () => {
  localStorage.setItem("token", "demo-token-abc123")
  fakeLoginOverlay.classList.add("hidden")
  updateTokenUI()
  loadProducts() // reload after "login"
})

// ─── Load categories into the <select> ───────────────────────────────────────
async function loadCategories() {
  try {
    const cats = await getCategories()
    cats.forEach((cat) => {
      const opt = document.createElement("option")
      // dummyjson returns objects { slug, name, url }
      opt.value = cat.slug ?? cat
      opt.textContent = cat.name ?? cat
      categorySelect.append(opt)
    })
  } catch {
    // Non-critical – categories just won't be populated
    console.warn("Could not load categories")
  }
}

// ─── Load products ───────────────────────────────────────────────────────────
async function loadProducts() {
  renderSkeleton(grid, statusArea)

  const search = searchInput.value.trim()

  try {
    const data = await getProducts({ search, limit: 20 })
    clearStatus(statusArea)
    renderGrid(data.products)
  } catch (err) {
    grid.replaceChildren()
    // error.userMessage was attached by the response interceptor in client.js
    const msg = err.userMessage ?? "Something went wrong. Please try again."
    renderError(statusArea, msg, loadProducts)
  }
}

// ─── Render the product grid ─────────────────────────────────────────────────
function renderGrid(products) {
  grid.replaceChildren()

  if (!products || products.length === 0) {
    statusArea.innerHTML = `
      <p class="text-center text-gray-400 mt-12 text-lg">No products found.</p>
    `
    return
  }

  products.forEach((product) => {
    const card = createProductCard(product)
    card.addEventListener("click", () => openModal(product.id))
    grid.append(card)
  })
}

// ─── Modal: open by product id ────────────────────────────────────────────────
async function openModal(productId) {
  modalBackdrop.classList.remove("hidden")
  modalBody.innerHTML = `
    <div class="animate-pulse space-y-3">
      <div class="bg-gray-200 rounded-xl h-56 w-full"></div>
      <div class="h-4 bg-gray-200 rounded w-2/3"></div>
      <div class="h-3 bg-gray-100 rounded w-full"></div>
      <div class="h-3 bg-gray-100 rounded w-5/6"></div>
    </div>
  `

  try {
    const product = await getProductById(productId)
    renderProductDetail(modalBody, product)
  } catch (err) {
    const msg = err.userMessage ?? "Could not load product details."
    modalBody.innerHTML = `
      <div role="alert" class="rounded-lg border border-red-200 bg-red-50 p-5 text-red-800">
        <p class="font-medium">⚠️ ${msg}</p>
        <button
          class="mt-3 rounded bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
          onclick="document.getElementById('modal-backdrop').classList.add('hidden')"
        >Close</button>
      </div>
    `
  }
}

// ─── Modal: close ─────────────────────────────────────────────────────────────
modalClose.addEventListener("click", () => {
  modalBackdrop.classList.add("hidden")
})
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) modalBackdrop.classList.add("hidden")
})
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") modalBackdrop.classList.add("hidden")
})

// ─── Event wiring ─────────────────────────────────────────────────────────────
btnLoad.addEventListener("click", loadProducts)
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") loadProducts()
})

// ─── Boot ─────────────────────────────────────────────────────────────────────
loadCategories()
loadProducts()

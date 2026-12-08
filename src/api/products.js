/**
 * products.js
 * Thin wrappers around dummyjson.com endpoints.
 */

import { api } from "./client.js"

/**
 * Fetch a page of products, optionally filtered by search term.
 * @param {{ search?: string, limit?: number, skip?: number }} opts
 */
export async function getProducts({ search = "", limit = 20, skip = 0 } = {}) {
  const url = search ? "/products/search" : "/products"
  const params = search
    ? { q: search, limit, skip }
    : { limit, skip }

  const response = await api.get(url, { params })
  return response.data // { products: [...], total, skip, limit }
}

/**
 * Fetch a single product by id.
 * @param {number|string} id
 */
export async function getProductById(id) {
  const response = await api.get(`/products/${id}`)
  return response.data
}

/**
 * Fetch all available categories.
 */
export async function getCategories() {
  const response = await api.get("/products/categories")
  return response.data // array of { slug, name, url }
}

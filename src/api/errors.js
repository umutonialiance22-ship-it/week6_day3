/**
 * errors.js
 * Translate every kind of Axios failure into a plain-English message
 * the UI can display directly.
 *
 * Usage:
 *   import { getErrorMessage } from "./errors.js"
 *   const msg = getErrorMessage(err)
 *   if (msg) showError(msg, { retry: loadProducts })
 */

import axios from "https://cdn.jsdelivr.net/npm/axios@1.7.2/+esm"

/**
 * Returns a friendly string, or null for cancellations (not a real error).
 * @param {unknown} error
 * @returns {string|null}
 */
export function getErrorMessage(error) {
  // ── Cancellation is intentional, show nothing ──────────────────────────
  if (axios.isCancel(error)) return null

  // ── Not an Axios error (e.g. TypeError in our own code) ────────────────
  if (!axios.isAxiosError(error)) {
    console.error("[non-axios error]", error)
    return "Something unexpected happened. Please refresh the page."
  }

  // ── Timeout ─────────────────────────────────────────────────────────────
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "The server is taking too long. Check your connection and try again."
  }

  // ── Pure network error (offline, DNS, CORS) ─────────────────────────────
  if (!error.response) {
    return navigator.onLine
      ? "Can't reach the server right now. Please try again."
      : "You appear to be offline. Reconnect and try again."
  }

  // ── HTTP status codes ────────────────────────────────────────────────────
  const { status, data } = error.response

  const statusMessages = {
    400: "Some information is invalid. Please check the form.",
    401: "Your session has expired. Please log in again.",
    403: "You don't have permission to do that.",
    404: "We couldn't find what you were looking for.",
    409: "This item was changed by someone else. Refresh and try again.",
    422: data?.message ?? "Please correct the highlighted fields.",
    429: "Too many requests. Wait a moment and try again.",
  }

  if (statusMessages[status]) return statusMessages[status]
  if (status >= 500) return "Our server had a problem. Please try again in a few minutes."

  return "Something went wrong. Please try again."
}

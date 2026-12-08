/**
 * client.js
 * Single Axios instance for the whole app.
 *
 * Interceptors registered here (in order):
 *   Request  1 – attach Authorization header from localStorage
 *   Request  2 – dev-only logging + timing start
 *   Response 1 – dev-only timing end
 *   Response 2 – retry with exponential backoff (GET/PUT/DELETE, max 3)
 *   Response 3 – attach error.userMessage, redirect on 401
 *
 * NOTE: unwrap-data interceptor is intentionally omitted so callers
 * always receive the full Axios response object (response.data).
 * This keeps the code obvious for a learning project.
 */

import axios from "https://cdn.jsdelivr.net/npm/axios@1.7.2/+esm"
import { getErrorMessage } from "./errors.js"

// ─── Axios instance ───────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
})

// ─── REQUEST INTERCEPTOR 1: Auth token ───────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config // ← always return config or every request breaks
})

// ─── REQUEST INTERCEPTOR 2: Dev logging + timing ─────────────────────────────
// import.meta.env.DEV is set by Vite; for a plain <script type=module> we
// simulate it via a flag in localStorage ("devMode") so you can toggle it.
const DEV = localStorage.getItem("devMode") !== "false"

if (DEV) {
  api.interceptors.request.use((config) => {
    config.metadata = { start: performance.now() }
    console.log(
      `%c➡ ${config.method.toUpperCase()} ${config.url}`,
      "color:#6366f1;font-weight:bold",
      config.params ?? "",
    )
    return config
  })

  api.interceptors.response.use((response) => {
    const ms = Math.round(performance.now() - response.config.metadata?.start ?? 0)
    console.log(
      `%c✅ ${response.status} ${response.config.url} (${ms}ms)`,
      "color:#16a34a",
    )
    return response
  })
}

// ─── RESPONSE INTERCEPTOR: Retry with exponential backoff ────────────────────
const RETRYABLE_STATUS = [429, 502, 503, 504]
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

api.interceptors.response.use(null, async (error) => {
  const config = error.config

  // No config means the error happened before the request was sent
  if (!config || axios.isCancel(error)) return Promise.reject(error)

  const isIdempotent = ["get", "put", "delete", "head", "options"].includes(
    config.method?.toLowerCase(),
  )
  const status = error.response?.status
  // Network error (no response) or one of the retryable status codes
  const isTemporary = !error.response || RETRYABLE_STATUS.includes(status)

  config.__retryCount = config.__retryCount ?? 0

  // Don't retry if: non-idempotent, permanent error, or max attempts reached
  if (!isIdempotent || !isTemporary || config.__retryCount >= 3) {
    return Promise.reject(error)
  }

  config.__retryCount += 1
  const delay = 500 * 2 ** (config.__retryCount - 1) // 500 → 1000 → 2000 ms
  console.warn(
    `🔄 Retrying ${config.method.toUpperCase()} ${config.url} ` +
      `in ${delay}ms (attempt ${config.__retryCount}/3)`,
  )
  await wait(delay)
  return api(config) // re-send the exact same request
})

// ─── RESPONSE INTERCEPTOR: Normalise errors + handle 401 ─────────────────────
api.interceptors.response.use(
  (response) => response, // success path – pass through unchanged
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token")
      // Show the fake login overlay instead of a hard redirect so the demo
      // stays on the same page.
      document.getElementById("fake-login")?.classList.remove("hidden")
    }

    // Attach a friendly message so any catch block can read error.userMessage
    error.userMessage = getErrorMessage(error)

    // ← MUST re-reject so callers know the request failed
    return Promise.reject(error)
  },
)

# Week 6 Day 3 — Error Handling & Interceptors in Axios

**Product Catalogue · Bullet-proofed**

## Project structure

```
week6_day3/
├── index.html              Main page
├── login.html              Fake login page (401 redirect target)
├── README.md               This file
└── src/
    ├── main.js             App entry point, wires everything
    ├── api/
    │   ├── client.js       Axios instance + all interceptors
    │   ├── errors.js       getErrorMessage() – friendly messages
    │   └── products.js     API wrappers (getProducts, getProductById, getCategories)
    └── components/
        ├── errorBox.js     renderError() component with Try again button
        ├── offlineBanner.js  offline/online banner
        ├── productCard.js  createProductCard() + renderProductDetail()
        └── skeleton.js     Loading skeleton cards
```

## How to run

Open `index.html` with **Live Server** (VS Code extension) or any local HTTP server.  
Axios is loaded from a CDN so no `npm install` is required.

```
# Option A – VS Code Live Server
Right-click index.html → Open with Live Server

# Option B – Node http-server
npx http-server . -p 3000
```

> **Important:** The app uses ES modules (`type="module"`), so you must serve it over HTTP — opening the file directly with `file://` will fail due to CORS.

---

## Interceptors registered (in client.js)

| # | Type | What it does |
|---|------|-------------|
| R1 | Request | Attaches `Authorization: Bearer <token>` from localStorage |
| R2 | Request (dev) | Logs `METHOD /url` to console + records start time |
| P1 | Response (dev) | Logs status + elapsed ms |
| P2 | Response (error) | Retries GET/PUT/DELETE on network errors / 429 / 5xx — exponential backoff, max 3 attempts |
| P3 | Response (error) | Attaches `error.userMessage`, redirects to login overlay on 401 |

---

## Error test matrix

| Failure type | How to trigger | What the user sees |
|---|---|---|
| **404** | Search for a term that returns no results, or the app requests `/products/999999` | "We couldn't find what you were looking for." + Try again button |
| **500** | Open DevTools → Network → Block request URL for `dummyjson.com` then set `https://httpstat.us/500` as baseURL temporarily | "Our server had a problem. Please try again in a few minutes." |
| **Timeout** | In `client.js` set `timeout: 1` (1 ms), reload | "The server is taking too long. Check your connection and try again." |
| **Network offline** | DevTools → Network tab → set throttling to **Offline**, click Load | Yellow offline banner appears at top; error box: "You appear to be offline. Reconnect and try again." |
| **Network error (online)** | DevTools → Network → Block request URL matching `dummyjson.com` | "Can't reach the server right now. Please try again." |
| **Retry in action** | Block the URL in DevTools → watch console for `🔄 Retrying…` messages → unblock during retries → request succeeds | Console shows 3 retry attempts; products load after unblocking |
| **401** | Click **"Remove Token"** button in the header, then click Load | Login overlay appears; token is removed from localStorage |
| **Slow 4G** | DevTools → Network → Slow 4G throttle | Skeleton cards appear during load; products render when complete |

> Screenshots: add your own screenshots in a `/screenshots` folder and reference them here.

---

## Key concepts demonstrated

### `getErrorMessage(error)` — `src/api/errors.js`
One function covers every failure category:
- Cancelled request → `null` (show nothing)
- Non-Axios error (TypeError etc.) → generic refresh message
- Timeout (`ECONNABORTED` / `ETIMEDOUT`) → connection message
- Network error (no `error.response`) → online/offline check
- HTTP 4xx / 5xx → status-specific messages

### Interceptors — `src/api/client.js`
Added to `api` (the instance), never to global `axios`.

**Request interceptors:**
- Auth: adds the token without touching any calling code.
- Dev logger: wraps in `if (DEV)` so it disappears in production.

**Response interceptors:**
- Dev timer: reads `config.metadata.start` stamped by the request interceptor.
- Retry: checks `isIdempotent` and `isTemporary` before retrying; uses `config.__retryCount` to cap at 3.
- Error normaliser: attaches `error.userMessage`, handles 401 → login redirect.

### Common mistakes (avoided here)
- ✅ Every request interceptor returns `config`.
- ✅ Error interceptors `return Promise.reject(error)` so callers know the request failed.
- ✅ Only idempotent methods (GET/PUT/DELETE) are retried — no POST retry.
- ✅ `config.__retryCount` caps retries at 3 to prevent infinite loops.
- ✅ Interceptors are on the `api` instance, not global `axios`.
- ✅ `error.userMessage` is shown to users; `error.message` stays in the console only.

# ProjectHub

A React + Vite + Tailwind CSS project management application.

## Stack

- **React 18** — UI library
- **Vite** — build tool & dev server
- **Tailwind CSS** — utility-first styling

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

See the `/src` directory for components, pages, data, hooks, and utilities.

## Environment variables
Copy `.env.example` to `.env`. Only variables prefixed with `VITE_` reach the browser.

| Variable | Purpose | Default |
|---|---|---|
| `VITE_GITHUB_API_URL` | Base URL for the GitHub Explorer page | `https://api.github.com` |
| `VITE_APP_NAME` | App display name | `ProjectHub` |

All env access goes through `src/config/env.js` (one place, with defaults).

## Testing (Jest + React Testing Library)
```
npm test              # run once
npm run test:watch    # re-run on change
npm run test:coverage # coverage report
```
- **Unit:** `utils/helpers`, `utils/calculations`, `TaskCard`
- **UI:** `Button`, `Dropdown`, `Modal`
- **Integration:** Kanban drag-and-drop, Toast + Context, GitHub Explorer (mocked `fetch`: debounce, error + retry, favorites), routing + 404 + ErrorBoundary

## Performance
- **Code splitting:** every page is `React.lazy` + `Suspense` (see `src/App.jsx`)
- **Memoization:** `React.memo` on `TaskCard` / Kanban columns, `useCallback` for handlers in `Tasks`, `useMemo` for report statistics and the `ProjectContext` value
- **Debounce:** GitHub search waits 450 ms after typing stops

## Build & deploy
```
npm run build     # outputs ./dist
npm run preview   # serve the production build locally
```
- **Vercel:** import the repo, framework "Vite". `vercel.json` rewrites all routes to `index.html` (SPA).
- **Netlify:** `netlify.toml` sets build command, publish dir and the SPA redirect.
- Set `VITE_*` variables in the host's dashboard (never commit `.env`).

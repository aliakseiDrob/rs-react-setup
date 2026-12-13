# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — Component sketch & testing strategy

- **Did:** Agreed the component tree (`SearchBar`, `UnitSelector`, `CurrentWeatherCard`, `SavedLocationList`, `SavedLocationCard`, `ErrorBoundary`) and state ownership: `App` owns units, the current search result, and the saved list; `SearchBar` owns the search text. Duplicate saved entries are allowed. The Error Boundary wraps the app UI inside `App`.
- **Options considered:** Testing approaches — behavior-first RTL tests, logic-first unit tests, a mixed approach, or snapshot-heavy tests — weighed against Feature 8's requirements, refactor-resilience, confidence in user-visible behavior, and upkeep. Network mocking: Vitest mocks vs. MSW. Duplicate-save policy. Reading: `TASK.md` → Feature 8; `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Declined by student — chose the mixed strategy (C) with Vitest mocks but gave no reason; justification still owed. Duplicate saves allowed; reason still owed.
- **Concepts explained:** Entry-point chain (`index.html` → `main.tsx` → `App` → children) and `StrictMode` double-running effects in development; the fixed `Units` type (`metric`/`imperial`) vs. Open-Meteo's `temperature_unit` query values; why duplicate saved entries require a unique stored `id` rather than the geocoding id.
- **TODO:** Decide how saved-location ids are generated (Step 5). Finalize Error Boundary placement, fallback, and recovery (Step 8).

## 2026-12-10 — Static shell

- **Did:** Built the static shell: `App` layout with `SearchBar`, `UnitSelector`, `CurrentWeatherCard`, `SavedLocationList`, and `SavedLocationCard`; added the fixed types from `TASK.md`; wired placeholder state and handlers; added plain CSS. `pnpm format`, `pnpm lint`, `pnpm build`, and `pnpm test` all pass.
- **Options considered:** No gated design choice in this step — the stored shape and `Units` type are fixed by `TASK.md`, and the component tree came from the earlier sketch.
- **Decision & justification:** None needed for this step.
- **Concepts explained:** Controlled inputs need both `value` and `onChange` (understanding check pending); keeping the fixed `SavedLocation` shape and reading cached weather from `weather.tempC`; unique saved ids when duplicates are allowed; formatter/linter gates.
- **TODO:** Student still owes the controlled-input explanation check and the testing-strategy justification.

## 2026-12-10 — Search fetch: cleanup & units trigger

- **Did:** Chose the fetch cleanup strategy and the units-trigger behavior before implementing the search fetch.
- **Options considered:** A. `AbortController`; B. ignore flag; C. request id/sequence; D. `AbortController` + guard — weighed on cancelling network work, preventing stale overwrites, `StrictMode` double effects, bookkeeping, testability, and reuse for per-item refetch. Also: refetch on units change vs. units applying to the next search only. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** D (`AbortController` + ignore flag) — "aborting cancels unneeded network work on unmount or StrictMode re-runs, while the ignore flag guarantees stale responses never overwrite newer state — and the same AbortController pattern extends cleanly to per-item refetches later." Units: next search only — "TASK.md stores units per saved search result, so changing the units selector should only apply to the next search rather than automatically refetching the current result."
- **Concepts explained:** Controlled input — `value` makes React state the single source of truth for what the input displays, and `onChange` updates that state on each keystroke; with `value` but no `onChange` the input becomes read-only.
- **TODO:** Implement the search fetch with the logged strategy; map Open-Meteo responses into `WeatherData`; show human-readable errors.

## 2026-12-13 — Custom-hook boundary: `useWeatherSearch`

- **Did:** Confirmed that the search fetch lifecycle stays extracted in `useWeatherSearch` (to be moved into its own module and exported for testing).
- **Options considered:** A. Keep the custom hook — fetch lifecycle and async state in one unit, `App` focused on composition, hook testable in isolation; B. inline it in `App` — fewer layers, all state visible in one place, but a larger component and only UI-level testing. Criteria: reuse (one consumer today), testability, separation of concerns, indirection cost, and fit with the upcoming `useLocalStorage`. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** A — "isolating the fetch lifecycle keeps App focused on composition and makes the async state easier to unit-test alongside upcoming hooks."
- **Concepts explained:** A custom hook packages stateful logic; every call gets its own independent state — it is not a shared singleton. The hook must live in its own module and be exported to be tested directly.
- **TODO:** Move `useWeatherSearch` to `src/hooks/useWeatherSearch.ts`, remove the unused `requestId`, finish Step 4 formatting, and commit.

## 2026-12-13 — Search fetch implemented

- **Did:** Implemented the search flow through `src/hooks/useWeatherSearch.ts`: submit captures query + units, the effect geocodes and fetches current weather with `AbortController` + ignore guard, and exposes loading/error/result. Split the API into `fetchJson`, `fetchCityLocation`, and `fetchCurrentWeather` with `{ cause }` on rethrown errors; added pure `createUrl` and `mapWeatherCode` helpers. `pnpm format`, `pnpm lint`, `pnpm build`, and `pnpm test` pass.
- **Options considered:** The cleanup strategy and units trigger were decided in the earlier entry; this step implemented them. No new gated choice.
- **Decision & justification:** None new — implemented the logged D (`AbortController` + ignore flag) and next-search-only units behavior.
- **Concepts explained:** State resets belong to the event that starts the search, not to synchronous effect entry; the request object's identity is what makes the effect re-run; abort vs. ignore; `cause` preserves the original error; pure helpers keep display logic separable from the API.
- **TODO:** Commit `App.tsx` together with `App.css`. Student still owes the testing-strategy justification.

## 2026-12-13 — State tool for saved locations: `useReducer`

- **Did:** Chose the state tool for the saved-locations collection and its per-item lifecycle before implementing it.
- **Options considered:** A. `useState` — direct functional updates, less boilerplate, transitions spread across handlers; B. `useReducer` — one pure reducer centralizes add/remove/refetch transitions, testable without UI rendering, more action plumbing. Criteria: transition consistency, how the `idle → loading → success/error` lifecycle is expressed, isolation testability, boilerplate, and fit with persistence. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** B (`useReducer`) — "keeping all add, remove, and per-item refetch transitions inside one pure reducer function centralizes state logic and makes it directly unit-testable without UI rendering."
- **Concepts explained:** Both options keep the collection in one state value; the difference is where the transitions live. A reducer must stay pure — generate unique ids and timestamps in the event handler/effect, not inside the reducer — so its tests are deterministic. The `SavedLocation` shape is fixed, and `units` is stored per item.
- **TODO:** Implement add/remove with a pure reducer; decide the initial status/weather on add, unique-id generation, `weather.fetchedAt`, and what `weather.tempC` holds for imperial locations; per-item refetch in Step 6.

## 2026-12-13 — Saved locations implemented

- **Did:** Added `savedLocationsReducer` with pure `add`/`remove` transitions and wired `useReducer` in `App`. Saving the current result generates a unique id in the handler (`crypto.randomUUID()`), keeps duplicates allowed, stores the per-location units, and caches `weather` with `tempC`, `code`, and `fetchedAt`. `WeatherData` now carries `fetchedAt` from the API response, and the saved card converts Celsius back to Fahrenheit for imperial display. `pnpm format`, `pnpm lint`, `pnpm build`, and `pnpm test` pass.
- **Options considered:** The state tool was decided in the previous entry. Implementation choices: unique id generated outside the reducer for purity; Celsius stored in `tempC` with display conversion; `fetchedAt` captured when the response arrives.
- **Decision & justification:** Implemented the logged `useReducer` choice. Duplicates allowed with one unique id per save, so the earlier id/duplicate contradiction is resolved.
- **Concepts explained:** Pure reducers need ids/timestamps supplied by the caller; storing Celsius keeps the fixed `tempC` field honest while display converts per location; per-item units mean display and storage must agree.
- **TODO:** Per-item refetch in Step 6 (new reducer lifecycle actions and a coordinate-based fetch); tests in Step 9. Student still owes the testing-strategy justification.

## 2026-12-13 — Per-item refetch architecture: item wrapper + custom hook

- **Did:** Chose option D for per-item refetch: a thin `SavedLocationItem` wrapper uses `useSavedLocationFetch`, which owns the effect, abort/ignore cleanup, and lifecycle dispatches; `SavedLocationCard` stays presentational.
- **Options considered:** A. item container with the effect inline; B. effect inside the card; C. parent-level effect watching the list; D. custom hook used by an item container — weighed on per-item abort/cleanup, duplicate-request prevention, separation of concerns/testability, complexity, and consistency with `useWeatherSearch`. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`); Custom Hooks for D.
- **Decision & justification:** D — "encapsulating the per-item refetch effect and abort cleanup in useSavedLocationFetch (used by a thin SavedLocationItem wrapper) keeps SavedLocationCard purely presentational and matches the useWeatherSearch architecture."
- **Concepts explained:** Hooks cannot be called inside a list's `map` — each item needs its own component/hook call. Refetch must use the stored coordinates and the item's units, not re-geocode the name. The reducer stays pure: weather payloads and timestamps are built outside it and passed through actions.
- **TODO:** Implement `fetchWeatherByCoordinates`, the three lifecycle actions, `useSavedLocationFetch`, and `SavedLocationItem`; decide loading/error display with cached weather; tests in Step 9. Testing-strategy justification still owed.

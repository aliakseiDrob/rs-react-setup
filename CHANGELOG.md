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

## 2026-12-14 — Refetch lifecycle: three explicit reducer actions

- **Did:** Chose the shape of the refetch transitions before implementing them: `refetchStarted` (`id` → `status: 'loading'`, clears `error`), `refetchSucceeded` (`id`, `weather` → `status: 'success'`, new weather, clears `error`), `refetchFailed` (`id`, `error` → `status: 'error'`, sets `error`, keeps cached `weather`).
- **Options considered:** A. three lifecycle actions — the reducer owns the rules, one case per moment; B. one `refresh` action whose payload carries the outcome — fewer cases, but the transition rules move to the caller and any status can be written with any payload; C. one start-only action with settle handled outside the reducer — results leave the list state and the item stays `loading` after settling, and nothing is available for persistence. Criteria: where the "what may follow what" rules live, how hard it is to reach invalid combinations, what the reducer's tests assert, and fit with the status-driven trigger and Step 7 persistence. Reading: `docs/hooks.md` → Advanced Hooks (`useReducer`).
- **Decision & justification:** A — "keep state transition rules inside the reducer and prevent invalid state combinations."
- **Concepts explained:** The three moments of one refetch (click / resolve / reject) each write a different part of the item; a single catch-all action turns the reducer into a patcher and makes `loading` + `weather` + `error` reachable at once. Effects must key on primitive values (`id`, coordinates, `units`, `status`), not the item object — the reducer returns a new array of new objects, so object identity changes on every dispatch and the effect would re-run.
- **TODO:** Pick the trigger mechanism and the dispatch boundary; implement the actions, `fetchWeatherByCoordinates`, `useSavedLocationFetch`, `SavedLocationItem`; decide loading/error display with cached weather; tests in Step 9. Testing-strategy justification still owed.

## 2026-12-14 — Step 6 wiring: trigger, dispatch boundary, display

- **Did:** Settled the three structural choices for per-item refetch before wiring it.
- **Options considered:**
  1. Trigger — A. status-driven effect that fires when `status === 'loading'`; B. hook-local counter bumped by the click. Weighed on lifecycle sync, double-click dedupe, retry after error, StrictMode.
  2. Dispatch boundary — A. pass `dispatch` into the item; B. narrow `onRefetchSucceeded` / `onRefetchFailed` callbacks from `App`. Weighed on coupling, prop count, isolation testability, consistency with `onRemove`/`onSave`.
  3. Display with cached weather — keep the old ternary vs. render cached weather plus its own loading/error affordances. Weighed on whether stale data reads as stale, whether errors stay visible, and screen-reader announcement.
- **Decision & justification:**
  1. A — "Driving the effect from location.status === 'loading' keeps the fetch lifecycle strictly synced with the reducer and prevents duplicate requests on double-click."
  2. B — "Decouples the child item and hook from the reducer's action union, matches onRemove, and makes component tests easy to spy on."
  3. "Always render location.weather when present, show an inline loading indicator while status === 'loading' (with Refresh disabled), and display `<span role=\"alert\">{location.error}</span>` alongside the stale reading on error."
- **Concepts explained:** The status-driven effect must key on primitives (`id`, `latitude`, `longitude`, `units`, `status`) — never the `location` object or `weather`, since every dispatch creates new objects and the effect would loop. Double-click dedupe is a consequence of the deps not changing while `loading`, not of an explicit guard. With narrow callbacks, the hook builds the `weather` payload (`tempC` + `fetchedAt`) and `App` translates results into actions. The old ternary hid `error` whenever `weather` existed, so a failed refetch would look like success.
- **TODO:** Implement shared °F→°C conversion, `fetchWeatherByCoordinates`, the three reducer actions, `useSavedLocationFetch`, `SavedLocationItem`, and the card's loading/error/stale rendering; run the four checks; tests in Step 9. Testing-strategy justification still owed.

## 2026-12-14 — Per-item refetch implemented

- **Did:** Implemented Step 6: `refetchStarted` / `refetchSucceeded` / `refetchFailed` in the reducer; `fetchWeatherByCoords` (stored coordinates + the item's units, no geocoding); `useSavedLocationFetch` with a status-driven effect, `AbortController` + ignore guard, and narrow result callbacks; `SavedLocationItem` wrapper; card rendering cached weather with an updating indicator and an alert beside it. Moved temperature conversion into `src/utils/temperature.ts`, and added `useSavedLocations` to hold the collection with stable callbacks. `pnpm format`, `pnpm lint`, `pnpm build`, and `pnpm test` pass.
- **Options considered:** Architecture (D), action shape (A), trigger (A), dispatch boundary (B), and stale-weather display were settled in the preceding entries. `useSavedLocations` was extracted by the student without a separate options/criteria pass — it is consistent with the logged custom-hook stance and supplies stable callbacks for the effect dependencies, so it is recorded as an implementation-level choice rather than a decision point.
- **Decision & justification:** Implemented the logged choices; no new gated decision.
- **Concepts explained:** Callback identity is part of an effect's dependency contract — an inline callback in the deps re-runs the effect while `loading` and aborts the in-flight request. A status that stays `'loading'` is what makes a second click harmless. A settled fetch re-runs the effect once and exits through the guard.
- **TODO:** Unify the saved-weather payload type in `types/types.ts` (currently `SavedWeatherPayload` in the API module and `NonNullable<SavedLocation['weather']>` in the reducer); settle one temperature convention in the API module; align hook export style and temperature rounding; answer the two effect questions and the testing-strategy justification. Per-item tests in Step 9.

## 2026-12-14 — Step 6 review fixes

- **Did:** Unified the saved-weather type as `SavedWeather` in `src/types/types.ts` and used it in the reducer, hooks, item, and list, so the UI no longer imports types from the API module. Both API functions now return raw temperatures and the °F→°C conversion happens at the storage boundary (`toSavedLocation`, `useSavedLocationFetch`). `formatTemp` is shared by the current and saved cards. `pnpm format`, `pnpm lint`, `pnpm build`, and `pnpm test` all pass.
- **Options considered:** No new decision — these were review findings on the logged Step 6 choices (type placement, temperature convention, display consistency).
- **Decision & justification:** None new; applied the review items.
- **Concepts explained:** Keep one canonical type per stored shape; let the API return numbers in the requested unit and convert only at the storage boundary; display rounding belongs in one formatter.
- **TODO:** Step 7 — persistence via `useLocalStorage`.

## 2026-12-14 — Testing strategy rationale supplied

- **Did:** Recorded the justification that was marked owed in the 2026-12-10 entry.
- **Options considered:** As in the 2026-12-10 entry — behavior-first RTL, logic-first unit tests, mixed, snapshot-heavy; Vitest mocks vs MSW.
- **Decision & justification:** Mixed — "Unit-test pure utilities and the reducer directly in isolation while using RTL integration tests with Vitest vi.fn()/vi.spyOn() mocks on the API layer to verify async UI flows without network calls." Resolves the justification owed from 2026-12-10.
- **Concepts explained:** Confirmed the two effect answers: a settled fetch re-runs the effect and exits through the `status !== 'loading'` guard; Refresh moves `error → loading`, which re-runs the fetch. The guard stops the loop; the dependency change is what re-runs the effect once.
- **TODO:** Reducer, hook, and component tests in Step 9; target ≥80% statements.

## 2026-12-14 — Persistence design: generic hook + sanitized snapshot

- **Did:** Chose the persistence shape before implementing Feature 5.
- **Options considered:** A. composition — A1 a generic `useLocalStorage<T>(key, initial)` returning `[value, setValue]`, with transitions applied as `setValue(prev => reducer(prev, action))`; A2 keep `useReducer` and use a lower-level storage hook; A3 put the reducer inside a `useLocalStorageReducer`. B. restored shape — B1 persist the array as-is, session fields included; B2 persist a sanitized snapshot and normalize `status` on restore. Criteria: single source of truth, whether the logged reducer reason survives, reusability, phantom auto-refetches and stale errors after reload, validation cost, testability. Reading: `docs/hooks.md` → Custom Hooks, Basic Hooks; `docs/TASK.md` → Feature 5.
- **Decision & justification:** A1 — "a generic useLocalStorage<T>(key, initialValue) returning [value, setValue] gives us a clean, reusable hook with a single source of truth while delegating state transitions to our pure savedLocationsReducer via functional updates." B2 — "Persisting a sanitized snapshot (stripping transient loading/error states and normalizing restored items to success or idle) avoids phantom auto-refetches or stale error alerts on reload while preserving cached weather and fetchedAt."
- **Concepts explained:** A1 keeps the reducer's justification intact — still one pure transition function, still testable without rendering — while dropping the `useReducer` binding. B2 requires a two-way mapper between the stored and runtime shapes. `JSON.parse` returns `any`, so validation must start from `unknown` and use a type guard.
- **TODO:** Decide how the generic hook receives the sanitizer and which status a restored item gets; implement the hook and mappers; tests in Step 9.

## 2026-12-14 — Persistence: unreadable-snapshot policy

- **Did:** Settled what happens when the stored snapshot is corrupt, has an unknown version, or otherwise fails validation.
- **Options considered:** A. skip the write when parsing fails; B. keep the current behavior — treat the snapshot as empty and overwrite it with a clean `{ version: 1, locations: [] }`; C. back up the raw value or migrate known versions. Criteria: tolerance for irreversible data loss, code complexity, and predictability of the restored state.
- **Decision & justification:** Declined by student — chose B ("keep the current behavior") but gave no justification. Justification still owed.
- **Concepts explained:** Under B the destructive overwrite is an intentional contract, not an accident: corrupt or future-version data is discarded on mount, and the first effect writes a clean v1 snapshot. Tests must assert this explicitly so the behavior is not mistaken for a bug later.
- **TODO:** Add storage/hook/integration tests for valid, corrupt, and unknown-version snapshots and for the absence of phantom refetches after reload.

## 2026-12-14 — Error Boundary design

- **Did:** Chose the Error Boundary design before implementing Feature 7.
- **Options considered:** Placement — A. root boundary in `main.tsx`; B. inside `App` around `<main>`; C. root + local boundary around the saved list; D. per-section boundaries. Fallback/recovery — A. static message + reload; B. reset only; C. reset + reload; D. show error details. Logging — A. `console.error(error, info.componentStack)` + neutral UI; B. log + short error text in UI; C. external logger. Test button — A. always visible; B. dev-only; C. collapsible debug block; D. query param/keyboard. Criteria: blast radius, recovery reliability, state preservation, what is safe to surface, reviewer discoverability, testability.
- **Decision & justification:** B + C + A + A — boundary inside `App` around `<main>`; fallback with a "Try again" reset plus a reload escape hatch; `console.error(error, info.componentStack)` with a neutral message; always-visible test button. Justification not provided — declined by student; still owed.
- **Concepts explained:** Error Boundaries catch render/lifecycle errors in children, not event-handler or async errors. Because the boundary sits inside `App`, it does not catch errors thrown by `App` itself. For "Try again" to work, the test trigger's state must live below the boundary so the failing subtree remounts clean; a trigger flag in `App` would re-throw immediately after reset.
- **TODO:** Implement `ErrorBoundary`, the render-time error trigger, wire it into `App`; add tests for fallback, logging, reset, reload, and the trigger.

## 2026-12-14 — Error Boundary wired

- **Did:** Wrapped the main content in `ErrorBoundary` inside `<main>` and added an always-visible `ErrorTrigger` button below it. The trigger keeps its `useState` below the boundary and throws during render.
- **Options considered:** No new design decision — implements the logged B + C + A + A entry. Placement was refined from wrapping `<main>` to wrapping its contents so the `<main>` landmark survives the fallback.
- **Decision & justification:** None new.
- **Concepts explained:** The trigger must throw during render, not in `onClick`; its state must sit below the boundary so `Try again` remounts it with a clean state. The fallback keeps the page header and `<main>` landmark; `role="alert"` is now on the message paragraph rather than the whole container.
- **TODO:** Verify fallback, reset, reload, and console logging in the browser; add boundary tests in Step 9.

## 2026-12-14 — Step 9 tests & full compliance audit

- **Did:** Added the Step 9 test suite (16 files / 74 tests) and audited the repository against `docs/TASK.md`: `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm format`, `pnpm coverage` (statements 100%, branches 93.22%, functions 100%, lines 100%), `pnpm build`, and `pnpm verify:harness` all pass. Confirmed the fixed `SavedLocation` shape, the generic `useLocalStorage`, effect cleanup in both fetch paths, the Error Boundary fallback/reset/reload, no `any`/`ts-ignore`, no extra class components, no component libraries, and no direct DOM access outside the `main.tsx` entry point.
- **Options considered:** No new gated decision — Step 9 implements the logged mixed strategy (pure unit tests plus RTL integration tests with mocked API calls).
- **Decision & justification:** None new.
- **Concepts explained:** Coverage shows which lines ran, not which user-visible behavior is verified: the uncovered `CurrentWeatherCard` error branch and the missing reload/restore scenario are behavior gaps even at 100% statements. Deployment and the PR are submission requirements independent of local checks.
- **TODO:** Add `CurrentWeatherCard` loading/error/idle behavior tests (or an App failure test); add a reload/persistence integration test that restores a valid snapshot and asserts no phantom refetch; push the 25 local commits and refresh PR #1 with the live GitHub Pages link; close the remaining justification debts (duplicate-save policy, persistence policy B, Error Boundary design).

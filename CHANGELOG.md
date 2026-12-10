# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — Component sketch & testing strategy

- **Did:** Agreed the component tree (`SearchBar`, `UnitSelector`, `CurrentWeatherCard`, `SavedLocationList`, `SavedLocationCard`, `ErrorBoundary`) and state ownership: `App` owns units, the current search result, and the saved list; `SearchBar` owns the search text. Duplicate saved entries are allowed. The Error Boundary wraps the app UI inside `App`.
- **Options considered:** Testing approaches — behavior-first RTL tests, logic-first unit tests, a mixed approach, or snapshot-heavy tests — weighed against Feature 8's requirements, refactor-resilience, confidence in user-visible behavior, and upkeep. Network mocking: Vitest mocks vs. MSW. Duplicate-save policy. Reading: `TASK.md` → Feature 8; `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Declined by student — chose the mixed strategy (C) with Vitest mocks but gave no reason; justification still owed. Duplicate saves allowed; reason still owed.
- **Concepts explained:** Entry-point chain (`index.html` → `main.tsx` → `App` → children) and `StrictMode` double-running effects in development; the fixed `Units` type (`metric`/`imperial`) vs. Open-Meteo's `temperature_unit` query values; why duplicate saved entries require a unique stored `id` rather than the geocoding id.
- **TODO:** Decide how saved-location ids are generated (Step 5). Finalize Error Boundary placement, fallback, and recovery (Step 8).

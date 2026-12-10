# Weather Dashboard — build plan (Task 1)

> Working roadmap for Task 1. This file tracks the build order. The decision log is
> [`CHANGELOG.md`](./CHANGELOG.md) — it records the choices made along the way and why.

## Progress

- [ ] Step 0 — Get the starter running
- [ ] Step 1 — Understand the weather data
- [ ] Step 2 — Sketch the UI + decide the test strategy
- [ ] Step 3 — Static shell with controlled inputs
- [ ] Step 4 — Search fetch with loading & error
- [ ] Step 5 — Saved locations + state-tool decision
- [ ] Step 6 — Per-item refetch
- [ ] Step 7 — Persistence via `useLocalStorage`
- [ ] Step 8 — Error Boundary
- [ ] Step 9 — Tests & coverage
- [ ] Step 10 — Lint, build, deploy, PR

## Steps

### Step 0 — Get the starter running (~15 min)

- Run `pnpm dev`, `pnpm test`, `pnpm lint`.
- Read `src/main.tsx`, `src/App.tsx`, `src/App.test.tsx`.
- **Done when:** you can explain what mounts where and why the smoke test passes.

### Step 1 — Understand the weather data (~30–45 min)

- Open-Meteo is a two-step API: geocoding (city → coordinates), then forecast
  (coordinates → weather).
- Try both requests in the browser:
  - `https://geocoding-api.open-meteo.com/v1/search?name=Berlin&count=5&language=en&format=json`
  - `https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current=temperature_2m,weather_code`
- **Done when:** you can explain the "name → coordinates → weather" flow and list the
  JSON fields you will use (`results[0].name/latitude/longitude`,
  `current.temperature_2m`, `current.weather_code`).

### Step 2 — Sketch the UI + decide the test strategy (~30 min)

- Draft the component tree in plain words: which components exist, what each renders,
  which component owns each piece of state (search text, units, current result, saved list).
- **Decision gate — testing strategy:** what counts as user-visible behavior vs. an
  implementation detail; what to mock; what deserves a test.
- Reading: `docs/README.md` → Vitest / RTL links.
- **Done when:** the sketch is agreed and the strategy is recorded in `CHANGELOG.md`.

### Step 3 — Static shell with controlled inputs (~1–2 h)

- Build the layout with placeholder weather: search area, results area, saved list.
- Controlled search input and units selector with `useState`.
- **Done when:** typing updates the input, units selection works, and the layout is in place.

### Step 4 — Search fetch with loading & error (~2 h)

- Fetch on submit inside `useEffect`, with loading/error states and the weather code
  mapped to a human-readable label.
- **Decision gate — effect cleanup:** abort vs. ignore stale responses vs. request ids;
  no state updates after unmount; no duplicate requests.
- Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Done when:** submit → loading → result; bad city → readable error; fast repeated
  submits never show a stale result.

### Step 5 — Saved locations (~3–4 h)

- **Decision gate — `useState` vs `useReducer`** for the collection + per-item fetch
  lifecycle (`idle → loading → success/error`). The `SavedLocation` shape is fixed.
- Implement add / remove; keep the update logic pure and testable.
- Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Done when:** add and remove work and the list renders cached weather.

### Step 6 — Per-item refetch (~2 h)

- Refetch one item independently; each item shows its own loading/error; other items
  stay untouched.
- Reuse the cleanup approach chosen in Step 4.
- **Done when:** refetching one card does not disturb the others and causes no duplicate
  requests.

### Step 7 — Persistence via `useLocalStorage` (~2 h)

- **Decision gate — custom-hook boundary:** what goes in the hook vs. stays inline;
  generic storage hook vs. domain-specific; how state hydrates on load.
- Reading: `docs/hooks.md` → Custom Hooks.
- **Done when:** reload keeps the saved list and the hook is tested on its own.

### Step 8 — Error Boundary (~1–2 h)

- **Decision gate — boundary design:** where it sits, what the fallback shows, how the
  user recovers, what is logged, and how the test button triggers it.
- Reading: `docs/README.md` → React Error Boundary link.
- **Done when:** the test button swaps the UI to the fallback, recovery works, and the
  error is logged.

### Step 9 — Tests & coverage (~3–4 h)

- Implement the strategy recorded in Step 2: pure update logic, `useLocalStorage`,
  component behavior with `userEvent`, boundary fallback. Mock the network — no real
  requests.
- **Done when:** `pnpm test` is green and `pnpm coverage` meets the task thresholds
  (statements ≥ 80%, branches/functions/lines ≥ 50%).

### Step 10 — Polish & deliver (~1–2 h)

- Run `pnpm lint`, `pnpm format`, `pnpm build`.
- Deploy and open the PR into `functional-components` with the live link.
- **Done when:** hooks/CI are green, the deployment works, and `CHANGELOG.md` matches
  every decision.

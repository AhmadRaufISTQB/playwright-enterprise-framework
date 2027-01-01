# Playwright Enterprise Framework

UI, API, end-to-end and accessibility test automation for a web store, built with **Playwright** and
**TypeScript**, with **Allure** reporting. It is structured the way I build frameworks for teams: typed page
objects, a contract-checked API layer, isolated test data, parallel runs, and a CI pipeline that publishes a
report with history on every merge.

[![CI](https://github.com/AhmadRaufISTQB/playwright-enterprise-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/AhmadRaufISTQB/playwright-enterprise-framework/actions/workflows/ci.yml)
[![Allure report](https://img.shields.io/badge/report-Allure-4fb845)](https://ahmadraufistqb.github.io/playwright-enterprise-framework/)

![Allure report overview](docs/images/allure-overview.png)

## Coverage

| Suite         | Tests     | What it proves                                                                                           |
| ------------- | --------- | -------------------------------------------------------------------------------------------------------- |
| API           | 16        | Auth, catalog, cart, orders. Every response checked against a schema; negative, limit and security cases |
| UI            | 15        | Sign-in, search and filters, cart, checkout validation, and resilience via network mocking               |
| End to end    | 1         | Search → cart → checkout → confirmation → history, verified against the back end                         |
| Accessibility | 2         | WCAG 2.1 AA scans (axe-core) of every key screen, including error states                                 |
| Mobile        | smoke set | `@smoke` tests rerun on a Pixel 7 viewport                                                               |

The tests run against **Lumen Market**, a small store in [`demo-app/`](demo-app) that starts automatically.
No external site means no network flakiness, and anyone can clone and run everything in one command.

## Quick start

```bash
npm ci
npx playwright install chromium
npm test                  # API, desktop Chrome and mobile Chrome
npm run allure:serve      # build and open the Allure report
```

| Command                                      | Runs                                   |
| -------------------------------------------- | -------------------------------------- |
| `npm run test:smoke`                         | Critical paths only                    |
| `npm run test:api`                           | API suite, no browser                  |
| `npm run test:a11y`                          | Accessibility scans                    |
| `npm run test:debug`                         | Step through a test in the inspector   |
| `CROSS_BROWSER=1 npm test`                   | Adds Firefox and WebKit                |
| `BASE_URL=https://staging.example npm test`  | A deployed environment, no local store |
| `docker build -t pw . && docker run --rm pw` | The same image CI uses                 |

## Reporting

- **Allure Report 3**: tests grouped by epic, feature and story, with severity, owner, steps, screenshots,
  videos, traces and API logs. Failures are sorted into categories (contract change, accessibility, timeout,
  assertion). CI keeps run history, so trends and flaky tests show over time. The latest report from `main` is
  published to [GitHub Pages](https://ahmadraufistqb.github.io/playwright-enterprise-framework/).
- **Playwright HTML report**: traces for step-by-step debugging, also published under `/playwright`.
- **JUnit XML**: for any CI tool or test-management import.

Every page-object action is a named step, and each test's API calls are logged and attached to the report
only when the test fails, so passing runs stay clean and failing runs explain themselves.

## Architecture

```mermaid
flowchart LR
  subgraph Specs[tests]
    API[api]
    UI[ui]
    E2E[e2e]
    A11Y[a11y]
  end
  subgraph Fixtures[src/fixtures]
    AF[api fixtures<br/>logger · api · user · userApi]
    PF[page fixtures<br/>session · page objects]
    XF[a11y fixture]
  end
  subgraph Core[src]
    PO[pages + components]
    CL[HttpClient → StoreApi]
    SC[zod schemas]
    DB[data builders]
    RP[step · labels · logger]
  end
  Specs --> Fixtures
  AF --> CL --> SC
  AF --> DB
  PF --> PO --> RP
  PO --> APP[(Lumen Market)]
  CL --> APP
  XF --> APP
```

```
src/
  config/env.ts           environment profiles, validated at start-up
  core/                   step() wrapper, Allure labels, per-test logger
  api/                    HttpClient (auth, timing, logging, schema checks) and StoreApi
  data/                   builders (faker) and catalog constants
  pages/                  page objects and a shared header component
  fixtures/               api, page and accessibility fixtures merged into one `test`
  utils/money.ts          independent price and total calculations
tests/
  api/  ui/  e2e/  a11y/
global-setup.ts           health check before any test runs
```

## Design decisions

- **A new account for every test.** The `user` fixture registers a unique user through the API, so tests
  never share a cart or an order history. That is what makes `fullyParallel: true` safe.
- **UI tests skip the login form.** The `session` fixture signs in through the API and puts the token into the
  browser before the page loads. Only the sign-in tests use the form, so a login bug fails those tests,
  not the whole suite.
- **Seed through the API, act in the UI, verify through the API.** Cart and checkout tests set up data with API
  calls, then confirm the back end agrees with what the screen shows.
- **Contracts are checked at the source.** `HttpClient` parses every successful response with a zod schema, and
  tests can use `toMatchSchema`. A renamed field fails the API suite with a clear message before it breaks a
  screen.
- **Independent oracle for money.** `expectedTotals()` recalculates tax and shipping, so the tests never trust
  the system's own maths.
- **Failures the back end cannot produce on demand are mocked.** `page.route` forces a 503, a 401 and a custom
  catalog to prove the UI handles them.
- **Builders over fixture files.** `aUser().withEmail('bad').build()` reads as the intent of the test and keeps
  data valid by default.
- **Page objects hold locators and actions, never assertions.** Actions are boxed steps, so a failure points to
  the test line, not framework internals.
- **Quality gates in code.** ESLint with `eslint-plugin-playwright` blocks fixed waits, forced clicks and focused
  tests; a pre-commit hook runs lint and formatting; TypeScript is strict.
- **Flaky tests are quarantined, not deleted.** Tag `@quarantine` and they are skipped by default but stay
  visible.

## CI pipeline

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) on every push and pull request:

1. **Quality gate**: ESLint, Prettier, TypeScript.
2. **API tests** and **UI tests split across 2 shards**, in parallel. Failed tests retry twice in CI and keep
   their traces, so flaky tests are reported as flaky instead of hidden.
3. **Reports**: one Allure report and one Playwright report merged from every job, with Allure history kept
   between runs.
4. **Publish**: on `main`, both reports go to GitHub Pages.

A nightly run adds Firefox and WebKit. Any run can be filtered by tag from the Actions tab. Dependabot keeps
dependencies current.

## Tags

| Tag           | Meaning                                    |
| ------------- | ------------------------------------------ |
| `@smoke`      | Critical paths; also run on mobile         |
| `@regression` | Full functional coverage                   |
| `@e2e`        | Complete user journeys                     |
| `@a11y`       | Accessibility scans                        |
| `@security`   | Access control and data isolation          |
| `@quarantine` | Known flaky; skipped unless `QUARANTINE=1` |

## Tech

Playwright 1.65 · TypeScript 5 (strict) · Allure Report 3 · axe-core · zod · faker · ESLint 9 ·
Prettier · husky · GitHub Actions · GitHub Pages · Docker

See [CONTRIBUTING.md](CONTRIBUTING.md) for conventions.

---

Built by [Ahmad Rauf](https://www.linkedin.com/in/ahmad-sdet), Senior SDET · ISTQB CTFL (ASTQB)

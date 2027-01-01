# Contributing

## Conventions

**Tests**

- One behaviour per test, named as a sentence a product owner would understand.
- Related checks for one behaviour live in one test, rather than one test per assertion.
- Tag every test: `@smoke` (critical path), `@regression`, plus `@e2e`, `@a11y` or `@security` where relevant.
- Call `labels()` in `beforeEach` so the test is grouped correctly in the Allure report.
- Seed data through the API (`userApi`), act through the UI, verify through the API.
- Never share accounts between tests: use the `user` fixture or `aUser()` builder.

**Page objects**

- Expose locators and actions, never assertions. Assertions belong in tests.
- Wrap every action in `step()` so it appears in the report.
- Prefer `getByTestId` and `getByRole`. No CSS chains or XPath.

**Forbidden** (enforced by lint)

- `page.waitForTimeout()`: wait for a state with a web-first assertion instead.
- `{ force: true }`: if a click needs force, the test has found a real problem.
- `test.only` and unconditional `test.skip`.

## Flaky tests

Tag a flaky test `@quarantine` and open an issue. Quarantined tests are skipped by default
(`QUARANTINE=1` runs them) so they never block a merge, and they stay visible until fixed.

## Before opening a pull request

```bash
npm run check   # lint, format, types
npm test
```

A pre-commit hook runs ESLint and Prettier on staged files.

# Browser tests

The Playwright suite is in `tests/hatchery.spec.js`. It covers classic egg selection and pricing, oven-gated incubation and turning, hatch completion, and the mobile hatchery view. Browser errors fail the tests.

Install dependencies and the Chromium browser once:

```sh
npm install
npx playwright install chromium
```

Run the suite with:

```sh
npm test
```

Playwright starts the static game server on `127.0.0.1:4173`. An existing server on that port is reused outside CI.

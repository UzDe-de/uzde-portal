# UzDe visual QA (P01–P04)

Public, read-only regression tests for the guide landing page, navigation and localized 404. Keep app breakpoints, components, translations and routes independent of test configuration.

## Run locally

Stop `next dev` before building. Use Node 22+ and the pinned dependency in `package-lock.json`. Install browser binaries once (`npx playwright install chromium webkit`).

```sh
npm run test:qa:build
npm run test:e2e
npm run test:visual:baseline
npm run test:visual
npm run test:qa:report
```

Generate baselines only after the smoke suite passes. P03 inventories the current P01 72-test / 84-PNG matrix on this OS and selects only tests with missing references. It explicitly uses `--update-snapshots=missing` (never `changed` or `all`). Playwright 1.62.1 can write missing references and still record a failed assertion; P03 recognizes only that exact error for a previously absent PNG belonging to the selected test, verifies every expected file exists, and checks that existing references were not changed. Any other error, incomplete run, mismatch or unexpected matrix stops the command. No retries or tolerance changes. Candidate generation is not visual approval or a passing regression suite. The JSON generation report is under `.next/uzde-qa/baseline-*/baseline-report.json`. Do not run generation and strict comparisons concurrently. If the suite, viewport names, screenshot names or Playwright version change, review this inventory helper with them.

After candidate generation, visually review the images, then run `npm run test:visual` for the strict 72-test comparison. The strict run is the release-relevant result. P04 sets one worker for both visual commands: on the owner’s Mac, overlapping WebKit captures returned empty buffers; the same missing iPhone screenshot was captured using a single worker. This serial execution mitigates the observed capture failure, not a change to the comparison. The smoke command retains its existing configuration. Review every screenshot under `tests/qa/__screenshots__` before committing references. Normal visual runs cannot create or change them. Baselines are keyed by OS, project and test file; use the same OS, browser binaries, and fonts for comparison. Missing or changed references must be investigated, not automatically approved. For an intentional approved change, update only the affected project and test with `--update-snapshots=changed` and inspect the diff. Reports and failure traces are generated under `.next/uzde-qa/` and are cleared by rebuilds. Rebuild QA after code or asset changes. Run a fresh normal build before using `npm run start` for non-QA work.

## Coverage and safety

Nine viewport/browser profiles, Uzbek and German, light and dark screenshots; navigation visibility, mobile 2×2 platform grid, Escape, freshness fixture, iPad header alignment on scroll, horizontal overflow, guide canonical/hreflang and 404 links. The guide and 404 routes use the existing CI no-database fallback. The server binds to loopback only, and the fixture blocks unrelated APIs, write requests and external browser requests. All account and freshness responses are deterministic test fixtures, not production data. This is not a security sandbox, full accessibility or SEO audit, or a test of authenticated business features. WebKit emulation does not replace physical Safari device testing.

No CI or production deployment is configured by P01. Add tests for loading, authenticated flows, Market, Travel, Community and messaging only in a dedicated isolated fixture environment. Do not copy production data or secrets to tests, traces or screenshots.

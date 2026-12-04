# Tests

Every test is a Playwright script that loads `web/index.html` in headless Chromium and drives the real game.

```
npm install && npx playwright install chromium
node tests/run.js            # full suite, about 30 minutes with 2 jobs
node tests/run.js --quick    # 10 core tests, a few minutes
node tests/run.js crew_test  # one test
```

A test fails if it exits non-zero, throws, times out (5 minutes) or prints a non-empty `ERRORS` list.
Screenshots go to `tests/out/` (ignored by git). `walk_check` and `walk_all2` are reports: they print any
unreachable floor, prompt or person in ships, towns, interiors and businesses.

Release: edit `web/index.html`, run the suite, then `python3 tools/release.py <version> [notes.md]`.
`python3 tools/artifact.py out.html` writes a standalone single-file copy that loads three.js and fonts from CDNs.

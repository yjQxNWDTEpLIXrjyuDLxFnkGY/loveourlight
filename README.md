# loveourlight

Personal tools site.

## Browser checks

Install Chromium once, then run the browser checks from the repository root.

```sh
npx playwright-core install chromium
npm run test:browser
```

The checks build the site, serve it locally, and verify tool entrances and button presses with normal and reduced motion. Set `BROWSER_TEST_CHANNEL=msedge` or `BROWSER_TEST_CHANNEL=chrome` to use an installed browser instead.

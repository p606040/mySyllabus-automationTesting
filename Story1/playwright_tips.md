# Playwright with JavaScript Tips

## Setup and Best Practices

- Install Playwright with:
  ```bash
  npm init playwright@latest
  ```
- Keep tests in a dedicated `tests/` directory.
- Use the built-in Playwright Test runner for parallelism, retries, and reports.

## Locator Strategies

- Prefer **user-facing locators**:
  - `getByRole()`
  - `getByLabel()`
  - `getByText()`
  - `getByTestId()`
- Avoid brittle selectors like long CSS/XPath chains.

```javascript
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByLabel('Email').fill('user@example.com');
```

## Auto-Waiting

- Playwright automatically waits for elements to be actionable before interacting.
- Usually avoid manual sleeps like `waitForTimeout()` unless debugging.

```javascript
await page.getByRole('button', { name: 'Submit' }).click();
```

## Assertions

- Use Playwright's `expect` assertions for reliable waiting behavior.

```javascript
await expect(page.getByText('Welcome')).toBeVisible();
await expect(page).toHaveURL(/dashboard/);
```

## Reusable Test Structure

- Group related tests with `test.describe()`.
- Share setup with `test.beforeEach()`.

```javascript
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://example.com/login');
  });

  test('user can sign in', async ({ page }) => {
    await page.getByLabel('Email').fill('user@example.com');
    await page.getByLabel('Password').fill('secret');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/dashboard/);
  });
});
```

## Network and API Helpers

- Intercept or observe network requests with `page.route()` and `page.waitForResponse()`.

```javascript
await page.route('**/api/**', async route => {
  await route.continue();
});

const response = await page.waitForResponse(resp =>
  resp.url().includes('/api/profile') && resp.ok()
);
```

## Debugging Tips

- Use:
  - `npx playwright test --debug`
  - `npx playwright test --ui`
  - `await page.pause()`
- Save traces for troubleshooting.

```javascript
await page.pause();
```

## Authentication Reuse

- Save authenticated state once and reuse it across tests.

```javascript
// playwright.config.js
export default {
  use: {
    storageState: 'auth.json'
  }
};
```

## File Uploads and Downloads

```javascript
await page.setInputFiles('input[type="file"]', 'fixtures/sample.pdf');

const downloadPromise = page.waitForEvent('download');
await page.getByText('Export').click();
const download = await downloadPromise;
await download.saveAs('report.csv');
```

## Frames and Multiple Pages

```javascript
const frame = page.frameLocator('#embedded-frame');
await frame.getByRole('button', { name: 'Continue' }).click();

const popupPromise = page.waitForEvent('popup');
await page.getByText('Open window').click();
const popup = await popupPromise;
await expect(popup).toHaveTitle(/New Window/);
```

## Common Reliability Tips

- Prefer locators over raw selectors.
- Assert outcomes, not just actions.
- Avoid arbitrary timeouts.
- Keep tests isolated and independent.
- Use test data that is stable and easy to reset.

## Suggested Project Layout

```text
playwright-project/
├── tests/
│   ├── auth.spec.js
│   └── checkout.spec.js
├── playwright.config.js
├── package.json
└── fixtures/
```

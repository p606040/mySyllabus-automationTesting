# Playwright Cheat Sheet

## Overview
Playwright is a browser automation library for end-to-end testing and web scraping. It supports Chromium, Firefox, and WebKit, and provides a modern API for interacting with pages, elements, network events, and browser contexts.

---

## Basic Setup

```js
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://example.com');
  console.log(await page.title());
  await browser.close();
})();
```

### Common imports
```js
const { chromium, firefox, webkit } = require('playwright');
```

---

## Browser and Context

### Launch a browser
```js
const browser = await chromium.launch({ headless: false });
```

### Create a browser context
```js
const context = await browser.newContext();
const page = await context.newPage();
```

### Persistent context
```js
const context = await chromium.launchPersistentContext('./user-data', {
  headless: false
});
```

---

## Navigation

### Open a page
```js
await page.goto('https://example.com');
```

### Wait for load states
```js
await page.waitForLoadState('networkidle');
```

### Go back / forward / reload
```js
await page.goBack();
await page.goForward();
await page.reload();
```

---

## Locators and Selectors

### Preferred: Locator API
```js
const button = page.locator('button.submit');
await button.click();
```

### By text, role, label, placeholder, test id
```js
page.getByText('Sign in');
page.getByRole('button', { name: 'Submit' });
page.getByLabel('Email');
page.getByPlaceholder('Search...');
page.getByTestId('login-button');
```

### Filter and chaining
```js
page.getByRole('listitem').filter({ hasText: 'Product 2' });
page.locator('.card').nth(0);
page.locator('.item').first();
page.locator('.item').last();
```

---

## Actions

### Click, fill, type, press
```js
await page.click('#login');
await page.fill('#email', 'user@example.com');
await page.type('#search', 'playwright');
await page.press('#search', 'Enter');
```

### Checkboxes, select, hover, drag
```js
await page.check('#terms');
await page.uncheck('#terms');
await page.selectOption('#country', 'US');
await page.hover('.menu');
await page.dragAndDrop('#source', '#target');
```

### Upload files
```js
await page.setInputFiles('input[type=file]', 'resume.pdf');
```

---

## Assertions (Playwright Test)

```js
import { test, expect } from '@playwright/test';

test('example', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveTitle(/Example/);
  await expect(page.getByRole('heading')).toBeVisible();
});
```

### Common assertions
```js
await expect(locator).toHaveText('Done');
await expect(locator).toContainText('Hello');
await expect(locator).toHaveAttribute('href', '/home');
await expect(locator).toBeEnabled();
await expect(locator).toBeChecked();
```

---

## Waiting

### Explicit waits
```js
await page.waitForSelector('.loaded');
await page.waitForTimeout(1000); // usually avoid in tests
await page.waitForURL('**/dashboard');
```

### Wait for event
```js
const [popup] = await Promise.all([
  page.waitForEvent('popup'),
  page.click('a[target=_blank]')
]);
```

---

## Network

### Listen for requests/responses
```js
page.on('request', req => console.log(req.url()));
page.on('response', res => console.log(res.status(), res.url()));
```

### Intercept requests
```js
await page.route('**/api/**', async route => {
  await route.continue();
});
```

### Mock a response
```js
await page.route('**/api/user', async route => {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ name: 'Alice' })
  });
});
```

---

## Frames

```js
const frame = page.frame({ name: 'embedded-frame' });
await frame.click('button');

const locatorInFrame = page.frameLocator('iframe').getByText('Continue');
await locatorInFrame.click();
```

---

## Multiple Pages / Tabs

```js
const [newPage] = await Promise.all([
  context.waitForEvent('page'),
  page.click('a[target=_blank]')
]);
await newPage.waitForLoadState();
```

---

## Screenshots and PDFs

```js
await page.screenshot({ path: 'page.png', fullPage: true });
```

```js
await page.pdf({ path: 'page.pdf', format: 'A4' });
```

---

## Evaluate JavaScript in the Page

```js
const title = await page.evaluate(() => document.title);
```

```js
const items = await page.$$eval('.item', els => els.map(e => e.textContent));
```

---

## Storage and Auth

### Save storage state
```js
await context.storageState({ path: 'auth.json' });
```

### Reuse storage state
```js
const context = await browser.newContext({ storageState: 'auth.json' });
```

---

## Playwright Test Configuration

```js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    headless: true,
    baseURL: 'https://example.com',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  }
});
```

---

## Debugging

### Run headed / slow motion
```js
const browser = await chromium.launch({
  headless: false,
  slowMo: 200
});
```

### Pause execution
```js
await page.pause();
```

### Inspector / trace
- Use `PWDEBUG=1` to open Playwright Inspector.
- Enable tracing in Playwright Test for deeper debugging.

---

## Methods Table

| Area | Method | Example |
|---|---|---|
| Page | `goto()` | `await page.goto('https://example.com')` |
| Page | `click()` | `await page.click('#submit')` |
| Page | `fill()` | `await page.fill('#email', 'a@b.com')` |
| Page | `locator()` | `page.locator('.item')` |
| Locator | `click()` | `await page.locator('button').click()` |
| Locator | `fill()` | `await page.getByLabel('Email').fill('user@example.com')` |
| Page | `waitForSelector()` | `await page.waitForSelector('.ready')` |
| Page | `waitForURL()` | `await page.waitForURL('**/dashboard')` |
| Page | `screenshot()` | `await page.screenshot({ path: 'shot.png' })` |
| Browser | `newContext()` | `const context = await browser.newContext()` |
| Context | `newPage()` | `const page = await context.newPage()` |
| Context | `storageState()` | `await context.storageState({ path: 'auth.json' })` |
| Page | `route()` | `await page.route('**/api/**', route => route.continue())` |
| Page | `evaluate()` | `await page.evaluate(() => window.location.href)` |
| Page | `on('request')` | `page.on('request', req => console.log(req.url()))` |

---

## Tips
- Prefer `locator()` and `getByRole()` over brittle CSS/XPath selectors.
- Use auto-waiting and web-first assertions instead of manual sleeps.
- Keep tests isolated with separate browser contexts.
- Reuse authenticated state with `storageState`.
- Mock network calls when testing edge cases.

## Official Docs
- https://playwright.dev/
- https://playwright.dev/docs/intro

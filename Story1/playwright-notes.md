# Playwright Notes

## Table of contents

- [Questions asked](#questions-asked)
- [1. Test annotations and async/await](#1-test-annotations-and-asyncawait)
- [2. Browser, context and page fixtures](#2-browser-context-and-page-fixtures)
- [3. Configuration file](#3-configuration-file)
- [4. Assertions and multiple browsers](#4-assertions-and-multiple-browsers)

---

## Questions asked

1. Importance of Playwright test annotations and understanding async/await
2. What are the browser context and page fixtures in Playwright? (with example)
3. Importance of the Playwright configuration file and its details to run tests
4. Setting up assertions in Playwright tests and configuring multiple browsers

---

## 1. Test annotations and async/await

**Annotations** tell the test runner how to treat a test. They keep your suite organised and its reports honest.

| Annotation | Purpose |
|---|---|
| `test()` | Defines a test case |
| `test.describe()` | Groups related tests |
| `test.only()` | Runs only the marked tests (for debugging) |
| `test.skip()` | Skips a test |
| `test.fixme()` | Skips a broken test that needs fixing |
| `test.fail()` | Expects the test to fail, and reports an error if it passes |
| `test.slow()` | Triples the test timeout |
| `test.beforeEach()` / `test.afterEach()` | Hooks that run around each test |

```ts
import { test, expect } from '@playwright/test';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://example.com/login');
  });

  test('valid login', { tag: '@smoke' }, async ({ page }) => {
    // test steps
  });

  test('not supported on WebKit', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Feature unavailable');
  });
});
```

Run tagged tests with `npx playwright test --grep @smoke`.

**async/await** matters because browser actions take time and return Promises. `async` lets a function use `await`, and `await` pauses that function until the operation finishes.

```ts
page.click('#submit');        // Wrong: the test moves on without waiting
await page.click('#submit');  // Right
```

A missing `await` causes flaky tests, confusing errors and assertions that never properly run. The ESLint rule `@typescript-eslint/no-floating-promises` catches this.

## 2. Browser, context and page fixtures

**Fixtures** are ready-made objects that Playwright creates for a test and cleans up afterwards.

- `browser` is the running browser instance, shared by tests in the same worker.
- `context` is an isolated session, like a fresh incognito profile, with its own cookies and storage.
- `page` is a single tab inside that context.

The hierarchy is **Browser → Context → Page**. Each test gets a new `context` and `page`, so tests don't leak state into each other.

```ts
test('open a second tab', async ({ context, page }) => {
  await page.goto('https://example.com');
  const secondTab = await context.newPage(); // shares cookies with page
  await secondTab.goto('https://example.com/profile');
});

test('two separate users', async ({ browser }) => {
  const adminContext = await browser.newContext();
  const userContext = await browser.newContext();

  const adminPage = await adminContext.newPage();
  const userPage = await userContext.newPage(); // separate session

  await adminContext.close();
  await userContext.close();
});
```

## 3. Configuration file

`playwright.config.ts` holds your run settings in one place, so you don't repeat them in every test.

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,                 // per test
  expect: { timeout: 5_000 },      // per auto-retrying assertion
  fullyParallel: true,
  forbidOnly: !!process.env.CI,    // fail CI if test.only is left in
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
    { name: 'firefox',  use: { ...devices['Desktop Firefox'] }, dependencies: ['setup'] },
    { name: 'webkit',   use: { ...devices['Desktop Safari'] }, dependencies: ['setup'] },
    { name: 'mobile',   use: { ...devices['Pixel 7'] }, dependencies: ['setup'] },
  ],

  webServer: {
    command: 'npm run start',      // starts your app before the tests
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

## 4. Assertions and multiple browsers

**Assertions** use `expect`. Web-first assertions retry automatically until they pass or time out.

```ts
await expect(page).toHaveTitle(/Dashboard/);
await expect(page).toHaveURL(/dashboard/);
await expect(page.getByRole('button', { name: 'Save' })).toBeEnabled();
await expect(page.getByTestId('message')).toHaveText('Saved');

// Soft assertion: records the failure and carries on
await expect.soft(page.getByRole('heading')).toBeVisible();

// Custom timeout for one assertion
await expect(page.getByText('Report ready')).toBeVisible({ timeout: 15_000 });
```

Prefer `await expect(locator).toBeVisible()` over `expect(await locator.isVisible()).toBe(true)`, because the second checks only once.

**A setup project** (`tests/auth.setup.ts`) can log in once before the browser projects run:

```ts
import { test as setup, expect } from '@playwright/test';

setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill(process.env.TEST_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
```

To reuse that login, add `storageState: 'playwright/.auth/user.json'` to each browser project's `use` block, and add `playwright/.auth` to `.gitignore`.

**Running the tests:**

```bash
npx playwright install                   # download browsers
npx playwright test                      # all projects
npx playwright test --project=firefox    # one browser
npx playwright test --headed             # visible browser
npx playwright test --ui                 # interactive UI mode
npx playwright show-report               # open the HTML report
```

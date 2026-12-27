import { test, expect } from "@playwright/test";

test("open product from its image", async ({ page }) => {
  await page.goto("https://shopthesims.com");
  const link = page
    .locator('a[href="/collections/winterfest-collection"]')
    .first();
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeVisible();

  await link.click();
  const img = page
    .locator('img[src*="The_Sims_Bob_Pancakes_bundle_lifestyle"]')
    .first();
  await expect(img).toBeVisible();

  console.log("alt:", await img.getAttribute("alt"));

  const link2 = page
    .locator('a:has(img[src*="The_Sims_Bob_Pancakes_bundle_lifestyle"])')
    .first();
  await link2.click();
  await page
    .locator(
      '//*[@id="shopify-section-template--28599508795565__main"]/data-island/div/div/div/div[2]/div/div/div[4]/fieldset[1]/div/div/div[3]/label',
    )
    .click();
  await page
    .locator(
      '//*[@id="product-form-template--28599508795565__main"]/div[3]/div/button',
    )
    .click();

  await page
    .locator(
      '//*[@id="right-drawer-slot"]/div/div[2]/div/data-island/div/div[1]/div[2]/div/div/input',
    )
    .click();

  await expect(page).toHaveURL(/products/);
  console.log(await page.title());
});

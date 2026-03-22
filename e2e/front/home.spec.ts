import { test, expect } from '@playwright/test';

test.describe('Web Store - Home Page', () => {
  test('loads home page', async ({ page }) => {
    await page.goto('/en');
    await expect(page).toHaveTitle(/Call Me/i);
  });

  test('displays product cards', async ({ page }) => {
    await page.goto('/en');
    // Wait for products to load
    const productCards = page.locator('[data-testid="product-card"]');
    await expect(productCards.first()).toBeVisible({ timeout: 15000 });
  });

  test('navigates to product detail', async ({ page }) => {
    await page.goto('/en');
    // Click first product link
    const productLink = page.locator('a[href*="/products/"]').first();
    await productLink.click();
    await expect(page.url()).toContain('/products/');
  });

  test('search functionality', async ({ page }) => {
    await page.goto('/en');
    // Open search
    const searchButton = page.locator('[aria-label*="search" i], [data-testid="search-trigger"]').first();
    if (await searchButton.isVisible()) {
      await searchButton.click();
    }
    // Type in search input
    const searchInput = page.locator('input[type="search"], input[placeholder*="search" i]').first();
    await searchInput.fill('test');
    await searchInput.press('Enter');
    // Expect search results or navigation to search page
    await expect(page.url()).toContain('search');
  });

  test('language switcher works', async ({ page }) => {
    await page.goto('/en');
    // Look for language switcher
    const langSwitcher = page.locator('[data-testid="language-switcher"], button:has-text("العربية")').first();
    if (await langSwitcher.isVisible()) {
      await langSwitcher.click();
      // Should navigate to Arabic version  
      await expect(page.url()).toContain('/ar');
    }
  });
});

test.describe('Web Store - Cart', () => {
  test('adds product to cart', async ({ page }) => {
    await page.goto('/en');
    // Find and click add to cart button
    const addToCartBtn = page.locator('button[aria-label*="cart" i], [data-testid="add-to-cart"]').first();
    await addToCartBtn.click();
    // Cart count should update
    const cartBadge = page.locator('[data-testid="cart-count"], .cart-badge').first();
    await expect(cartBadge).toBeVisible({ timeout: 5000 });
  });
});

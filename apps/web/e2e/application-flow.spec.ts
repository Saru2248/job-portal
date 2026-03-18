import { test, expect } from '@playwright/test';

test.describe('Application Flow', () => {
    test('should register and view dashboard', async ({ page }) => {
        const timestamp = Date.now();

        // Register
        await page.goto('/auth/register');
        await page.fill('[id="name"]', 'Test User');
        await page.fill('[id="email"]', `test${timestamp}@example.com`);
        await page.fill('[id="password"]', 'Password123!');
        await page.click('button[type="submit"]');

        // Wait for redirect to dashboard
        await page.waitForURL('/dashboard');
        await expect(page).toHaveURL('/dashboard');

        // Verify dashboard loads
        await expect(page.locator('text=Applications')).toBeVisible();
    });

    test('should login with existing credentials', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('[id="email"]', 'demo@example.com');
        await page.fill('[id="password"]', 'Password123!');
        await page.click('button[type="submit"]');

        // Wait for redirect
        await page.waitForURL('/dashboard');
        await expect(page).toHaveURL('/dashboard');
    });
});

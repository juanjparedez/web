import { expect, test } from '@playwright/test';

test('legacy /workbench/beatmaker redirects to the unified /composer studio', async ({ page }) => {
  await page.goto('/es/workbench/beatmaker');
  await expect(page).toHaveURL(/\/es\/composer$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

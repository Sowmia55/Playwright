import { test, expect } from '@playwright/test';

test('has title', async ({ page, context}) => {
  await page.goto('https://playwright/');
  await context.tracing.start({ screenshots: true, snapshots: true });
  await expect(page).toHaveTitle(/Playwright/);
  await context.tracing.stop({path: 'test-trace.zip'})
});
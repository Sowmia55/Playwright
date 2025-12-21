import { test, expect } from '@playwright/test';

test('selectors test', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
  // opens playwright inspector
    await page.pause(); 
  // Using any objet property
    await page.click('id=user-name')
    await page.locator('id=user-name').fill('Edison')
    await page.locator('[id="user-name"]').fill('Einstein')
  // Using CSS Selector
    await page.locator('#login-button').click()
  // Using XPath
    await page.locator('xpath=//input[@id="user-name"]').fill('Faraday')
    await page.locator('//input[@id="password"]').fill('password123')
  // Using text selector
    await page.locator('text=LOGIN').click();
    await page.locator('input:has-text("LOGIN")').click()
});
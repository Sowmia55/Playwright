import { test, expect } from '@playwright/test';

test('slowmotion test', async () => {
    const browser = await chromium.launch({slowMo: 500, headless:false})
    const context = await browser.newContext({
        recordVideo: {
            dir: 'video/',
            size: {width:800, height:600}
        }
    });
    const page = await context.newPage();
    await page.goto('https://www.saucedemo.com/');
    await page.locator('id=user-name').fill('standard_user')
    await context.close();
})

// To set in config file
// use: {
//     launchOptions: {
//         slowMo: 500
//     }
// }

// @ts-check
import { test, expect } from '@playwright/test';
// 03:09 will skip the test

test.skip('skip this test', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
 });


// 05:20 will mark test as failure
// will show error if the test does not fail
test('not yet ready', async ({ page }) => {
   test.fail();
 });

//06:39 test will be aborted
test.fixme('test to be fixed', async ({ page }) => {
 });

// 07:36 marks the test as slow and triples the test timeout
test('slow test', async ({ page }) => {
   test.slow();
 });

// 08:21 runs specific tests
test.only('focus this test', async ({ page }) => {
   // Run only focused tests in the entire project
 });

// 10:28 Tags
// You can tag your tests with tags like
// @smoke
// @sanity
// @fast  @slow 
// and only run the tests that have the certain tag

test('Test full report @smoke', async ({ page }) => {
    // Run only focused tests in the entire project
  });


// Opposite of grep  Skip tests with certain tag
// npx playwright test --grep-invert “@smoke”

// 13:54 What are Annotations

// Annotations are keywords that contain some logical or conditional functionalities
// Can be used with test blocks to control execution of tests as needed
// E.g. only, fail, fix, slow 

// We can apply annotations to a single test or a set of tests
# Playwright
Learn Playwright 2026

Links: 
1. https://github.com/microsoft/playwright
2. https://playwright.dev/

Prerequisites:
1. NodeJS - https://nodejs.org/en/download
2. IDE - Visual Studio Code - https://code.visualstudio.com/

Open terminal:
1. node -v
2. npm -v
3. npm init playwright@latest
√ Do you want to use TypeScript or JavaScript? · JavaScript
√ Where to put your end-to-end tests? · tests
√ Add a GitHub Actions workflow? (Y/n) · true
√ Install Playwright browsers (can be done manually via 'npx playwright install')? (Y/n) · true

Writing playwright.config.js.
Writing .github\workflows\playwright.yml.
Writing tests\example.spec.js.
Writing package.json.


npm playwright -v
npx playwright -h
npx is used to execute npm libraries on a local folder


Tutorial Steps - Playwright Page Object Model Project 

tests\demo\login.spec.js

Step 1 - Create a new folder and open in IDE or Editor (like VS Code)
Step 2 - Initialize a new Node.js project by running npm init -y to create a package.json file
Step 3 - Install & Setup Playwright by running npm init playwright@latest
Step 4 - Create a demo login test, can use Test Generator to record npx playwright codegen
Step 5 - Run tests and check results - npx playwright test & npx playwright show-report
Step 6 - Create new folder "pages" in your project, this will contain all page objects
Step 7 - Create a new file and class for each page e.g. login.js and LoginPage
Step 8 - In the class create element locators & action methods for login page
Step 9 - In test file, import the page class, create instance of it, & use methods from LoginPage class
Step 10 - Run the test npx playwright test and check results

https://github.com/Raghav-Pal/Playwright_PageObjectModel/blob/master/README.md

npm run test:ui:sit -- ui/tests/demo/login-framework.spec.ts --project=chromium --reporter=line
npm run test:api:sit -- api/tests/connectivity/legacy-db-api-wiring.spec.ts --reporter=line
npm run install:browsers
```

## UI Validation Framework

TypeScript UI layer under `ui/` — config → auth → navigation/interception → domain fixtures → assertions.

See [ui/README.md](ui/README.md) and [docs/UI-VALIDATION-FRAMEWORK.md](docs/UI-VALIDATION-FRAMEWORK.md).


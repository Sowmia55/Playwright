---
name: appium-cli
description: Run and manage Appium mobile automation from the CLI.
---

# Appium CLI

## Help

Debug mobile tests interactively with appium-cli. Tell me in plain English, for example:

- "take a screenshot of the mobile app"
- "find the login button on the device"
- "what elements are on screen"
- "debug the claims screen locator"
- "get page source from the simulator"

## When to Use

- Mobile app testing alongside Playwright web suites
- Inspecting app elements, sessions, or device capabilities
- Setting up Appium server for iOS/Android automation

## Prerequisites

```bash
npm install -g appium
appium driver install uiautomator2   # Android
appium driver install xcuitest        # iOS
appium doctor
```

## Common Commands

```bash
# Start Appium server
appium

# List installed drivers
appium driver list --installed

# Create a session (example with capabilities JSON)
appium --allow-cors
```

## Integration with Playwright Project

- Keep mobile specs separate from web `tests/` specs
- Share test data patterns (env vars, factories) but not page objects
- Document platform-specific locators (accessibility id, resource-id)

## Conventions

- Use capability files per environment (local, CI device farm)
- Never commit device UDIDs or credentials
- Prefer accessibility IDs over XPath for mobile locators

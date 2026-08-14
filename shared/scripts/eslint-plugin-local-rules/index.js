/**
 * ESLint Plugin: Local-rules
 * 
 * Provides custom rules for the my-cigna-automation project.
 * This plugin is used via `plugins: ['local-rules']` in .eslintrc.js
 */

const fs = require('fs');
const path = require('path');
const ts = require('typescript');

let cachedDefaultPlaywrightTimeoutMs = null;

function getDefaultPlaywrightTimeoutMs() {
    if (cachedDefaultPlaywrightTimeoutMs !== null) return cachedDefaultPlaywrightTimeoutMs;

    const fallbackTimeoutMs = 60000;
    const configPath = path.resolve(__dirname, '../../../playwright.config.ts');

    if (!fs.existsSync(configPath)) {
        cachedDefaultPlaywrightTimeoutMs = fallbackTimeoutMs;
        return cachedDefaultPlaywrightTimeoutMs;
    }

    const configSource = fs.readFileSync(configPath, 'utf8');
    const sourceFile = ts.createSourceFile(
        configPath,
        configSource,
        ts.ScriptTarget.Latest,

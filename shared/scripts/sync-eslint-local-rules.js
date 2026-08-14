#!/usr/bin/env node

/**
 * Ensures `eslint-plugin-local-rules` is present in `node_modules` after every install.
 * Yarn 1 may skip re-copying 'file:' dependencies when the lockfile is unchanged, and the IDE ESLint extension resolves plugins from `node_modules`. This script syncs `shared/scripts/eslint-plugin-local-rules` -> `node_modules/eslint-plugin-local-rules`.
 *
 * Run manually after pulling plugin rule changes: yarn sync:eslint-local-rules
 */

'use strict';

const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..', '..');
const sourceDir = path.join(repoRoot, 'shared/scripts/eslint-plugin-local-rules');
const targetDir = path.join(repoRoot, 'node_modules/eslint-plugin-local-rules');
const nodeModulesDir = path.join(repoRoot, 'node_modules');

function syncEslintLocalRules() {
  if (!fs.existsSync(sourceDir)) {
    console.warn('[sync-eslint-local-rules] Source not found, skipping:', sourceDir);
    return;
  }

  if (!fs.existsSync(nodeModulesDir)) {
    return;
  }

  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.cpSync(sourceDir, targetDir, { recursive: true });
}

syncEslintLocalRules();

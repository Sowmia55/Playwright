# Troubleshooting Guide

Reference for diagnosing and fixing every known failure mode in the project-setup workflow.
Jump directly to the relevant section when a user reports a specific error.

---

## 0. Node.js / npm Not Installed

**Symptoms**
- `node`: command not found
- `npm`: command not found
- Any later step fails because `node` or `npm` is not in PATH

**Diagnosis**
```bash
which node && node --version
which npm && npm --version
```

**Fix — macOS**

Option A — Homebrew (simplest):
```bash
brew install node
```

Option B — nvm (best for managing multiple Node versions):
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.zshrc    # reload shell
nvm install 18
nvm use 18
nvm alias default 18  # persist across new shells
```

Option C — direct installer:
Download the macOS `.pkg` from https://nodejs.org (LTS).

---

**Fix — Windows**

Option A — winget (Windows 10 1709+ / Windows 11):
```powershell
winget install OpenJS.NodeJS.LTS
```

Then open a **new** PowerShell/Command Prompt window and verify:
```powershell
node --version
npm --version
```

Option B — nvm-windows:
Download from https://github.com/coreybutler/nvm-windows/releases, then:
```powershell
nvm install lts
nvm use lts
```

Option C — direct installer:
Download the Windows `.msi` from https://nodejs.org (LTS).

---

## 1. npm install Failures

**Symptoms**
- `npm ERR!` during `npm install`
- `EACCES` permission errors
- `ERESOLVE` dependency conflicts

**Diagnosis**
```bash
node --version
npm --version
npm install 2>&1 | head -20
```

**Fixes**

| Cause | Fix |
|-------|-----|
| Permission errors (global) | Do not use `sudo npm install`. Fix npm prefix: `mkdir -p ~/.npm-global && npm config set prefix ~/.npm-global` |
| Corrupt `node_modules` | `rm -rf node_modules && npm install` |
| Stale lockfile | `rm -rf node_modules package-lock.json && npm install` (last resort — ask user first) |
| Network timeout | Retry; check proxy/VPN settings |

---

## 2. SSL Certificate Errors

**Symptoms**
- `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`
- `CERT_UNTRUSTED` or `unable to verify the first certificate`

**Fixes**
```bash
npm config set strict-ssl false
npm install
```

For browser downloads, `npm run install:browsers` already sets `NODE_TLS_REJECT_UNAUTHORIZED=0` via the repo script.

---

## 3. Node.js Version Too Old

**Symptoms**
- `SyntaxError: Unexpected token` during `npm install` or `npm run type:check`
- `node: bad option` errors
- TypeScript compilation fails with bizarre parse errors

**Diagnosis**
```bash
node --version   # must be v18.x or higher
```

**Fix**
- nvm: `nvm install 18 && nvm use 18 && node --version`
- Direct installer: download LTS from https://nodejs.org

---

## 4. Browser Install Failures

**Symptoms**
- `Failed to download Chromium`
- `Executable doesn't exist at .../chrome-headless-shell`
- `browserType.launch: Executable doesn't exist`

**Diagnosis**
```bash
echo "PLAYWRIGHT_BROWSERS_PATH=$PLAYWRIGHT_BROWSERS_PATH"
npx playwright install --dry-run 2>&1 | head -10
```

**Fixes**

| Cause | Fix |
|-------|-----|
| `PLAYWRIGHT_BROWSERS_PATH` set (Cursor sandbox) | Unset before install: `env -u PLAYWRIGHT_BROWSERS_PATH npm run install:browsers` (PowerShell: `$env:PLAYWRIGHT_BROWSERS_PATH = $null`) |
| Browsers never installed | `env -u PLAYWRIGHT_BROWSERS_PATH npm run install:browsers` |
| Partial install | `env -u PLAYWRIGHT_BROWSERS_PATH npx playwright install chromium` |
| Corporate proxy | Set `HTTPS_PROXY` / `HTTP_PROXY`, then retry |
| macOS/Linux missing deps | `npx playwright install-deps chromium` |

---

## 5. Global Playwright CLI Not Found

**Symptoms**
- `playwright: command not found`
- `npx: command not found` when user expects global CLI

**Diagnosis**
```bash
which playwright
npm list -g playwright
```

**Fix**
```bash
npm install -g playwright
playwright --version
```

If still not found, add npm global bin to PATH:
```bash
export PATH="$(npm bin -g):$PATH"   # macOS/Linux
```

---

## 6. Missing or Incomplete `.env` Files

**Symptoms**
- Tests fail with undefined `BASE_URL`
- `dotenv` cannot find expected variables

**Diagnosis**
```bash
ls -la .env 2>/dev/null
```

**Fix**

The root `.env` is optional and gitignored. Create it locally if tests need environment-specific values:

```bash
# .env (example — do not commit)
BASE_URL=https://your-test-env.example.com
```

Obtain actual values from your team's shared secrets store or test environment documentation.

---

## 7. TypeScript Errors After Setup

**Symptoms**
- `npm run type:check` exits with errors after a fresh install

**Diagnosis**
```bash
npm run type:check 2>&1 | head -40
```

**Common causes**

| Cause | Fix |
|-------|-----|
| `node_modules` in corrupt state | `rm -rf node_modules && npm install` |
| TypeScript version mismatch | Ensure `typescript` in `node_modules` matches `package.json`. Re-run `npm install`. |
| Editor using wrong TS version | Point VS Code/Cursor to workspace TypeScript: "TypeScript: Select TypeScript Version" → "Use Workspace Version" |

---

## 8. `npm install` Hangs

**Symptoms**
- `npm install` makes no progress for > 2 minutes

**Fixes**
- Check network connectivity and proxy settings.
- Kill the process and retry.
- Clear npm cache: `npm cache clean --force` then retry.
- Try with verbose output: `npm install --loglevel verbose` to see where it stalls.

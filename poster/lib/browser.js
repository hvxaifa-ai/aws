// Launches headless Chromium for the poster toolkit on any machine.
// It finds Playwright and a Chromium binary by itself. Override with
// PLAYWRIGHT_CORE=/path/to/playwright-core or CHROME_PATH=/path/to/chrome.
const fs = require('fs');
const os = require('os');
const path = require('path');

function findPlaywright() {
  const names = [process.env.PLAYWRIGHT_CORE, 'playwright-core', 'playwright'].filter(Boolean);
  const bin = path.dirname(process.execPath);
  const roots = [path.resolve(bin, '..', 'lib', 'node_modules'), '/usr/lib/node_modules', '/usr/local/lib/node_modules'];
  // nvm keeps one global folder per Node version. Kiro sandboxes ship playwright-core
  // inside the global @playwright/mcp package of one of them.
  const versions = path.resolve(bin, '..', '..');
  if (versions.endsWith(path.join('.nvm', 'versions', 'node'))) {
    try { for (const v of fs.readdirSync(versions)) roots.push(path.join(versions, v, 'lib', 'node_modules')); } catch {}
  }
  for (const r of roots) {
    names.push(path.join(r, 'playwright-core'), path.join(r, 'playwright'),
      path.join(r, '@playwright', 'mcp', 'node_modules', 'playwright-core'));
  }
  for (const name of names) {
    try { return require(name); } catch {}
  }
  throw new Error('Playwright not found. Install it: npm i playwright && npx playwright install chromium');
}

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const dirs = [process.env.PLAYWRIGHT_BROWSERS_PATH, '/inner_container/opt/playwright', '/opt/playwright',
    path.join(os.homedir(), '.cache', 'ms-playwright'), '/root/.cache/ms-playwright'].filter(Boolean);
  for (const d of dirs) {
    let entries;
    try { entries = fs.readdirSync(d).filter(e => /^chromium-\d+$/.test(e)).sort().reverse(); } catch { continue; }
    for (const e of entries) {
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
        const p = path.join(d, e, sub);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) {
    if (fs.existsSync(p)) return p;
  }
  return undefined; // Playwright falls back to the browser it downloaded itself
}

async function launch() {
  const { chromium } = findPlaywright();
  const tmp = os.tmpdir();
  return chromium.launch({
    executablePath: findChrome(),
    args: ['--disable-crash-reporter', '--no-zygote', '--disable-gpu', '--crash-dumps-dir=' + tmp],
    // Chromium's crash handler needs a writable home; sandboxes often mount HOME read-only
    env: { ...process.env, HOME: tmp, XDG_CONFIG_HOME: tmp, XDG_CACHE_HOME: tmp },
  });
}

module.exports = { launch };

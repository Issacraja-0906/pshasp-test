/**
 * Default: run the PSHASP end-to-end spec and upload its fresh result, even on failure.
 * --report-only generates the same report without uploading.
 */
const { spawnSync } = require('node:child_process');
const { existsSync, rmSync } = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const reportOnly = args.includes('--report-only');
if (args.some(arg => arg !== '--report-only' && arg.toLowerCase() !== 'e2e')) {
  console.error('Usage: node scripts/run-xray-suite.js [--report-only]');
  process.exit(1);
}

const playwrightCli = require.resolve('@playwright/test/cli');
const resultsFile = path.join(repoRoot, 'test-results', 'xray-results.json');
const spawnOpts = { stdio: 'inherit', cwd: repoRoot, env: { ...process.env, PLAYWRIGHT_HTML_OPEN: 'never' } };

console.log('Running the PSHASP end-to-end test');
console.log(`Xray results file: ${resultsFile}`);
rmSync(resultsFile, { force: true });
const testResult = spawnSync(
  process.execPath,
  [playwrightCli, 'test', 'tests/endToEndFlow.spec.js', '--reporter=html,./xray-reporter.js'],
  spawnOpts
);

const testCode = testResult.status ?? 1;
if (!existsSync(resultsFile)) {
  console.error('No fresh Xray report was generated. Nothing was uploaded.');
  process.exit(testCode || 1);
}
if (reportOnly) process.exit(testCode);

console.log('Uploading the PSHASP end-to-end result');
const uploadResult = spawnSync(
  process.execPath,
  [path.join(__dirname, 'xray-upload.js')],
  spawnOpts
);

const uploadCode = uploadResult.status ?? 1;
if (uploadCode !== 0) {
  console.error('Xray upload failed');
}
process.exit(testCode !== 0 ? testCode : uploadCode);

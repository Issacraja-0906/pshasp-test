// Upload the saved PSHASP report to an existing Xray Test Execution.
const fs = require('node:fs');
const path = require('node:path');
require('dotenv/config');

const resultsFile = path.resolve(__dirname, '../test-results/xray-results.json');
const baseUrl = (process.env.XRAY_BASE_URL || 'https://xray.cloud.getxray.app/api/v2').replace(/\/$/, '');

function requireEnv(name) {
  if (!process.env[name]) throw new Error(`Missing required env var: ${name}`);
  return process.env[name];
}

async function authenticateXray() {
  const response = await fetch(`${baseUrl}/authenticate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: requireEnv('XRAY_CLIENT_ID'),
      client_secret: requireEnv('XRAY_CLIENT_SECRET'),
    }),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Xray authenticate failed (${response.status}): ${body}`);
  const token = body.trim().replace(/^"|"$/g, '');
  if (!token) throw new Error('Xray authenticate returned an empty token');
  return token;
}

function stripNulls(value) {
  if (Array.isArray(value)) return value.map(stripNulls);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value)
      .filter(([, field]) => field != null)
      .map(([key, field]) => [key, stripNulls(field)]));
  }
  return value;
}

async function uploadXrayResults({ executionKey = process.env.XRAY_TEST_EXECUTION_KEY } = {}) {
  const testExecutionKey = executionKey?.trim();
  if (!testExecutionKey) {
    throw new Error('Set XRAY_TEST_EXECUTION_KEY or pass --execution=KEY to update an existing Test Execution.');
  }
  if (!fs.existsSync(resultsFile)) {
    throw new Error(`Xray results file not found: ${resultsFile}. Run "npm run test:xray" to generate it first.`);
  }
  const report = JSON.parse(fs.readFileSync(resultsFile, 'utf8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(report.tests)) throw new Error(`Expected a tests array in ${resultsFile}`);
  if (!report.tests.length) {
    console.warn(`No tests in ${resultsFile} — skipping upload.`);
    return null;
  }

  const includeSteps = process.env.XRAY_INCLUDE_STEPS?.toLowerCase() === 'true';
  const tests = report.tests.map(test => {
    const result = stripNulls(test);
    delete result.suite; // Older saved reports can contain this local-only field.
    if (!includeSteps) {
      delete result.steps;
      delete result.iterations;
    }
    return result;
  });
  const token = await authenticateXray();
  const response = await fetch(`${baseUrl}/import/execution`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    // Send results only; don't change the Jira issue's fields.
    body: JSON.stringify({ testExecutionKey, tests }),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Xray import failed (${response.status}): ${body}`);
  console.log(`Uploaded ${tests.length} test result(s) to ${testExecutionKey} from ${resultsFile}`);
  console.log(body);
  try { return JSON.parse(body); } catch { return { raw: body }; }
}

async function main(args) {
  if (args.length === 1 && args[0] === '--auth-only') {
    await authenticateXray();
    console.log('Xray authentication OK');
    return;
  }
  if (!args.length) return uploadXrayResults();
  if (args.length === 1 && /^--execution=\S+$/.test(args[0])) {
    return uploadXrayResults({ executionKey: args[0].slice('--execution='.length) });
  }
  throw new Error('Usage: node scripts/xray-upload.js [--execution=KEY | --auth-only]');
}

module.exports = { authenticateXray, uploadXrayResults };
if (require.main === module) {
  main(process.argv.slice(2)).catch(error => {
    console.error(`Xray command failed: ${error.message}`);
    process.exitCode = 1;
  });
}
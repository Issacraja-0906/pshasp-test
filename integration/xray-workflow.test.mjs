// Offline integration check: node --test integration/xray-workflow.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));

test('PSHASP report generation, authentication, upload retry and stale results', async (t) => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'pshasp-xray-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  await mkdir(path.join(cwd, 'scripts'));
  await mkdir(path.join(cwd, 'tests'));
  for (const file of ['package.json', 'playwright.config.js', 'xray-reporter.js',
    'scripts/run-xray-suite.js', 'scripts/xray-upload.js']) {
    await copyFile(path.join(root, file), path.join(cwd, file));
  }
  await symlink(path.join(root, 'node_modules'), path.join(cwd, 'node_modules'), 'junction');
  const spec = path.join(cwd, 'tests', 'endToEndFlow.spec.js');
  await writeFile(spec, `
    const { test, expect } = require('@playwright/test');
    test('offline checklist', { annotation: { type: 'xray', description: 'DEMO-1' } }, () => {
      expect(process.env.FAIL_CHECKLIST).not.toBe('yes');
    });
  `);

  const imports = [];
  let rejectImport = false;
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    if (req.url === '/authenticate') return res.end('"local-token"');
    if (req.url !== '/import/execution' || req.headers.authorization !== 'Bearer local-token') {
      res.writeHead(400).end();
      return;
    }
    imports.push(JSON.parse(body));
    res.writeHead(rejectImport ? 503 : 200).end('{}');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));

  const env = {
    ...process.env, CI: '', FAIL_CHECKLIST: '', XRAY_BASE_URL: `http://127.0.0.1:${server.address().port}`,
    XRAY_CLIENT_ID: 'dummy', XRAY_CLIENT_SECRET: 'dummy', XRAY_TEST_EXECUTION_KEY: 'DEMO-2',
  };
  const run = (...args) => exec(process.execPath, args, { cwd, env });
  const runner = 'scripts/run-xray-suite.js';
  const uploader = 'scripts/xray-upload.js';
  const report = path.join(cwd, 'test-results', 'xray-results.json');

  assert.match((await run(uploader, '--auth-only')).stdout, /Xray authentication OK/);
  await run(runner, '--report-only');
  assert.equal(imports.length, 0);
  const saved = JSON.parse(await readFile(report));
  assert.equal(saved.tests[0].status, 'PASSED');
  assert.ok(!('suite' in saved.tests[0]));
  assert.match(await readFile(path.join(cwd, 'playwright-report', 'index.html'), 'utf8'), /<!DOCTYPE html>/i);

  // Reports saved before the cleanup must still upload without their local metadata.
  saved.tests[0].suite = 'legacy';
  await writeFile(report, JSON.stringify(saved));
  await assert.rejects(run(uploader, '--suite=legacy'), { code: 1 });
  await assert.rejects(run(runner, 'legacy'), { code: 1 });
  assert.equal(imports.length, 0);
  rejectImport = true;
  await assert.rejects(run(uploader), { code: 1 });
  rejectImport = false;
  await run(uploader);
  assert.deepEqual(imports[0], imports[1]);
  assert.equal(imports[1].testExecutionKey, 'DEMO-2');
  assert.equal(imports[1].tests[0].testKey, 'DEMO-1');
  assert.ok(!('suite' in imports[1].tests[0]));
  assert.ok(!('info' in imports[1]));

  env.FAIL_CHECKLIST = 'yes';
  await assert.rejects(run(runner), { code: 1 });
  assert.equal(imports.length, 3);
  assert.equal(imports[2].tests[0].status, 'FAILED');

  await rm(spec);
  await assert.rejects(run(runner), { code: 1 });
  await assert.rejects(readFile(report), { code: 'ENOENT' });
  assert.equal(imports.length, 3, 'a failed startup must not upload the previous result');
});

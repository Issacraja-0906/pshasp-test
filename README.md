# PSHASP checklist end-to-end tests

This Playwright suite tests the Project-Specific Health and Safety Plan workflow in Google Chrome, from creating a checklist to confirming its transfer to HSES through **Send to Power Apps**.

## Setup

From the project root, run `npm ci`. The configured browser is Google Chrome; if it is not installed, run `npx playwright install chrome`.

Set the following variables in a local `.env` file or in your shell. Shell variables take precedence. Do not commit credentials.

```dotenv
PROJECT_MANAGER_USERNAME=
PROJECT_MANAGER_PASSWORD=
SAFETY_PROFESSIONAL_USERNAME=
SAFETY_PROFESSIONAL_PASSWORD=
TEST_DATA_JSON_FILE_PATH=./config/testdata.json
```

In [`config/testdata.json`](config/testdata.json), check the directory users to assign to the checklist and the paths to the files to upload. Part A generates an eight-digit project number and writes it back to this file. Later sessions read that number to reopen the same checklist.

## Run the workflow

```powershell
npx playwright test tests/endToEndFlow.spec.js --project="Google Chrome"
```

The [end-to-end spec](tests/endToEndFlow.spec.js) runs three sessions:

1. **Project Manager:** Creates the checklist, completes Part A, waits for autosave, uploads documents, and submits the Part B environmental review.
2. **Safety Professional:** Reopens the checklist, completes Parts C and D, collects files, and sends the checklist for approval.
3. **Project Manager:** Reopens and approves the checklist, then sends it to Power Apps. The test waits for the application to confirm that the revision was sent to HSES.

Use `npx playwright show-report` to inspect the HTML report and trace. To include the numbered step specs as well, run `npx playwright test`. Those specs share project state and the configuration uses one worker.

### Report the end-to-end result to Xray Cloud

- `npm run test:xray` runs only the end-to-end Playwright spec and writes both the HTML report and `test-results/xray-results.json`. It does not upload.
- `npm run xray:upload` uploads that JSON to the configured Xray Test Execution **without rerunning the browser test**. Use this to retry a failed upload before another Playwright run clears `test-results/`.
- `npm run xray` runs the spec and uploads the fresh result, including a failed test result. The command exits unsuccessfully if the test or upload fails.

For uploads, set `XRAY_CLIENT_ID`, `XRAY_CLIENT_SECRET`, and `XRAY_TEST_EXECUTION_KEY` in `.env` or the shell. The execution key identifies the existing Test Execution to update. The separate `XRAY_TEST_CASE_KEY` identifies the Test itself and defaults to `AIAGT-1389`, matching `features/PSHASP.feature`. `npm run xray:auth` checks credentials without uploading results.

The standard Playwright and CI commands still use only the HTML reporter. To check the Xray scripts without creating a checklist or contacting Xray Cloud, run `node --test integration/xray-workflow.test.mjs`.

## Troubleshooting the final handoff

An HTTP `202 Accepted` means the transfer started, not that it succeeded. If the handoff stops with `SharePoint request failed (403, accessDenied)`, check the connected Microsoft account’s access to the SharePoint resource named in the handoff or service logs. After access is corrected, use **Retry** on the stopped revision. Rerunning the full spec creates a new checklist instead.

## Page Object Model

Keep selectors in `locators/`, page actions and outcome checks in `pages/`, and shared sign-in, grid lookup, and logout actions in `utils/`. [`fixtures/BaseFixture.js`](fixtures/BaseFixture.js) binds these objects to each browser session. Specs in `tests/` call the page objects in workflow order.

## Handoff API performance test: 20 virtual users

[`performance/handoff-load.cjs`](performance/handoff-load.cjs) sends a single burst of 20 `POST /api/checklists/{id}/handoff` requests to the test environment. Each virtual user submits **one different approved revision**. The runner does not create checklists, retry sends, or run as part of the browser E2E suite.

1. Prepare 20 test checklists whose current revisions are approved and have not already been sent or retried. Use representative document counts and sizes.
2. Save an authenticated Playwright storage state for each test identity in the ignored `playwright/.auth/` directory. For example, run `npx playwright codegen --channel=chrome --save-storage=playwright/.auth/pm01.json https://pshasp.test.burnsmcd.app/`, sign in, connect the Microsoft account, then close the browser **without sending**. The identity needs SharePoint access. Reusing one state file simulates 20 concurrent requests as **one identity**, not 20 distinct signed-in users.
3. Create `playwright/.auth/handoff-load.json` as a JSON array with 20 entries like the one below. Storage-state paths are relative to the manifest. Set `checklistId` to the checklist UUID from the URL, not its numeric project number.

```json
[
  { "checklistId": "<approved-checklist-uuid>", "storageState": "pm01.json" }
]
```

Run from the project root:

```powershell
node performance/handoff-load.cjs playwright/.auth/handoff-load.json
```

Read-only checks verify the Microsoft connection, approval, and prior handoff state for all users before any submission. The JSON report separates **POST acceptance latency** (HTTP 202) from **successful transfer duration** (first observed `succeeded` status). Both include p50, p95, and max in milliseconds. Failed transfers are counted separately; the process exits nonzero if any user does not succeed. Status is polled every two seconds for up to five minutes, so completion timings include polling delay. Throughput is successful transfers per minute over this burst, not sustained capacity.

To verify the runner locally without sending data to PSHASP, use `node --test performance/handoff-load.test.cjs`.

### Run the same workload with Apache JMeter

[`performance/handoff-20.jmx`](performance/handoff-20.jmx) is a native JMeter 5.6.3 plan: 20 threads, zero ramp-up, one POST per thread, then GET status polls. Use the same 20-entry manifest described above. The Node preparation command checks prerequisites and writes a CSV; **JMeter itself** sends and times all measured requests. The CSV contains session cookies: keep it in `playwright/.auth/` and regenerate it before each run.

From the project root in PowerShell (adjust the install path if needed):

```powershell
$env:JMETER_HOME = "$env:USERPROFILE\Downloads\apache-jmeter-5.6.3"
node performance/handoff-load.cjs --prepare-jmeter playwright/.auth/handoff-load.json
if ($LASTEXITCODE -ne 0) { throw 'Preflight failed; no handoffs submitted.' }
$csv = (Resolve-Path playwright/.auth/handoff-jmeter.csv).Path
$out = New-Item -ItemType Directory -Force "test-results/jmeter-$(Get-Date -Format yyyyMMdd-HHmmss)"
& "$env:JMETER_HOME\bin\jmeter.bat" -n -t performance/handoff-20.jmx "-Jdata=$csv" -l "$out/samples.jtl" -j "$out/jmeter.log" -e -o "$out/dashboard"
```

In `dashboard/index.html`, **POST handoff - acceptance** measures time to HTTP 202. **Handoff - time to terminal status** includes polling delays and fails if the revision fails, times out, or the submission is rejected. Check each label’s error rate before interpreting its percentiles; the aggregate mixes POSTs, polls, and transactions. JMeter can exit normally even when samples fail. For a local-only verification with `JMETER_HOME` set, run `node --test performance/handoff-jmeter.test.cjs`.
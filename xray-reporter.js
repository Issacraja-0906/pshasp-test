const fs = require('node:fs');
const path = require('node:path');
require('dotenv/config');

const ACTUAL_RESULT_KEY = 'actualResult';
const PARAMETERS_KEY = 'parameters';
const STEP_COMPLETED_SUCCESSFULLY = 'Step completed successfully';
const ITERATION_START = 'Iteration';
const PASSED = 'PASSED';
const FAILED = 'FAILED';
const TODO = 'TODO';
const CONTENT_APPLICATION_JSON = 'application/json';
const CONTENT_APPLICATION_OCTET_STREAM = 'application/octet-stream';
const CONTENT_APPLICATION_ZIP = 'application/zip';
const CONTENT_IMAGE_GIF = 'image/gif';
const CONTENT_IMAGE_JPEG = 'image/jpeg';
const CONTENT_IMAGE_PNG = 'image/png';
const CONTENT_TEXT_PLAIN = 'text/plain';
const CONTENT_VIDEO_MP4 = 'video/mp4';
const CONTENT_VIDEO_WEBM = 'video/webm';

function extractTestKeyFromText(text) {
  if (!text) return null;
  const match = String(text).match(/\b([A-Z][A-Z0-9]+-\d+)\b/);
  return match ? match[1] : null;
}

function extractTestKey(test) {
  const annotations = test.annotations || [];
  for (const annotation of annotations) {
    if (['xray', 'test_key', 'jira'].includes(String(annotation.type || '').toLowerCase())) {
      const key = extractTestKeyFromText(annotation.description);
      if (key) return key;
    }
  }

  const tags = test.tags || [];
  for (const tag of tags) {
    const key = extractTestKeyFromText(String(tag).replace(/^@/, ''));
    if (key) return key;
  }

  const titlePath = typeof test.titlePath === 'function' ? test.titlePath().join(' ') : '';
  return (
    extractTestKeyFromText(test.title) ||
    extractTestKeyFromText(titlePath) ||
    extractTestKeyFromText(test.parent?.title)
  );
}

function filterResults(result) {
  return (result.steps || []).filter(step => !/\bhook|pw:api\b/.test(step.category));
}

function getActualResult(step) {
  if (step.error) {
    return step.error.message;
  }

  const actualResultAttachment = (step.attachments || []).find(att => att.name === ACTUAL_RESULT_KEY);

  return actualResultAttachment
    ? actualResultAttachment.body.toString()
    : STEP_COMPLETED_SUCCESSFULLY;
}

function extractParameters(step, stepParameters) {
  const parametersAttachment = step.attachments.find(att => att.name === PARAMETERS_KEY);
  if (parametersAttachment) {
    const parameters = JSON.parse(parametersAttachment.body.toString().replace(/\uFEFF/, ''));
    Object.entries(parameters).forEach(([key, value]) => {
      stepParameters.push({
        name: key.replace(/\uFEFF/g, ''),
        value: value,
      });
    });
  } else {
    console.log(`No parameters attachment found for step: ${step.title}`);
  }
}

class XrayReporter {
  constructor(options = {}) {
    this.outputFile = path.join(__dirname, 'test-results', 'xray-results.json');
    this.testExecutionKey =
      (options.testExecutionKey || process.env.XRAY_TEST_EXECUTION_KEY || '').trim() || null;
    this.testPlanKey = (options.testPlanKey || process.env.XRAY_TEST_PLAN_KEY || '').trim() || null;
    this.user = (options.user || process.env.XRAY_USER || 'automated-tests').trim();
    this.results = {
      tests: [],
    };
  }

  onBegin() {
    this.startDate = new Date().toISOString();
    console.log(
      this.testPlanKey
        ? `Using Xray test plan: ${this.testPlanKey}`
        : 'Warning: XRAY_TEST_PLAN_KEY is not set. Results will upload without Test Plan linkage.'
    );
  }

  onTestEnd(test, result) {
    console.log(`Processing test: "${test.title}"`);

    const testKey = extractTestKey(test);
    console.log(`Extracted test key: "${testKey}"`);

    if (!testKey) {
      console.warn(`Skipping test without Xray key: ${test.title}`);
      return;
    }

    const evidence = [];
    const steps = [];
    const overallResults = filterResults(result);

    if (test.parent.title.startsWith(ITERATION_START)) {
      const stepCount = Number(test.parent.title.match(/\d+/)[0]);
      const stepGroups = [];
      let iterationSteps = [];
      let stepParameters = [];
      let count = 0;
      for (const step of overallResults) {
        iterationSteps.push({
          status: step.error ? FAILED : PASSED,
          comment: step.title,
          actualResult: getActualResult(step),
        });
        if (step.attachments.find(att => att.name === PARAMETERS_KEY)) {
          extractParameters(step, stepParameters);
        }
        count++;
        if (count === stepCount) {
          stepGroups.push({
            name: `Iteration ${stepGroups.length + 1}`,
            status: iterationSteps.some(step => step.status === FAILED) ? FAILED : PASSED,
            parameters: stepParameters,
            steps: iterationSteps,
          });
          iterationSteps = [];
          stepParameters = [];
          count = 0;
        }
      }
      if (iterationSteps.length > 0) {
        stepGroups.push({
          name: `Iteration ${stepGroups.length + 1}`,
          status: iterationSteps.some(step => step.status === FAILED) ? FAILED : PASSED,
          parameters: stepParameters,
          steps: iterationSteps,
        });
      }
      this.upsertTestResult({
        testKey: testKey,
        status: this.mapStatus(result.status),
        iterations: stepGroups,
      });
    } else {
      if (overallResults.length > 0) {
        for (const step of overallResults) {
          const stepResult = {
            status: step.error ? FAILED : PASSED,
            comment: step.title,
            actualResult: getActualResult(step),
          };

          if (step.duration) {
            stepResult.comment += ` (${step.duration}ms)`;
          }

          steps.push(stepResult);
          console.log(`Step: ${step.title} - ${stepResult.status}`);
        }
      }

      if (result.attachments && result.attachments.length > 0) {
        for (const attachment of result.attachments) {
          if (attachment.path) {
            console.log('Skipping local evidence attachment path for SAST-safe reporting');
          }
        }
      }

      const testResult = {
        testKey: testKey,
        status: this.mapStatus(result.status),
        comment: result.error?.message || `Test ${result.status}`,
      };

      if (steps.length > 0) {
        testResult.steps = steps;
        console.log(`Added ${steps.length} steps for test ${testKey}`);
      }

      if (evidence.length > 0) {
        testResult.evidence = evidence;
      }

      this.upsertTestResult(testResult);
    }

    console.log(`Added test result for: ${testKey}`);
  }

  /** Keep one result per testKey so CI retries replace the prior attempt. */
  upsertTestResult(testResult) {
    const existingIndex = this.results.tests.findIndex(t => t.testKey === testResult.testKey);
    if (existingIndex === -1) {
      this.results.tests.push(testResult);
    } else {
      this.results.tests[existingIndex] = testResult;
    }
  }

  /** Xray Cloud rejects null fields and prefers offset timestamps over trailing Z. */
  formatXrayDate(date = new Date()) {
    return new Date(date).toISOString().replace(/\.\d{3}Z$/, '+00:00');
  }

  buildInfo(finishDate) {
    const summary =
      (process.env.XRAY_TEST_EXECUTION_TITLE || '').trim() ||
      'PSHASP Playwright automation test execution';

    const info = {
      summary,
      description: 'PSHASP test execution results from Playwright automation',
      startDate: this.formatXrayDate(this.startDate),
      finishDate: this.formatXrayDate(finishDate),
    };

    if (this.user) {
      info.user = this.user;
    }
    if (this.testPlanKey) {
      info.testPlanKey = this.testPlanKey;
    }
    return info;
  }

  onEnd() {
    console.log(`Total tests processed: ${this.results.tests.length}`);

    if (this.results.tests.length === 0) {
      if (fs.existsSync(this.outputFile)) fs.unlinkSync(this.outputFile);
      console.warn('No tests with valid Xray test keys found. No results file will be created.');
      return;
    }

    const xrayResults = {
      info: this.buildInfo(new Date()),
      tests: this.results.tests,
    };

    if (this.testExecutionKey) {
      xrayResults.testExecutionKey = this.testExecutionKey;
      console.log(`Using existing test execution: ${xrayResults.testExecutionKey}`);
    }

    if (this.testPlanKey) {
      console.log(`Added testPlanKey to Xray results: ${this.testPlanKey}`);
    }

    const outputDir = path.dirname(this.outputFile);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(this.outputFile, JSON.stringify(xrayResults, null, 2));

    const totalTests = this.results.tests.length;
    const testsWithEvidence = this.results.tests.filter(
      t => t.evidence && t.evidence.length > 0
    ).length;
    const testsWithSteps = this.results.tests.filter(t => t.steps && t.steps.length > 0).length;

    console.log(`Xray Report Summary:`);
    console.log(`  Total tests with Xray keys: ${totalTests}`);
    console.log(`  Tests with steps: ${testsWithSteps}`);
    console.log(`  Tests with evidence: ${testsWithEvidence}`);
    console.log(`Xray results written to: ${this.outputFile}`);
  }

  mapStatus(playwrightStatus) {
    const statusMap = {
      passed: PASSED,
      failed: FAILED,
      timedOut: FAILED,
      skipped: TODO,
      interrupted: FAILED,
    };
    return statusMap[playwrightStatus] || FAILED;
  }

  getContentType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const contentTypes = {
      '.png': CONTENT_IMAGE_PNG,
      '.jpg': CONTENT_IMAGE_JPEG,
      '.jpeg': CONTENT_IMAGE_JPEG,
      '.gif': CONTENT_IMAGE_GIF,
      '.webm': CONTENT_VIDEO_WEBM,
      '.mp4': CONTENT_VIDEO_MP4,
      '.zip': CONTENT_APPLICATION_ZIP,
      '.json': CONTENT_APPLICATION_JSON,
      '.txt': CONTENT_TEXT_PLAIN,
    };
    return contentTypes[ext] || CONTENT_APPLICATION_OCTET_STREAM;
  }
}

module.exports = XrayReporter;

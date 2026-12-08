import { test } from '../fixtures/BaseFixture';

test('End to End Flow', {
    annotation: { type: 'xray', description: process.env.XRAY_TEST_CASE_KEY?.trim() || 'AIAGT-1389' },
}, async ({ newSession, signInWithWindowsAuth, partAProjectInformation, partBEnvironmentalReview, logout }) => {

    // One test covers the whole workflow (four sign-ins), so it needs far more than the 90s default
    test.setTimeout(10 * 60 * 1000);
    
    await signInWithWindowsAuth.signInWithWindowsAuthProjectManager();
    await partAProjectInformation.partAProjectInformationFunction();
    await partBEnvironmentalReview.partBEnvironmentalReviewFunction();
    await logout.signOut();

    // Fresh browser context; use only these page objects from here on
    const session = await newSession();
    await session.signInWithWindowsAuth.signInWithWindowsAuthSafetyProfessional();
    await session.filterProjectNumberFromGrid.filterProjectNumber();
    await session.partCApplicableDocuments.partCApplicableDocumentsFunction();
    await session.partDHaspInformation.partDHaspInformationFunction();
    await session.collectFiles.collectFilesFunction();
    await session.modificationRequired.modificationRequiredFunction();
    await session.logout.signOut();

    // signOut() closes the page, so the Project Manager needs another fresh session
    const pmSession = await newSession();
    await pmSession.signInWithWindowsAuth.signInWithWindowsAuthProjectManager();
    await pmSession.filterProjectNumberFromGrid.filterProjectNumber();
    await pmSession.approveChecklist.approveChecklistFunction();
    await pmSession.sendToPowerApps.sendToPowerAppsFunction();
    await pmSession.logout.signOut();

});
import { test } from '../fixtures/BaseFixture';

test('Part C - Applicable Documents', async ({ signInWithWindowsAuth, filterProjectNumberFromGrid, partCApplicableDocuments, logout }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthSafetyProfessional();
    await filterProjectNumberFromGrid.filterProjectNumber();
    await partCApplicableDocuments.partCApplicableDocumentsFunction();
    await logout.signOut();

});
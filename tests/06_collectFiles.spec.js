import { test } from '../fixtures/BaseFixture';

test('Collect Files', async ({ signInWithWindowsAuth, filterProjectNumberFromGrid, collectFiles, logout }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthSafetyProfessional();
    await filterProjectNumberFromGrid.filterProjectNumber();
    await collectFiles.collectFilesFunction();
    await logout.signOut();

});
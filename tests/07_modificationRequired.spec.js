import { test } from '../fixtures/BaseFixture';

test('Modification Required', async ({ signInWithWindowsAuth, filterProjectNumberFromGrid, modificationRequired, logout }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthSafetyProfessional();
    await filterProjectNumberFromGrid.filterProjectNumber();
    await modificationRequired.modificationRequiredFunction();
    await logout.signOut();

});
import { test } from '../fixtures/BaseFixture';

test('Part D - HASP Information', async ({ signInWithWindowsAuth, filterProjectNumberFromGrid, partDHaspInformation, logout }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthSafetyProfessional();
    await filterProjectNumberFromGrid.filterProjectNumber();
    await partDHaspInformation.partDHaspInformationFunction();
    await logout.signOut();

});
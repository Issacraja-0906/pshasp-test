import { test } from '../fixtures/BaseFixture';

test('Filter Project Number From Grid', async ({ signInWithWindowsAuth, filterProjectNumberFromGrid }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthProjectManager();
    await filterProjectNumberFromGrid.filterProjectNumber();

});
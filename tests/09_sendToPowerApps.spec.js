import { test } from '../fixtures/BaseFixture';

test('Send to Power Apps', async ({ signInWithWindowsAuth, filterProjectNumberFromGrid, sendToPowerApps, logout }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthProjectManager();
    await filterProjectNumberFromGrid.filterProjectNumber();
    await sendToPowerApps.sendToPowerAppsFunction();
    await logout.signOut();

});
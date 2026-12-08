import { test } from '../fixtures/BaseFixture';

test('Approve Checklist', async ({ signInWithWindowsAuth, filterProjectNumberFromGrid, approveChecklist, logout }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthProjectManager();
    await filterProjectNumberFromGrid.filterProjectNumber();
    await approveChecklist.approveChecklistFunction();
    await logout.signOut();

});
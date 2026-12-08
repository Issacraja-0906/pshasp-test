import { test } from '../fixtures/BaseFixture';

test('Sign Out', async ({ signInWithWindowsAuth, logout }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthProjectManager();
    await logout.signOut();

});
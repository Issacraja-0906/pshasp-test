import { test } from '../fixtures/BaseFixture';

test('Authentication', async ({ signInWithWindowsAuth }) => {

  await signInWithWindowsAuth.signInWithWindowsAuthProjectManager();

});
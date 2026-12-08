import { test } from '../fixtures/BaseFixture';

test('Part A - Project Information', async ({ signInWithWindowsAuth, partAProjectInformation, logout }) => {

  await signInWithWindowsAuth.signInWithWindowsAuthProjectManager();
  await partAProjectInformation.partAProjectInformationFunction();
  await logout.signOut();

});
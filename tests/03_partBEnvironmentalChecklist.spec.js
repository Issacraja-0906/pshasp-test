import { test } from '../fixtures/BaseFixture';

test('Part B - Environmental Review', async ({ signInWithWindowsAuth, filterProjectNumberFromGrid, partBEnvironmentalReview, logout }) => {

    await signInWithWindowsAuth.signInWithWindowsAuthProjectManager();
    await filterProjectNumberFromGrid.filterProjectNumber();
    await partBEnvironmentalReview.partBEnvironmentalReviewFunction();
    await logout.signOut();

});
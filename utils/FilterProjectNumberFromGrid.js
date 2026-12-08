import { PROJECT_NUMBER_FILTER, CONTINUE_BUTTON, PROJECT_ROW, CONTINUE_LINK_ROLE, CONTINUE_LINK_NAME } from '../locators/FilterProjectNumberFromGridLocators';
import fs from 'fs';

export class FilterProjectNumberFromGrid {

    page;
    projectNumberFilterLocator;
    continueButtonLocator;

    constructor(page) {
        this.page = page;
        this.projectNumberFilterLocator = this.page.locator(PROJECT_NUMBER_FILTER);
        this.continueButtonLocator = this.page.locator(CONTINUE_BUTTON);
    }

    async filterProjectNumber() {
        try {

            // Read fresh: Part A rewrites the project number in the JSON file during the run
            const testdata = JSON.parse(fs.readFileSync(process.env.TEST_DATA_JSON_FILE_PATH, 'utf8'));
            const projectNumber = testdata.partAProjectInformation.projectNumber;
            await this.projectNumberFilterLocator.click();
            await this.projectNumberFilterLocator.fill(projectNumber);

            // Click on search button to filter project number
            await this.page.keyboard.press('Enter');

            // Click on continue button of the row matching the project number
            await this.page.locator(PROJECT_ROW).filter({ hasText: projectNumber }).getByRole(CONTINUE_LINK_ROLE, { name: CONTINUE_LINK_NAME }).click();
        } catch (error) {
            console.error('Error during filtering project number from grid:', error);
            throw error;
        }
    }
}
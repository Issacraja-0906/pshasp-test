import { COLLECT_FILES_BUTTON } from '../locators/CollectFilesLocators';

export class CollectFiles {

    page;
    collectFilesButton;

    constructor(page) {
        this.page = page;
        this.collectFilesButton = this.page.locator(COLLECT_FILES_BUTTON);
    }

    async collectFilesFunction() {
        try {

            //Collect Files Button
            await this.collectFilesButton.click();
        } catch (error) {
            console.error('Error during Collect Files:', error);
            throw error;
        }
    }
}
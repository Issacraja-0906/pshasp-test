import { COLLECT_FILES_BUTTON } from '../locators/CollectFilesLocators';

export class CollectFiles {
    page;
    collectFilesButton;

    constructor(page) {
        this.page = page;
        this.collectFilesButton = this.page.locator(COLLECT_FILES_BUTTON);
    }

    async collectFilesFunction() {
        await this.collectFilesButton.click();
    }
}
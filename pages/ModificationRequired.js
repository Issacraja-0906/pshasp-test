import {
    ROW,
    SAVE_MODIFICATION_REQUEST,
    SEND_TO_PROJECT_MANAGER_FOR_APPROVAL,
    getRadioButtonLocator,
    getCommentLocator,
    getDocumentTypeNameLocator,
    getAttachFileLocator,
} from '../locators/ModificationRequiredLocators';
import testdata from '../config/testdata.json';

export class ModificationRequired {
    page;
    saveModificationRequestButton;
    sendToProjectManagerForApprovalButton;

    constructor(page) {
        this.page = page;
        this.saveModificationRequestButton = this.page.locator(SAVE_MODIFICATION_REQUEST);
        this.sendToProjectManagerForApprovalButton = this.page.locator(SEND_TO_PROJECT_MANAGER_FOR_APPROVAL);
    }

    async modificationRequiredFunction() {
        const modificationData = testdata.modificationRequired;

        if (modificationData.modificationRequired === 'Yes') {
            await this.completeModificationRequest(modificationData);
        }

        await this.sendToProjectManagerForApprovalButton.click();
    }

    async completeModificationRequest(modificationData) {
        const targetRow = this.page.locator(ROW).filter({ hasText: modificationData.title });

        await targetRow.locator(getRadioButtonLocator()).check();
        await targetRow.locator(getCommentLocator()).fill(modificationData.comment);
        await targetRow
            .locator(getDocumentTypeNameLocator(modificationData.documentType))
            .check();
        await targetRow
            .locator(getAttachFileLocator())
            .setInputFiles(modificationData.filePath);

        await this.saveModificationRequestButton.click();
    }
}
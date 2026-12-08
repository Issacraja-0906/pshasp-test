import { ROW, SAVE_MODIFICATION_REQUEST, SEND_TO_PROJECT_MANAGER_FOR_APPROVAL, getRadioButtonLocator, getCommentLocator, getDocumentTypeNameLocator, getAttachFileLocator } from '../locators/ModificationRequiredLocators';
import testdata from '../config/testdata.json';

export class ModificationRequired {

    constructor(page) {
        this.page = page;
        this.savemodificationRequestButton = this.page.locator(SAVE_MODIFICATION_REQUEST);
        this.sendToProjectManagerForApprovalButton = this.page.locator(SEND_TO_PROJECT_MANAGER_FOR_APPROVAL);
    }

    async modificationRequiredFunction() {
        try {

            const modificationRequired = testdata.modificationRequired.modificationRequired;

            if (modificationRequired === "Yes") {

                // Identify the exact row
                const targetRow = this.page.locator(ROW).filter({ hasText: testdata.modificationRequired.title });

                // Enable modification required
                const toggleButton = targetRow.locator(getRadioButtonLocator());
                await toggleButton.check();

                // Enter modification comment
                const commentTextbox = targetRow.locator(getCommentLocator());
                await commentTextbox.fill(testdata.modificationRequired.comment);

                // Select document type
                const documentTypeRadioButton = targetRow.locator(getDocumentTypeNameLocator(testdata.modificationRequired.documentType));
                await documentTypeRadioButton.check();

                // Upload attachment
                const attachFileInput = targetRow.locator(getAttachFileLocator());
                await attachFileInput.setInputFiles(testdata.modificationRequired.filePath);

                // Save modification request
                await this.savemodificationRequestButton.click();
            }

            // Send modification request for approval
            await this.sendToProjectManagerForApprovalButton.click();
        } catch (error) {
            console.error('Error during Modification Request submission:', error);
            throw error;
        }
    }
}
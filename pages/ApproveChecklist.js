import { APPROVE_CHECKLIST_BUTTON, CONTINUE_TO_SEND_TO_POWER_APPS_BUTTON } from '../locators/ApproveChecklistLocators';

export class ApproveChecklist {
    page;
    approveChecklistButton;
    continueToSendToPowerAppsButton;

    constructor(page) {
        this.page = page;
        this.approveChecklistButton = this.page.locator(APPROVE_CHECKLIST_BUTTON);
        this.continueToSendToPowerAppsButton = this.page.locator(CONTINUE_TO_SEND_TO_POWER_APPS_BUTTON);
    }

    async approveChecklistFunction() {
        await this.approveChecklistButton.click();
        await this.continueToSendToPowerAppsButton.click();
    }
}
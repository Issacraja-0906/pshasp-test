import { expect } from '@playwright/test';
import { SEND_TO_POWER_APPS_BUTTON, CONFIRM_BUTTON, CONNECT_TO_MICROSOFT_ACCOUNT, CHOOSE_MAIL_ID, HANDOFF_RESULT } from '../locators/SendToPowerAppsLocators';

export class SendToPowerApps {

    page;
    sendToPowerAppsButton;
    confirmButton;
    connectToMicrosoftAccountButton;
    chooseMailId;

    constructor(page) {
        this.page = page;
        this.sendToPowerAppsButton = this.page.locator(SEND_TO_POWER_APPS_BUTTON);
        this.confirmButton = this.page.locator(CONFIRM_BUTTON);
        this.connectToMicrosoftAccountButton = this.page.locator(CONNECT_TO_MICROSOFT_ACCOUNT);
        this.chooseMailId = this.page.locator(CHOOSE_MAIL_ID);
        this.handoffResult = this.page.locator(HANDOFF_RESULT);
    }

    async sendToPowerAppsFunction() {
        try {

            // Continue with Microsoft Account (only shown when not yet connected)
            const connectShown = await this.connectToMicrosoftAccountButton.waitFor({ state: 'visible', timeout: 5000 }).then(() => true, () => false);
            if (connectShown) {
                await this.connectToMicrosoftAccountButton.click();

                // Wait for the mail ID options to be visible
                await this.chooseMailId.first().click();
                await this.page.waitForLoadState('networkidle');
            }

            //Send to Power Apps Button
            await this.sendToPowerAppsButton.click();

            // Confirm Button
            await this.confirmButton.click();

            // Confirmation starts a background transfer. Wait for its result before signing out.
            const result = await this.handoffResult.innerText({ timeout: 180000 });
            // expect(result).toContain('was sent to HSES as');
        } catch (error) {
            console.error('Error during Send to Power Apps:', error);
            throw error;
        }
    }
}
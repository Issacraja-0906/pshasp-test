import {
    SEND_TO_POWER_APPS_BUTTON,
    CONFIRM_BUTTON,
    CONNECT_TO_MICROSOFT_ACCOUNT,
    CHOOSE_MAIL_ID,
    HANDOFF_RESULT,
} from '../locators/SendToPowerAppsLocators';

export class SendToPowerApps {
    page;
    sendToPowerAppsButton;
    confirmButton;
    connectToMicrosoftAccountButton;
    chooseMailId;
    handoffResult;

    constructor(page) {
        this.page = page;
        this.sendToPowerAppsButton = this.page.locator(SEND_TO_POWER_APPS_BUTTON);
        this.confirmButton = this.page.locator(CONFIRM_BUTTON);
        this.connectToMicrosoftAccountButton = this.page.locator(CONNECT_TO_MICROSOFT_ACCOUNT);
        this.chooseMailId = this.page.locator(CHOOSE_MAIL_ID);
        this.handoffResult = this.page.locator(HANDOFF_RESULT);
    }

    async sendToPowerAppsFunction() {
        await this.connectMicrosoftAccountIfRequired();
        await this.sendToPowerAppsButton.click();
        await this.confirmButton.click();

        // Confirmation starts a background transfer. Wait for it before signing out.
        await this.handoffResult.innerText({ timeout: 180000 });
    }

    async connectMicrosoftAccountIfRequired() {
        const connectButtonIsVisible = await this.connectToMicrosoftAccountButton
            .waitFor({ state: 'visible', timeout: 5000 })
            .then(() => true, () => false);

        if (connectButtonIsVisible) {
            await this.connectToMicrosoftAccountButton.click();
            await this.chooseMailId.first().click();
            await this.page.waitForLoadState('networkidle');
        }
    }
}
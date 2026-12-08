import { STAY_SIGNED_IN_HEADING, EMAIL_INPUT, NEXT_OR_SIGN_IN_OR_YES_BUTTON, PASSWORD_INPUT, ACKNOWLEDGE_BUTTON } from '../locators/AuthLoginLocators';

const APP_HOSTNAME = 'pshasp.test.burnsmcd.app';

export class SignInWithWindowsAuth {

    page;
    emailInputLocator;
    nextOrSignInOrYesButtonLocator;
    passwordInputLocator;
    acknowledgeButtonLocator;

    constructor(page) {
        this.page = page;
        this.emailInputLocator = this.page.locator(EMAIL_INPUT);
        this.nextOrSignInOrYesButtonLocator = this.page.locator(NEXT_OR_SIGN_IN_OR_YES_BUTTON);
        this.passwordInputLocator = this.page.locator(PASSWORD_INPUT);
        this.acknowledgeButtonLocator = this.page.locator(ACKNOWLEDGE_BUTTON);
    }

    async signInWithWindowsAuthProjectManager() {
        await this.signIn(process.env.PROJECT_MANAGER_USERNAME, process.env.PROJECT_MANAGER_PASSWORD);
    }

    async signInWithWindowsAuthSafetyProfessional() {
        await this.signIn(process.env.SAFETY_PROFESSIONAL_USERNAME, process.env.SAFETY_PROFESSIONAL_PASSWORD);
    }

    async signIn(username, password) {
        try {
            await this.page.goto('/');

            // Email
            await this.emailInputLocator.fill(username);

            //Next Button
            await this.nextOrSignInOrYesButtonLocator.click();

            // Password
            await this.passwordInputLocator.fill(password);

            //Sign-in Button
            await this.nextOrSignInOrYesButtonLocator.click();

            // After sign-in either the optional "Stay signed in?" prompt or the application appears; wait for whichever comes first
            const staySignedInPrompt = this.page.locator(STAY_SIGNED_IN_HEADING);
            await Promise.any([
                staySignedInPrompt.waitFor({ state: 'visible', timeout: 60000 }),
                this.page.waitForURL(url => url.hostname === APP_HOSTNAME, { timeout: 60000 })
            ]);
            if (await staySignedInPrompt.isVisible()) {
                await this.nextOrSignInOrYesButtonLocator.click();
            }

            await this.page.waitForURL(url => url.hostname === APP_HOSTNAME, { timeout: 60000 });
        } catch (error) {
            console.error('Error during Windows authentication sign-in:', error);
            throw error;
        }
    }
}
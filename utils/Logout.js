import { AVATAR_BUTTON, LOGOUT_BUTTON } from '../locators/LogoutLocators';

export class Logout {

    page;
    avatarButtonLocator;
    logoutButtonLocator;

    constructor(page) {
        this.page = page;
        this.avatarButtonLocator = this.page.locator(AVATAR_BUTTON);
        this.logoutButtonLocator = this.page.locator(LOGOUT_BUTTON);
    }

    async signOut() {
        try {

            // Click on avatar button to open the profile menu
            try {
                await this.avatarButtonLocator.click();
            } catch (e) {
                console.log('Avatar button click failed, continuing...');
            }

            // Click on logout button to sign out
            try {
                await this.logoutButtonLocator.click();
            } catch (e) {
                console.log('Logout button click failed, continuing...');
            }

            //Context Close
            try {
                await this.page.close();
            } catch (e) {
                console.log('Page already closed');
            }
        } catch (error) {
            console.error('Error during sign out:', error);
        }
    }
}
import { test as base } from '@playwright/test';
import { SignInWithWindowsAuth } from '../utils/SignInWithWindowsAuth';
import { Logout } from '../utils/Logout';
import { FilterProjectNumberFromGrid } from '../utils/FilterProjectNumberFromGrid';
import { Part_A_Project_Information } from '../pages/Part_A_Project_Information';
import { Part_B_Environmental_Checklist } from '../pages/Part_B_Environmental_Checklist';
import { Part_C_Applicable_Documents } from '../pages/Part_C_Applicable_Documents';
import { Part_D_HASP_Information } from '../pages/Part_D_HASP_Information';
import { CollectFiles } from '../pages/CollectFiles';
import { ModificationRequired } from '../pages/ModificationRequired';
import { ApproveChecklist } from '../pages/ApproveChecklist';
import { SendToPowerApps } from '../pages/Send_To_Power_Apps';

const createPageObjects = (page) => ({
    page,
    signInWithWindowsAuth: new SignInWithWindowsAuth(page),
    logout: new Logout(page),
    filterProjectNumberFromGrid: new FilterProjectNumberFromGrid(page),
    partAProjectInformation: new Part_A_Project_Information(page),
    partBEnvironmentalReview: new Part_B_Environmental_Checklist(page),
    partCApplicableDocuments: new Part_C_Applicable_Documents(page),
    partDHaspInformation: new Part_D_HASP_Information(page),
    collectFiles: new CollectFiles(page),
    modificationRequired: new ModificationRequired(page),
    approveChecklist: new ApproveChecklist(page),
    sendToPowerApps: new SendToPowerApps(page)
});

export const test = base.extend({

    // Closes the current browser context and returns page objects bound to a brand new one (no cookies or storage carried over).
    // Page objects hold locators of the page they were created with, so the old ones can't be used afterwards.
    // Needed after every logout, since Logout.signOut() closes the page.
    newSession: async ({ browser, context, baseURL, viewport, userAgent }, use) => {
        let currentContext = context;
        await use(async () => {
            await currentContext.close();
            currentContext = await browser.newContext({ baseURL, viewport, userAgent });
            return createPageObjects(await currentContext.newPage());
        });
    },

    signInWithWindowsAuth: async ({ page }, use) => {
        const signInWithWindowsAuthObject = new SignInWithWindowsAuth(page);
        await use(signInWithWindowsAuthObject);
    },

    logout: async ({ page }, use) => {
        const logoutObject = new Logout(page);
        await use(logoutObject);
    },

    filterProjectNumberFromGrid: async ({ page }, use) => {
        const filterProjectNumberFromGridObject = new FilterProjectNumberFromGrid(page);
        await use(filterProjectNumberFromGridObject);
    },

    partAProjectInformation: async ({ page }, use) => {
        const partAProjectInformationObject = new Part_A_Project_Information(page);
        await use(partAProjectInformationObject);
    },

    partBEnvironmentalReview: async ({ page }, use) => {
        const partBEnvironmentalReviewObject = new Part_B_Environmental_Checklist(page);
        await use(partBEnvironmentalReviewObject);
    },

    partCApplicableDocuments: async ({ page }, use) => {
        const partCApplicableDocumentsObject = new Part_C_Applicable_Documents(page);
        await use(partCApplicableDocumentsObject);
    },

    partDHaspInformation: async ({ page }, use) => {
        const partDHaspInformationObject = new Part_D_HASP_Information(page);
        await use(partDHaspInformationObject);
    },

    collectFiles: async ({ page }, use) => {
        const collectFilesObject = new CollectFiles(page);
        await use(collectFilesObject);
    },

    modificationRequired: async ({ page }, use) => {
        const modificationRequiredObject = new ModificationRequired(page);
        await use(modificationRequiredObject);
    },

    approveChecklist: async ({ page }, use) => {
        const approveChecklistObject = new ApproveChecklist(page);
        await use(approveChecklistObject);
    },
    
    sendToPowerApps: async ({ page }, use) => {
        const sendToPowerAppsObject = new SendToPowerApps(page);
        await use(sendToPowerAppsObject);
    }
})
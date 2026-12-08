import { NEW_CHECKLIST_BUTTON, PROJECT_NUMBER, PROJECT_NUMBER_DROPDOWN, UNSAVED_CHANGES_STATUS, SAVED_STATUS, ENVIRONMENTAL_REVIEW_HEADING_ROLE, ENVIRONMENTAL_REVIEW_HEADING_NAME, PROJECT_NAME, PROJECT_ADDRESS, GLOBAL_PRACTICE_DROPDOWN, STATE, CLIENT, PROJECT_MANAGER, PROJECT_MANAGER_DROPDOWN_OPTION, SELECTED_PROJECT_MANAGER, SAFETY_PROFESSIONAL, SAFETY_PROFESSIONAL_DROPDOWN_OPTION, SELECTED_SAFETY_PROFESSIONAL, REGION, LOCATION, CONSTRUCTION_START_DATE, DATE_THIS_PLAN_NEEDS_TO_BE_COMPLETED, PROJECT_OWING_ORGANIZATION, PROJECT_SCOPE_OF_WORK, SAVE_PROJECT_DETAILS, NUMBER_OF_QUESTIONS, CONTINUE_TO_ENVIRONMENTAL_REVIEW, CLIENT_DOCUMENTS, ADDITIONAL_DOCUMENTS, getDropDownOptionLocator, getGlobalPracticeOptionLocator, getAnswerLocator } from '../locators/Part_A_Project_Information_Locators';
import testdata from '../config/testdata.json';
import fs from 'fs';
import { expect } from '@playwright/test';

export class Part_A_Project_Information {

    page;
    newChecklistButtonLocator;
    projectNumberLocator;
    projectNumberDropdownLocator;
    projectNameInputLocator;
    projectAddressInputLocator;
    globalPracticeDropdownLocator;
    stateInputLocator;
    clientInputLocator;
    projectManagerInputLocator;
    projectManagerDropdownOptionLocator;
    safetyProfessionalInputLocator;
    safetyProfessionalDropdownOptionLocator;
    regionInputLocator;
    locationInputLocator;
    constructionStartDateInputLocator;
    dateThisPlanNeedsToBeCompletedInputLocator;
    projectOwningOrganizationInputLocator;
    projectScopeOfWorkInputLocator;
    saveProjectDetailsButtonLocator;
    numberOfQuestionsLocator;
    answerLocator;
    continueToEnvironmentalReviewButtonLocator;
    clientDocumentsButtonLocator;
    additionalDocumentsButtonLocator;

    constructor(page) {
        this.page = page;
        this.newChecklistButtonLocator = this.page.locator(NEW_CHECKLIST_BUTTON);
        this.projectNumberLocator = this.page.locator(PROJECT_NUMBER);
        this.projectNumberDropdownLocator = this.page.locator(PROJECT_NUMBER_DROPDOWN);
        this.projectNameInputLocator = this.page.locator(PROJECT_NAME);
        this.projectAddressInputLocator = this.page.locator(PROJECT_ADDRESS);
        this.globalPracticeDropdownLocator = this.page.locator(GLOBAL_PRACTICE_DROPDOWN);
        this.stateInputLocator = this.page.locator(STATE);
        this.clientInputLocator = this.page.locator(CLIENT);
        this.projectManagerInputLocator = this.page.locator(PROJECT_MANAGER);
        this.projectManagerDropdownOptionLocator = this.page.locator(PROJECT_MANAGER_DROPDOWN_OPTION);
        this.safetyProfessionalInputLocator = this.page.locator(SAFETY_PROFESSIONAL);
        this.safetyProfessionalDropdownOptionLocator = this.page.locator(SAFETY_PROFESSIONAL_DROPDOWN_OPTION);
        this.regionInputLocator = this.page.locator(REGION);
        this.locationInputLocator = this.page.locator(LOCATION);
        this.constructionStartDateInputLocator = this.page.locator(CONSTRUCTION_START_DATE);
        this.dateThisPlanNeedsToBeCompletedInputLocator = this.page.locator(DATE_THIS_PLAN_NEEDS_TO_BE_COMPLETED);
        this.projectOwningOrganizationInputLocator = this.page.locator(PROJECT_OWING_ORGANIZATION);
        this.projectScopeOfWorkInputLocator = this.page.locator(PROJECT_SCOPE_OF_WORK);
        this.saveProjectDetailsButtonLocator = this.page.locator(SAVE_PROJECT_DETAILS);
        this.numberOfQuestionsLocator = this.page.locator(NUMBER_OF_QUESTIONS);
        this.continueToEnvironmentalReviewButtonLocator = this.page.locator(CONTINUE_TO_ENVIRONMENTAL_REVIEW);
        this.clientDocumentsButtonLocator = this.page.locator(CLIENT_DOCUMENTS);
        this.additionalDocumentsButtonLocator = this.page.locator(ADDITIONAL_DOCUMENTS);
    }

    async partAProjectInformationFunction() {
        // New Checklist
        await this.newChecklistButtonLocator.click();

        //DropDown Option Selection
        const checklistOption = getDropDownOptionLocator(testdata.partAProjectInformation.newCheckListDropDownOption);
        await this.page.locator(checklistOption).click();

        await this.projectNumber(testdata.partAProjectInformation.projectNumber);
        await this.projectName(testdata.partAProjectInformation.projectName);
        await this.projectAddress(testdata.partAProjectInformation.projectAddress);
        await this.globalPractice(testdata.partAProjectInformation.globalPracticeOption);
        await this.state(testdata.partAProjectInformation.state);
        await this.client(testdata.partAProjectInformation.client);
        await this.projectManager(testdata.partAProjectInformation.projectManager);
        await this.safetyProfessional(testdata.partAProjectInformation.safetyProfessional);
        await this.region(testdata.partAProjectInformation.region);
        await this.location(testdata.partAProjectInformation.location);
        await this.constructionStartDate(testdata.partAProjectInformation.constructionStartDate);
        await this.endDate(testdata.partAProjectInformation.dateThisPlanNeedsToBeCompleted);
        await this.projectOwningOrganization(testdata.partAProjectInformation.projectOwingOrganization);
        await this.projectScopeOfWork(testdata.partAProjectInformation.projectScopeOfWork);

        // Completing the required fields creates the checklist and removes the manual Save button.
        await expect(this.page.locator(SAVED_STATUS)).toBeVisible();

        // Questions and Answers
        await this.numberOfQuestionsLocator.first().waitFor();
        const numberOfQuestions = await this.numberOfQuestionsLocator.count();
        for (let i = 1; i <= numberOfQuestions; i++) {
            const answerLocator = getAnswerLocator(i, testdata.partAProjectInformation.answer);
            await this.page.locator(answerLocator).click();
        }

        // Client Documents
        await this.clientDocumentsButtonLocator.setInputFiles(testdata.partAProjectInformation.clientDocumentImportFilePath);

        // Additional Documents
        await this.additionalDocumentsButtonLocator.setInputFiles(testdata.partAProjectInformation.additionalDocumentImportFilePath);

        await this.continueToEnvironmentalReviewButtonLocator.click();
        await expect(this.page.getByRole(ENVIRONMENTAL_REVIEW_HEADING_ROLE, { name: ENVIRONMENTAL_REVIEW_HEADING_NAME })).toBeVisible();
    }

    async projectNumber(projectNumberValue) {
        const timestamp = Date.now().toString().slice(-5);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        const uniqueProjectNumber = `${timestamp}${random}`;
        
        console.log(`Generated unique project number: ${uniqueProjectNumber}`);
        
        await this.projectNumberLocator.fill(uniqueProjectNumber);
        await this.page.waitForTimeout(500);
        
        const projectDropdownOptions = await this.projectNumberDropdownLocator.allTextContents().catch(() => []);
        if (projectDropdownOptions.length > 0) {
            await this.projectNumberDropdownLocator.first().click();
        }
        
        testdata.partAProjectInformation.projectNumber = uniqueProjectNumber;
        fs.writeFileSync(
            process.env.TEST_DATA_JSON_FILE_PATH,
            JSON.stringify(testdata, null, 2)
        );
    }

    async fillIfEmpty(locator, value) {
        try {
            const currentValue = await locator.inputValue().catch(() => '');
            if (!currentValue.trim() && typeof value === 'string' && value.trim()) {
                await locator.fill(value);
            }
        } catch (error) {
            // Field might not exist
        }
    }

    async projectName(projectNameValue) {
        await this.fillIfEmpty(this.projectNameInputLocator, projectNameValue);
    }

    async projectAddress(projectAddressValue) {
        await this.fillIfEmpty(this.projectAddressInputLocator, projectAddressValue);
    }

    async globalPractice(globalPracticeOptionValue) {
        await expect(this.globalPracticeDropdownLocator).toBeEnabled();
        if (!(await this.globalPracticeDropdownLocator.getAttribute('class') || '').split(/\s+/).includes('placeholder')) {
            return;
        }
        if (typeof globalPracticeOptionValue !== 'string' || !globalPracticeOptionValue.trim()) {
            throw new Error('Missing test JSON fallback for globalPracticeOption');
        }
        await this.globalPracticeDropdownLocator.click();
        const globalPracticeOption = getGlobalPracticeOptionLocator(globalPracticeOptionValue);
        await this.page.locator(globalPracticeOption).click();
    }

    async state(stateValue) {
        await this.fillIfEmpty(this.stateInputLocator, stateValue);
    }

    async client(clientValue) {
        await this.fillIfEmpty(this.clientInputLocator, clientValue);
    }

    async projectManager(projectManagerValue) {
        const selectedPeople = this.page.locator(SELECTED_PROJECT_MANAGER);
        if (await selectedPeople.count() > 0) {
            return;
        }
        
        await this.projectManagerInputLocator.fill(projectManagerValue);
        await this.projectManagerDropdownOptionLocator.filter({ hasText: projectManagerValue }).click();
    }

    async safetyProfessional(safetyProfessionalValue) {
        const selectedPeople = this.page.locator(SELECTED_SAFETY_PROFESSIONAL);
        if (await selectedPeople.count() > 0) {
            return;
        }
        
        await this.safetyProfessionalInputLocator.fill(safetyProfessionalValue);
        await this.safetyProfessionalDropdownOptionLocator.filter({ hasText: safetyProfessionalValue }).click();
    }

    async region(regionValue) {
        await this.fillIfEmpty(this.regionInputLocator, regionValue);
    }

    async location(locationValue) {
        if (await this.locationInputLocator.isVisible()) {
            await this.fillIfEmpty(this.locationInputLocator, locationValue);
        }
    }

    async constructionStartDate(constructionStartDateValue) {
        await this.fillIfEmpty(this.constructionStartDateInputLocator, constructionStartDateValue);
    }

    async endDate(dateThisPlanNeedsToBeCompletedValue) {
        await this.fillIfEmpty(this.dateThisPlanNeedsToBeCompletedInputLocator, dateThisPlanNeedsToBeCompletedValue);
    }

    async projectOwningOrganization(projectOwingOrganizationValue) {
        await this.fillIfEmpty(this.projectOwningOrganizationInputLocator, projectOwingOrganizationValue);
    }

    async projectScopeOfWork(projectScopeOfWorkValue) {
        await this.fillIfEmpty(this.projectScopeOfWorkInputLocator, projectScopeOfWorkValue);
    }
}

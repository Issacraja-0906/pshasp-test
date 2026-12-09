import fs from 'fs';
import { expect } from '@playwright/test';
import testdata from '../config/testdata.json';
import {
    NEW_CHECKLIST_BUTTON,
    PROJECT_NUMBER,
    PROJECT_NUMBER_DROPDOWN,
    SAVED_STATUS,
    ENVIRONMENTAL_REVIEW_HEADING_ROLE,
    ENVIRONMENTAL_REVIEW_HEADING_NAME,
    PROJECT_NAME,
    PROJECT_ADDRESS,
    GLOBAL_PRACTICE_DROPDOWN,
    STATE,
    CLIENT,
    PROJECT_MANAGER,
    PROJECT_MANAGER_DROPDOWN_OPTION,
    SELECTED_PROJECT_MANAGER,
    SAFETY_PROFESSIONAL,
    SAFETY_PROFESSIONAL_DROPDOWN_OPTION,
    SELECTED_SAFETY_PROFESSIONAL,
    REGION,
    LOCATION,
    CONSTRUCTION_START_DATE,
    DATE_THIS_PLAN_NEEDS_TO_BE_COMPLETED,
    PROJECT_OWING_ORGANIZATION,
    PROJECT_SCOPE_OF_WORK,
    NUMBER_OF_QUESTIONS,
    CONTINUE_TO_ENVIRONMENTAL_REVIEW,
    CLIENT_DOCUMENTS,
    ADDITIONAL_DOCUMENTS,
    getDropDownOptionLocator,
    getGlobalPracticeOptionLocator,
    getAnswerLocator,
} from '../locators/Part_A_Project_Information_Locators';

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
    questions;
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
        this.questions = this.page.locator(NUMBER_OF_QUESTIONS);
        this.continueToEnvironmentalReviewButtonLocator = this.page.locator(CONTINUE_TO_ENVIRONMENTAL_REVIEW);
        this.clientDocumentsButtonLocator = this.page.locator(CLIENT_DOCUMENTS);
        this.additionalDocumentsButtonLocator = this.page.locator(ADDITIONAL_DOCUMENTS);
    }

    async partAProjectInformationFunction() {
        const projectData = testdata.partAProjectInformation;

        await this.newChecklistButtonLocator.click();
        await this.page
            .locator(getDropDownOptionLocator(projectData.newCheckListDropDownOption))
            .click();

        await this.fillProjectDetails(projectData);

        // Completing the required fields creates the checklist and removes the manual Save button.
        await expect(this.page.locator(SAVED_STATUS)).toBeVisible();

        await this.answerAllQuestions(projectData.answer);
        await this.clientDocumentsButtonLocator.setInputFiles(projectData.clientDocumentImportFilePath);
        await this.additionalDocumentsButtonLocator.setInputFiles(projectData.additionalDocumentImportFilePath);

        await this.continueToEnvironmentalReviewButtonLocator.click();
        await expect(
            this.page.getByRole(ENVIRONMENTAL_REVIEW_HEADING_ROLE, {
                name: ENVIRONMENTAL_REVIEW_HEADING_NAME,
            })
        ).toBeVisible();
    }

    async fillProjectDetails(projectData) {
        await this.projectNumber(projectData.projectNumber);
        await this.projectName(projectData.projectName);
        await this.projectAddress(projectData.projectAddress);
        await this.globalPractice(projectData.globalPracticeOption);
        await this.state(projectData.state);
        await this.client(projectData.client);
        await this.projectManager(projectData.projectManager);
        await this.safetyProfessional(projectData.safetyProfessional);
        await this.region(projectData.region);
        await this.location(projectData.location);
        await this.constructionStartDate(projectData.constructionStartDate);
        await this.endDate(projectData.dateThisPlanNeedsToBeCompleted);
        await this.projectOwningOrganization(projectData.projectOwingOrganization);
        await this.projectScopeOfWork(projectData.projectScopeOfWork);
    }

    async answerAllQuestions(answer) {
        await this.questions.first().waitFor();
        const questionCount = await this.questions.count();

        for (let questionNumber = 1; questionNumber <= questionCount; questionNumber++) {
            await this.page.locator(getAnswerLocator(questionNumber, answer)).click();
        }
    }

    async projectNumber(projectNumberValue) {
        await this.projectNumberLocator.fill(projectNumberValue);
        await this.projectNumberDropdownLocator
            .first()
            .waitFor({ state: 'visible', timeout: 2000 })
            .catch(() => {});

        let selectedProjectNumber = projectNumberValue;
        const dropdownOptionCount = await this.projectNumberDropdownLocator.count();

        if (dropdownOptionCount > 1) {
            const firstOptionText = await this.projectNumberDropdownLocator.first().innerText();
            selectedProjectNumber = this.extractProjectNumber(firstOptionText);
            await this.projectNumberDropdownLocator.first().click();
        } else if (dropdownOptionCount === 1) {
            const optionText = await this.projectNumberDropdownLocator.first().innerText();
            const dropdownValue = this.extractProjectNumber(optionText);

            if (dropdownValue === projectNumberValue.trim()) {
                selectedProjectNumber = dropdownValue;
                await this.projectNumberDropdownLocator.first().click();
            }
        }

        testdata.partAProjectInformation.projectNumber = selectedProjectNumber;
        fs.writeFileSync(
            process.env.TEST_DATA_JSON_FILE_PATH,
            JSON.stringify(testdata, null, 2)
        );
    }

    extractProjectNumber(optionText) {
        const numberAtStart = optionText.match(/^\s*(\d+)/);
        return numberAtStart ? numberAtStart[1] : optionText.split(/\r?\n/)[0].trim();
    }

    async fillIfEmpty(locator, value) {
        try {
            const currentValue = await locator.inputValue().catch(() => '');
            if (!currentValue.trim() && typeof value === 'string' && value.trim()) {
                await locator.fill(value);
            }
        } catch {
            // Some optional fields do not exist for every project type.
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
        const classNames = (await this.globalPracticeDropdownLocator.getAttribute('class')) || '';
        const alreadySelected = !classNames.split(/\s+/).includes('placeholder');

        if (alreadySelected) {
            return;
        }

        if (typeof globalPracticeOptionValue !== 'string' || !globalPracticeOptionValue.trim()) {
            throw new Error('Missing test JSON fallback for globalPracticeOption');
        }

        await this.globalPracticeDropdownLocator.click();
        await this.page.locator(getGlobalPracticeOptionLocator(globalPracticeOptionValue)).click();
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

import { GET_CATEGORIES_COUNT_LOCATOR, GET_CATEGORY, GET_CATEGORY_QUESTIONS_COUNT, CONTINUE_TO_HASP_BUTTON, CATEGORY_NAME, CATEGORY_PANE_HEADING, QUESTION_CHOICE, ANSWER_BUTTON_ROLE, FORM_RADIO_ROLE, HASP_HEADING_ROLE, HASP_HEADING_NAME, getChoiceButtonLocator, getFormRadioButtonLocator, getAnswerLocator, SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON } from '../locators/Part_C_Applicable_Documents_Locators';
import testdata from '../config/testdata.json';
import { expect } from '@playwright/test';

export class Part_C_Applicable_Documents {

    page;
    submitToSafetyProfessionalButton;
    numberOfCategories;
    getCategory;
    getCategoryQuestionsCount;
    continueToHaspButton;

    constructor(page) {
        this.page = page;
        this.submitToSafetyProfessionalButton = this.page.locator(SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON);
        this.numberOfCategories = this.page.locator(GET_CATEGORIES_COUNT_LOCATOR);
        this.getCategory = this.page.locator(GET_CATEGORY);
        this.getCategoryQuestionsCount = this.page.locator(GET_CATEGORY_QUESTIONS_COUNT);
        this.getAnswerLocator = this.page.locator(getAnswerLocator);
        this.continueToHaspButton = this.page.locator(CONTINUE_TO_HASP_BUTTON);
    }

    async partCApplicableDocumentsFunction() {
        try {

            // Submit to Safety Professional
            await this.submitToSafetyProfessionalButton.click();

            //Documents Questions and Answers
            //Wait for the category rail to render, count() does not auto-wait
            await this.numberOfCategories.first().waitFor({ state: 'visible' });
            const getNumberOfCategoriesCount = await this.numberOfCategories.count();
            for (let i = 0; i < getNumberOfCategoriesCount; i++) {
                //Category Click to Expand (same locator used for count and click)
                await this.numberOfCategories.nth(i).click();

                //Wait until the pane shows the clicked category, otherwise the previous category's articles are still in the DOM
                const categoryName = (await this.numberOfCategories.nth(i).locator(CATEGORY_NAME).first().innerText()).trim();
                await this.page.locator(CATEGORY_PANE_HEADING, { hasText: categoryName }).waitFor();
                await this.getCategoryQuestionsCount.first().waitFor({ state: 'visible' });
                const getCategoryQuestionsAndAnswersCount = await this.getCategoryQuestionsCount.count();

                for (let j = 0; j < getCategoryQuestionsAndAnswersCount; j++) {
                    // Scope everything to this article; mandatory documents have a .sel-choice label but no Yes/No buttons
                    const question = this.getCategoryQuestionsCount.nth(j);
                    const answerButton = question.locator(QUESTION_CHOICE).getByRole(ANSWER_BUTTON_ROLE, { name: testdata.partCApplicableDocuments.answer, exact: true });
                    const formRadioButton = question.getByRole(FORM_RADIO_ROLE).first();

                    const hasAnswerButton = await answerButton.count() > 0;
                    if (hasAnswerButton) {
                        // Skip if already selected, in case the control toggles
                        if ((await answerButton.getAttribute('aria-pressed')) !== 'true') {
                            await answerButton.click();
                        }
                        await expect(answerButton).toHaveAttribute('aria-pressed', 'true');
                    }
                    // Some documents also require picking one form (mandatory ones included); the radios stay disabled
                    // until the page is editable and, for optional documents, until the document is answered
                    if (await formRadioButton.count() > 0) {
                        await expect(formRadioButton).toBeEnabled();
                        await formRadioButton.check();
                        await expect(formRadioButton).toBeChecked();
                    }
                }
            }

            // Continue to HASP
            await this.continueToHaspButton.click();

            // Wait for the HASP step to open so the progress is saved before the caller signs out
            await expect(this.page.getByRole(HASP_HEADING_ROLE, { name: HASP_HEADING_NAME })).toBeVisible();
        } catch (error) {
            console.error('Error during Part C Applicable Documents submission:', error);
            throw error;
        }
    }
}
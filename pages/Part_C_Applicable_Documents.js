import { expect } from '@playwright/test';
import testdata from '../config/testdata.json';
import {
    GET_CATEGORIES_COUNT_LOCATOR,
    GET_CATEGORY_QUESTIONS_COUNT,
    CONTINUE_TO_HASP_BUTTON,
    CATEGORY_NAME,
    CATEGORY_PANE_HEADING,
    QUESTION_CHOICE,
    ANSWER_BUTTON_ROLE,
    FORM_RADIO_ROLE,
    HASP_HEADING_ROLE,
    HASP_HEADING_NAME,
    SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON,
} from '../locators/Part_C_Applicable_Documents_Locators';

export class Part_C_Applicable_Documents {
    page;
    submitToSafetyProfessionalButton;
    categories;
    categoryQuestions;
    continueToHaspButton;

    constructor(page) {
        this.page = page;
        this.submitToSafetyProfessionalButton = this.page.locator(SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON);
        this.categories = this.page.locator(GET_CATEGORIES_COUNT_LOCATOR);
        this.categoryQuestions = this.page.locator(GET_CATEGORY_QUESTIONS_COUNT);
        this.continueToHaspButton = this.page.locator(CONTINUE_TO_HASP_BUTTON);
    }

    async partCApplicableDocumentsFunction() {
        await this.submitToSafetyProfessionalButton.click();

        // count() does not auto-wait, so wait for the category rail first.
        await this.categories.first().waitFor({ state: 'visible' });
        const categoryCount = await this.categories.count();

        for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
            await this.completeCategory(categoryIndex);
        }

        await this.continueToHaspButton.click();
        await expect(
            this.page.getByRole(HASP_HEADING_ROLE, { name: HASP_HEADING_NAME })
        ).toBeVisible();
    }

    async completeCategory(categoryIndex) {
        const category = this.categories.nth(categoryIndex);
        await category.click();

        // Wait for the selected category's pane instead of using stale questions.
        const categoryName = (await category.locator(CATEGORY_NAME).first().innerText()).trim();
        await this.page.locator(CATEGORY_PANE_HEADING, { hasText: categoryName }).waitFor();
        await this.categoryQuestions.first().waitFor({ state: 'visible' });

        const questionCount = await this.categoryQuestions.count();
        for (let questionIndex = 0; questionIndex < questionCount; questionIndex++) {
            await this.completeQuestion(this.categoryQuestions.nth(questionIndex));
        }
    }

    async completeQuestion(question) {
        const answer = testdata.partCApplicableDocuments.answer;
        const answerButton = question.locator(QUESTION_CHOICE).getByRole(
            ANSWER_BUTTON_ROLE,
            { name: answer, exact: true }
        );
        const formRadioButton = question.getByRole(FORM_RADIO_ROLE).first();

        // Mandatory documents may have a form choice but no Yes/No answer.
        if (await answerButton.count() > 0) {
            if ((await answerButton.getAttribute('aria-pressed')) !== 'true') {
                await answerButton.click();
            }
            await expect(answerButton).toHaveAttribute('aria-pressed', 'true');
        }

        if (await formRadioButton.count() > 0) {
            await expect(formRadioButton).toBeEnabled();
            await formRadioButton.check();
            await expect(formRadioButton).toBeChecked();
        }
    }
}
import { NUMBER_OF_QUESTIONS, SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON, SUBMITTED_STATUS, ACKNOWLEDGE_POPUP, ACKNOWLEDGE_BUTTON, ENVIRONMENTAL_REVIEW_HEADING_ROLE, ENVIRONMENTAL_REVIEW_HEADING_NAME, ANSWER_BUTTON_ROLE } from '../locators/Part_B_Environmental_Review_Locators';
import { expect } from '@playwright/test';
import testdata from '../config/testdata.json';

export class Part_B_Environmental_Checklist {

    page;
    numberOfQuestions;
    acknowledgePopup; 
    acknowledgeButton;
    submitToSafetyProfessionalButton;

    constructor(page) {
        this.page = page;
        this.numberOfQuestions = this.page.locator(NUMBER_OF_QUESTIONS);
        this.acknowledgePopup = this.page.locator(ACKNOWLEDGE_POPUP);
        this.acknowledgeButton = this.page.locator(ACKNOWLEDGE_BUTTON);
        this.submitToSafetyProfessionalButton = this.page.locator(SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON);
    }

    async partBEnvironmentalReviewFunction() {
        try {
            const answer = testdata.partBEnvironmentalReview.answer;

            // The environmental notice opens asynchronously after the first qualifying answer and covers the page,
            // so dismiss it whenever it appears instead of polling for it after each click.
            await this.page.addLocatorHandler(this.acknowledgePopup, async () => {
                await this.acknowledgeButton.click();
            });

            //Questions and Answers
            // Part A also uses the same question markup, so make sure Part B itself is open before counting questions
            await expect(this.page.getByRole(ENVIRONMENTAL_REVIEW_HEADING_ROLE, { name: ENVIRONMENTAL_REVIEW_HEADING_NAME })).toBeVisible();
            await this.numberOfQuestions.first().waitFor();
            const numberOfQuestions = await this.getStableQuestionCount();

            for (let i = 0; i < numberOfQuestions; i++) {
                const answerButton = this.numberOfQuestions.nth(i).getByRole(ANSWER_BUTTON_ROLE, { name: answer, exact: true });

                // A click can be lost if the notice opens at that moment, so retry until the answer is actually selected
                await expect(async () => {
                    if ((await answerButton.getAttribute('aria-pressed', { timeout: 2000 })) !== 'true') {
                        await answerButton.click({ timeout: 5000 });
                    }
                    await expect(answerButton).toHaveAttribute('aria-pressed', 'true', { timeout: 2000 });
                }).toPass({ timeout: 30000 });
            }

            // Never submit before every question is answered and the notice is gone
            for (let i = 0; i < numberOfQuestions; i++) {
                await expect(this.numberOfQuestions.nth(i).getByRole(ANSWER_BUTTON_ROLE, { name: answer, exact: true })).toHaveAttribute('aria-pressed', 'true');
            }
            await expect(this.acknowledgePopup).toBeHidden();

            // Submit to Safety Professional
            await this.submitToSafetyProfessionalButton.click();
        } catch (error) {
            console.error('Error during Part B Environmental Review:', error);
            throw error;
        }
    }

    // Questions render progressively, so count() right after the first one appears can be too low
    async getStableQuestionCount() {
        let previous = -1;
        let current = await this.numberOfQuestions.count();
        while (current !== previous) {
            previous = current;
            await this.page.waitForTimeout(500);
            current = await this.numberOfQuestions.count();
        }
        return current;
    }
}
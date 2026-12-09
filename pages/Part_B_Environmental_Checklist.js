import { expect } from '@playwright/test';
import testdata from '../config/testdata.json';
import {
    NUMBER_OF_QUESTIONS,
    SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON,
    ACKNOWLEDGE_POPUP,
    ACKNOWLEDGE_BUTTON,
    ENVIRONMENTAL_REVIEW_HEADING_ROLE,
    ENVIRONMENTAL_REVIEW_HEADING_NAME,
    ANSWER_BUTTON_ROLE,
} from '../locators/Part_B_Environmental_Review_Locators';

export class Part_B_Environmental_Checklist {
    page;
    questions;
    acknowledgePopup;
    acknowledgeButton;
    submitToSafetyProfessionalButton;

    constructor(page) {
        this.page = page;
        this.questions = this.page.locator(NUMBER_OF_QUESTIONS);
        this.acknowledgePopup = this.page.locator(ACKNOWLEDGE_POPUP);
        this.acknowledgeButton = this.page.locator(ACKNOWLEDGE_BUTTON);
        this.submitToSafetyProfessionalButton = this.page.locator(SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON);
    }

    async partBEnvironmentalReviewFunction() {
        const answer = testdata.partBEnvironmentalReview.answer;

        // The notice can appear while an answer is being selected and block the page.
        await this.page.addLocatorHandler(this.acknowledgePopup, async () => {
            await this.acknowledgeButton.click();
        });

        await expect(
            this.page.getByRole(ENVIRONMENTAL_REVIEW_HEADING_ROLE, {
                name: ENVIRONMENTAL_REVIEW_HEADING_NAME,
            })
        ).toBeVisible();

        await this.questions.first().waitFor();
        const questionCount = await this.getStableQuestionCount();

        await this.answerAllQuestions(questionCount, answer);
        await this.verifyAllQuestionsAnswered(questionCount, answer);
        await expect(this.acknowledgePopup).toBeHidden();
        await this.submitToSafetyProfessionalButton.click();
    }

    async answerAllQuestions(questionCount, answer) {
        for (let index = 0; index < questionCount; index++) {
            const answerButton = this.getAnswerButton(index, answer);

            // Retry because a click can be interrupted when the notice opens.
            await expect(async () => {
                if ((await answerButton.getAttribute('aria-pressed', { timeout: 2000 })) !== 'true') {
                    await answerButton.click({ timeout: 5000 });
                }
                await expect(answerButton).toHaveAttribute('aria-pressed', 'true', {
                    timeout: 2000,
                });
            }).toPass({ timeout: 30000 });
        }
    }

    async verifyAllQuestionsAnswered(questionCount, answer) {
        for (let index = 0; index < questionCount; index++) {
            await expect(this.getAnswerButton(index, answer)).toHaveAttribute(
                'aria-pressed',
                'true'
            );
        }
    }

    getAnswerButton(questionIndex, answer) {
        return this.questions.nth(questionIndex).getByRole(ANSWER_BUTTON_ROLE, {
            name: answer,
            exact: true,
        });
    }

    // Questions render progressively, so wait until the count stops changing.
    async getStableQuestionCount() {
        let previousCount = -1;
        let currentCount = await this.questions.count();

        while (currentCount !== previousCount) {
            previousCount = currentCount;
            await this.page.waitForTimeout(500);
            currentCount = await this.questions.count();
        }

        return currentCount;
    }
}
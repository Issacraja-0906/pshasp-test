import {
    SITE_HISTORY,
    PROJECT_ACTIVITIES_OPTION,
    SITE_MONITORING_EQUIPMENT_OPTION,
    CONTINUE_TO_COLLECT_FILES_BUTTON,
    getAnswerLocator,
} from '../locators/Part_D_HASP_Information_Locators';
import testdata from '../config/testdata.json';

export class Part_D_HASP_Information {
    page;
    siteHistoryInput;
    projectActivitiesOption;
    siteMonitoringEquipmentOption;
    continueToCollectFilesButton;

    constructor(page) {
        this.page = page;
        this.siteHistoryInput = this.page.locator(SITE_HISTORY);
        this.projectActivitiesOption = this.page.locator(PROJECT_ACTIVITIES_OPTION);
        this.siteMonitoringEquipmentOption = this.page.locator(SITE_MONITORING_EQUIPMENT_OPTION);
        this.continueToCollectFilesButton = this.page.locator(CONTINUE_TO_COLLECT_FILES_BUTTON);
    }

    async partDHaspInformationFunction() {
        const haspData = testdata.partDHASPInformation;
        const answer = testdata.partAProjectInformation.answer;

        if (answer === 'Yes') {
            await this.answerHaspQuestions(answer);
            await this.siteHistoryInput.fill(haspData.siteHistory);
            await this.projectActivitiesOption.click();
            await this.siteMonitoringEquipmentOption.click();
        }

        await this.continueToCollectFilesButton.click();
    }

    async answerHaspQuestions(answer) {
        const questionNumbers = [1, 4];

        for (const questionNumber of questionNumbers) {
            await this.page.locator(getAnswerLocator(questionNumber, answer)).click();
        }
    }
}
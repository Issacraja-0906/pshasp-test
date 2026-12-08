import { SITE_HISTORY, PROJECT_ACTIVITIES_OPTION, SITE_MONITORING_EQUIPMENT_OPTION, CONTINUE_TO_COLLECT_FILES_BUTTON, getAnswerLocator } from '../locators/Part_D_HASP_Information_Locators';
import testdata from '../config/testdata.json';

export class Part_D_HASP_Information {

    page;
    siteHistory;
    projectActivitiesOption;
    siteMonitoringEquipmentOption;
    continueToCollectFilesButton;

    constructor(page) {
        this.page = page;
        this.siteHistory = this.page.locator(SITE_HISTORY);
        this.projectActivitiesOption = this.page.locator(PROJECT_ACTIVITIES_OPTION);
        this.siteMonitoringEquipmentOption = this.page.locator(SITE_MONITORING_EQUIPMENT_OPTION);
        this.continueToCollectFilesButton = this.page.locator(CONTINUE_TO_COLLECT_FILES_BUTTON);
    }

    async partDHaspInformationFunction() {
        try {

            const answer = testdata.partAProjectInformation.answer;
            if (answer == "Yes") {
                //Questions and Answers
                for (let i = 1; i <= 4; i+=3) {
                    const answerLocator = getAnswerLocator(i, testdata.partAProjectInformation.answer);
                    await this.page.locator(answerLocator).click();
                }

                //Site History
                await this.siteHistory.fill(testdata.partDHASPInformation.siteHistory);

                //Project Activities
                await this.projectActivitiesOption.click();

                //Site Monitoring Equipment
                await this.siteMonitoringEquipmentOption.click();

                //Continue to Collect Files
                await this.continueToCollectFilesButton.click();
            } else {
                //Continue to Collect Files
                await this.continueToCollectFilesButton.click();
            }
        } catch (error) {
            console.error('Error during Part D HASP Information submission:', error);
            throw error;
        }
    }
}
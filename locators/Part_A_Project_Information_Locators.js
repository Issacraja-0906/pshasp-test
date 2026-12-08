export const NEW_CHECKLIST_BUTTON = "//button[@class='btn primary split-btn']";
export const PROJECT_NUMBER = "#project_number";
export const PROJECT_NUMBER_DROPDOWN = "#project-suggestions [role='option']";
export const UNSAVED_CHANGES_STATUS = "//*[@role='status'][contains(text(), 'Unsaved changes')]";
export const SAVED_STATUS = "//*[@role='status'][contains(text(), 'Saved')]";
export const ENVIRONMENTAL_REVIEW_HEADING_ROLE = "heading";
export const ENVIRONMENTAL_REVIEW_HEADING_NAME = /Part B/;
export const PROJECT_NAME = "//label[span[normalize-space()='Project name']]//input";
export const PROJECT_ADDRESS = "//label[span[normalize-space()='Project address']]//input";
export const GLOBAL_PRACTICE_DROPDOWN = "//label[span[normalize-space()='Global practice']]//button[@aria-haspopup='listbox']";
export const STATE = "//label[span[normalize-space()='State']]//input";
export const CLIENT = "//label[span[normalize-space()='Client']]//input";
export const PROJECT_MANAGER = "#pm-name";
export const PROJECT_MANAGER_DROPDOWN_OPTION = "#pm-name-matches [role='option']";
export const SELECTED_PROJECT_MANAGER = "label[for='pm-name'] .person-chips li";
export const SAFETY_PROFESSIONAL = "//input[@aria-label='Safety professional name or email']";
export const SAFETY_PROFESSIONAL_DROPDOWN_OPTION = "#safety-professionals-matches [role='option']";
export const SELECTED_SAFETY_PROFESSIONAL = "label[for='safety-professionals'] .person-chips li";
export const REGION = "//label[span[normalize-space()='Region']]//input";
export const LOCATION = "//label[span[normalize-space()='Location']]//input";
export const CONSTRUCTION_START_DATE = "//label[span[normalize-space()='Construction start']]//input";
export const DATE_THIS_PLAN_NEEDS_TO_BE_COMPLETED = "//label[span[normalize-space()='Date this plan needs to be completed']]//input";
export const PROJECT_OWING_ORGANIZATION = "//label[span[normalize-space()='Project owning organization']]//input";
export const PROJECT_SCOPE_OF_WORK = "//label[span[normalize-space()='Project scope of work']]//textarea";
export const SAVE_PROJECT_DETAILS = "//button[contains(text(),'Save project details')]";
export const NUMBER_OF_QUESTIONS = "//div[@class='q']";
export const CONTINUE_TO_ENVIRONMENTAL_REVIEW = "//button[contains(text(), 'Continue to environmental review')]";
export const CLIENT_DOCUMENTS = "//div[@aria-label='Add client documents: drop files here or press Enter to choose']//input[@type='file']";
export const ADDITIONAL_DOCUMENTS = "//div[@aria-label='Add additional documents: drop files here or press Enter to choose']//input[@type='file']";

export const getDropDownOptionLocator = (inputString) => {
    return "//div[@role='menu']//button[contains(text(), '"+inputString+"')]";
}

export const getGlobalPracticeOptionLocator = (inputString) => {
    return "//label[span[normalize-space()='Global practice']]//button[contains(., '"+inputString+"')]";
}

export const getAnswerLocator = (index, inputString) => {
    return "//div[@class='q']["+index+"]//div[@class='seg']//button[contains(text(), '"+inputString+"')]";
}
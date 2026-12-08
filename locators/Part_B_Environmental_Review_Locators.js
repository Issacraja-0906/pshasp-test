export const NUMBER_OF_QUESTIONS = "//div[@class='q']";
export const SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON = "//button[contains(text(), 'Submit to Safety professional')]";
export const ACKNOWLEDGE_POPUP = "#env-notice-title";
export const ACKNOWLEDGE_BUTTON = "//button[contains(text(), 'Acknowledged')]";
export const SUBMITTED_STATUS = "//*[@role='status'][contains(., 'In progress with the safety professional')]";
export const ENVIRONMENTAL_REVIEW_HEADING_ROLE = "heading";
export const ENVIRONMENTAL_REVIEW_HEADING_NAME = /Part B/;
export const ANSWER_BUTTON_ROLE = "button";


export const getAnswerLocator = (index, inputString) => {
    return "//div[@class='q']["+index+"]//div[@class='seg']//button[contains(text(), '"+inputString+"')]";
}
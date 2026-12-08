export const SUBMIT_TO_SAFETY_PROFESSIONAL_BUTTON = "//button[contains(text(), 'Submit to Safety professional')]";
export const GET_CATEGORIES_COUNT_LOCATOR = "//nav[@aria-label='Document categories']//button";
export const GET_CATEGORY = ".rail-item";
export const GET_CATEGORY_QUESTIONS_COUNT = "//article[@class='sel']";
export const CHOICE_BUTTON = "//article[@class='sel']//div[@class='sel-choice']";
export const FORM_RADIO_BUTTON = "//article[@class='sel']//input[@type='radio']";
export const CONTINUE_TO_HASP_BUTTON = "//button[contains(text(),'Continue to HASP')]";
export const CATEGORY_NAME = "span";
export const CATEGORY_PANE_HEADING = ".sel-pane-head h3";
export const QUESTION_CHOICE = ".sel-choice";
export const ANSWER_BUTTON_ROLE = "button";
export const FORM_RADIO_ROLE = "radio";
export const HASP_HEADING_ROLE = "heading";
export const HASP_HEADING_NAME = /Part D/;

export const getAnswerLocator = (index, inputString) => {
    return "//html/body/div/main/div[3]/section/article["+index+"]/div[2]/div/button[contains(text(), '"+inputString+"')]";
}

export const getChoiceButtonLocator = (index) => {
    return "//article[@class='sel']["+index+"]//div[@class='sel-choice']";
}

export const getFormRadioButtonLocator = (index) => {
    return "//article[@class='sel']["+index+"]//input[@type='radio']";
}
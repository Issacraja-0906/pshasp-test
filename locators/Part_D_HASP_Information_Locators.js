export const SITE_HISTORY = "//label[@class='field']";
export const PROJECT_ACTIVITIES_OPTION = "//label[contains(text(),'Air knifing / hydro-excavation')]";
export const SITE_MONITORING_EQUIPMENT_OPTION = "//label[contains(text(),'PID with 10.6 eV lamp')]";
export const CONTINUE_TO_COLLECT_FILES_BUTTON = " //button[contains(text(),'Continue to collect files')]";

export const getAnswerLocator = (index, inputString) => {
    return "//div[@class='q'][" + index + "]//button[contains(text(), '" + inputString + "')]";
}
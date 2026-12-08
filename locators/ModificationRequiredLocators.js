export const ROW = "tr";
export const MODIFICATION_REQUEST_TITLE = "//td[contains(., 'Electrical Safety Personal Protective Equipment')]";
export const SAVE_MODIFICATION_REQUEST = "//button[contains(., 'Save modification request')]";
export const SEND_TO_PROJECT_MANAGER_FOR_APPROVAL = "//button[contains(., 'Send to Project Manager for approval')]";

export const getRadioButtonLocator = () => {
    return "td:nth-child(4) label.switch span.track";
};

export const getCommentLocator = () => {
    return "td:nth-child(5) input.comment";
};

export const getDocumentTypeNameLocator = (documentType) => {
    return `td:nth-child(6) label:has-text('${documentType}') input[type='radio']`;
};

export const getAttachFileLocator = () => {
    return "td:nth-child(6) input[type='file']";
};
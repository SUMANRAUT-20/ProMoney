// Paste the Google Form link here. While it still contains PASTE_, all survey UI stays hidden.
export const SURVEY_URL = "https://forms.gle/b2PEHbRdCCUiPUZx5";

export const surveyEnabled = !SURVEY_URL.includes('PASTE_');

// shortcut: one flag per browser, key it by user id if people share a browser profile.
const DONE_KEY = 'promoney_survey_done';
const SHOW_AFTER_SECONDS = 90;

export function markSurveyDone() {
  try {
    localStorage.setItem(DONE_KEY, '1');
  } catch {
    // Storage may be unavailable; the banner still closes.
  }
}

/** Adds one visible second to this session; returns whether the banner is due. */
export function countSurveySecond(userId) {
  const key = 'promoney_survey_seconds_' + userId;
  try {
    if (localStorage.getItem(DONE_KEY)) return false;
    const seconds = Number(sessionStorage.getItem(key)) + 1;
    sessionStorage.setItem(key, String(seconds));
    return seconds >= SHOW_AFTER_SECONDS;
  } catch {
    return false; // Without storage we could not keep "only once".
  }
}

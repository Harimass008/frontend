const KEY = "lemora:journey-gender";
export const normalizeGender = (value) => ({ male: "Male", female: "Female", other: "Other" })[String(value ?? "").toLowerCase()] ?? "";
export function readJourneyGender() {
  try { return normalizeGender(sessionStorage.getItem(KEY)); } catch { return ""; }
}
export function saveJourneyGender(value) {
  try { sessionStorage.setItem(KEY, normalizeGender(value)); } catch { /* storage can be unavailable */ }
}
export function clearJourneyGender() {
  try { sessionStorage.removeItem(KEY); } catch { /* storage can be unavailable */ }
}
export const FEMALE_SPECIFIC_CONDITIONS = ["Menopause-Related Issues", "Irregular Menstruation", "Polycystic Ovary Syndrome (PCOS)"];
export const conditionsForGender = (options, gender) =>
  gender === "Male" ? options.filter(option => !FEMALE_SPECIFIC_CONDITIONS.includes(option)) : options;

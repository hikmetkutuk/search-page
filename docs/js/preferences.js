export const THEMES = ["light", "dark"];
export const MOTION_ON = "on";
export const MOTION_OFF = "off";
export const MOTIONS = [MOTION_ON, MOTION_OFF];
export const LANGUAGES = ["tr", "en"];
const FOREIGN_LANGUAGE = "en";

/** The saved value if it is still a valid option, otherwise the fallback. */
export function pickOption(saved, options, fallback) {
  return options.includes(saved) ? saved : fallback;
}

/** The first of the browser's languages that the page has, English when it has none of them. */
export function browserLanguage(tags) {
  const languages = tags.map((tag) => tag.toLowerCase().split("-")[0]);
  return languages.find((language) => LANGUAGES.includes(language)) ?? FOREIGN_LANGUAGE;
}

export function nextOption(current, options) {
  return options[(options.indexOf(current) + 1) % options.length];
}

export function load(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    // The browser may block storage; the page then uses its defaults.
    return null;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The choice still applies until the page is closed.
  }
}

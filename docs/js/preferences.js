export const THEMES = ["light", "dark"];
export const LANGUAGES = ["tr", "en"];

/** The saved value if it is still a valid option, otherwise the fallback. */
export function pickOption(saved, options, fallback) {
  return options.includes(saved) ? saved : fallback;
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

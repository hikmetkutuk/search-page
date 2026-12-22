import { parseBindings, TEXTS } from "./i18n.js";
import { browserLanguage, LANGUAGES, load, nextOption, pickOption, save, THEMES } from "./preferences.js";

// Other pages on the same github.io address share this storage.
const THEME_KEY = "search-page:theme";
const LANGUAGE_KEY = "search-page:language";

const root = document.documentElement;
const systemDark = globalThis.matchMedia("(prefers-color-scheme: dark)");

function applyTheme() {
  const systemTheme = systemDark.matches ? "dark" : "light";
  root.dataset.theme = pickOption(load(THEME_KEY), THEMES, systemTheme);
}

function applyLanguage(language) {
  root.lang = language;
  for (const element of document.querySelectorAll("[data-i18n]")) {
    for (const { target, key } of parseBindings(element.dataset.i18n)) {
      const text = TEXTS[language][key];
      if (target === "text") {
        element.textContent = text;
      } else {
        element.setAttribute(target, text);
      }
    }
  }
}

export function setUpTopbar() {
  applyTheme();
  applyLanguage(pickOption(load(LANGUAGE_KEY), LANGUAGES, browserLanguage(navigator.languages)));
  systemDark.addEventListener("change", applyTheme);

  document.querySelector("#theme").addEventListener("click", () => {
    const theme = nextOption(root.dataset.theme, THEMES);
    root.dataset.theme = theme;
    save(THEME_KEY, theme);
  });

  document.querySelector("#language").addEventListener("click", () => {
    const language = nextOption(root.lang, LANGUAGES);
    applyLanguage(language);
    save(LANGUAGE_KEY, language);
  });
}

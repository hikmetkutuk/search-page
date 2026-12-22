import { parseBindings, TEXTS } from "./i18n.js";
import {
  browserLanguage,
  LANGUAGES,
  load,
  MOTION_OFF,
  MOTION_ON,
  MOTIONS,
  nextOption,
  pickOption,
  save,
  THEMES,
} from "./preferences.js";

// Other pages on the same github.io address share this storage.
const THEME_KEY = "search-page:theme";
const MOTION_KEY = "search-page:motion";
const LANGUAGE_KEY = "search-page:language";
const CLICK = "click";

const root = document.documentElement;
const systemDark = globalThis.matchMedia("(prefers-color-scheme: dark)");
const systemReducedMotion = globalThis.matchMedia("(prefers-reduced-motion: reduce)");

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

/** `onMotion` receives "on" or "off" at the start and after every change. */
export function setUpTopbar(onMotion) {
  function applyMotion(motion) {
    root.dataset.motion = motion;
    onMotion(motion);
  }

  function applyPreferredMotion() {
    const systemMotion = systemReducedMotion.matches ? MOTION_OFF : MOTION_ON;
    applyMotion(pickOption(load(MOTION_KEY), MOTIONS, systemMotion));
  }

  applyTheme();
  applyLanguage(pickOption(load(LANGUAGE_KEY), LANGUAGES, browserLanguage(navigator.languages)));
  applyPreferredMotion();
  systemDark.addEventListener("change", applyTheme);
  systemReducedMotion.addEventListener("change", applyPreferredMotion);

  document.querySelector("#theme").addEventListener(CLICK, () => {
    const theme = nextOption(root.dataset.theme, THEMES);
    root.dataset.theme = theme;
    save(THEME_KEY, theme);
  });

  document.querySelector("#motion").addEventListener(CLICK, () => {
    const motion = nextOption(root.dataset.motion, MOTIONS);
    applyMotion(motion);
    save(MOTION_KEY, motion);
  });

  document.querySelector("#language").addEventListener(CLICK, () => {
    const language = nextOption(root.lang, LANGUAGES);
    applyLanguage(language);
    save(LANGUAGE_KEY, language);
  });
}

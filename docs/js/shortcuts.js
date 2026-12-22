const DESCRIBED_BY = "aria-describedby";
const LANGUAGE_SLOT = "{language}";

const SITES = {
  gh: { home: "https://github.com/", search: "https://github.com/search", parameter: "q" },
  yt: { home: "https://www.youtube.com/", search: "https://www.youtube.com/results", parameter: "search_query" },
  w: {
    home: `https://${LANGUAGE_SLOT}.wikipedia.org/`,
    search: `https://${LANGUAGE_SLOT}.wikipedia.org/w/index.php`,
    parameter: "search",
  },
  m: { home: "https://www.google.com/maps", search: "https://www.google.com/maps/search/?api=1", parameter: "query" },
};

export const SHORTCUTS = Object.keys(SITES);

/** Splits "!gh chameleon" into its shortcut and query; undefined when the text has no known shortcut. */
export function parseShortcut(text) {
  const [first, ...words] = text.trim().split(/\s+/);
  const name = first.slice(1).toLowerCase();
  if (!first.startsWith("!") || !SHORTCUTS.includes(name)) {
    return undefined;
  }
  return { name, query: words.join(" ") };
}

/** Address of the search results, or of the site itself when there is nothing to search for. */
export function shortcutAddress({ name, query }, language) {
  const { home, search, parameter } = SITES[name];
  const url = new URL((query ? search : home).replace(LANGUAGE_SLOT, language));
  if (query) {
    url.searchParams.set(parameter, query);
  }
  return url.href;
}

export function setUpShortcuts(searchField, openAddress) {
  const hint = document.querySelector("#shortcuts");

  function updateHint() {
    const active = parseShortcut(searchField.value)?.name;
    hint.hidden = !searchField.value.trimStart().startsWith("!");
    // Screen readers read a description even while its element is hidden.
    if (hint.hidden) {
      searchField.removeAttribute(DESCRIBED_BY);
    } else {
      searchField.setAttribute(DESCRIBED_BY, hint.id);
    }
    for (const item of hint.querySelectorAll("[data-shortcut]")) {
      item.classList.toggle("active", item.dataset.shortcut === active);
    }
  }

  searchField.addEventListener("input", updateHint);
  // The browser may bring back the typed text when the visitor returns to the page.
  globalThis.addEventListener("pageshow", updateHint);

  searchField.form.addEventListener("submit", (event) => {
    const shortcut = parseShortcut(searchField.value);
    if (shortcut) {
      event.preventDefault();
      openAddress(shortcutAddress(shortcut, document.documentElement.lang));
    }
  });
}

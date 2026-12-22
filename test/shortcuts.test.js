import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { parseShortcut, setUpShortcuts, SHORTCUTS, shortcutAddress } from "../docs/js/shortcuts.js";

const DESCRIBED_BY = "aria-describedby";
const HINT_ID = "shortcuts";

describe("parseShortcut", () => {
  it("separates the shortcut from the query", () => {
    assert.deepEqual(parseShortcut("!gh search page"), { name: "gh", query: "search page" });
    assert.deepEqual(parseShortcut("  !YT  kedi "), { name: "yt", query: "kedi" });
    assert.deepEqual(parseShortcut("!w"), { name: "w", query: "" });
  });

  it("leaves everything else to Google", () => {
    for (const text of ["", "   ", "gh kedi", "!", "!unknown kedi", "!ghkedi", "kedi !gh", "!toString x"]) {
      assert.equal(parseShortcut(text), undefined, text);
    }
  });
});

describe("shortcutAddress", () => {
  const address = (name, query, language = "tr") => shortcutAddress({ name, query }, language);

  it("searches the site", () => {
    assert.equal(address("gh", "search page"), "https://github.com/search?q=search+page");
    assert.equal(address("yt", "kedi"), "https://www.youtube.com/results?search_query=kedi");
    assert.equal(address("m", "Kadıköy"), "https://www.google.com/maps/search/?api=1&query=Kad%C4%B1k%C3%B6y");
  });

  it("escapes characters that have a meaning in addresses", () => {
    assert.equal(address("gh", "a&b=c#d"), "https://github.com/search?q=a%26b%3Dc%23d");
  });

  it("uses Wikipedia in the language of the page", () => {
    assert.equal(address("w", "bukalemun"), "https://tr.wikipedia.org/w/index.php?search=bukalemun");
    assert.equal(address("w", "chameleon", "en"), "https://en.wikipedia.org/w/index.php?search=chameleon");
  });

  it("opens the site when there is no query", () => {
    assert.equal(address("gh", ""), "https://github.com/");
    assert.equal(address("w", "", "en"), "https://en.wikipedia.org/");
  });
});

describe("setUpShortcuts", () => {
  let field;
  let hint;
  let items;
  let opened;
  let attributes;
  let page;

  function type(text) {
    field.value = text;
    field.dispatchEvent(new Event("input"));
  }

  function submit() {
    const event = new Event("submit", { cancelable: true });
    field.form.dispatchEvent(event);
    return event;
  }

  const activeItems = () => items.filter((item) => item.active).map((item) => item.dataset.shortcut);

  beforeEach(() => {
    items = SHORTCUTS.map((shortcut) => {
      const item = { dataset: { shortcut }, active: false };
      item.classList = {
        toggle: (_name, active) => {
          item.active = active;
        },
      };
      return item;
    });
    hint = { id: HINT_ID, hidden: true, querySelectorAll: () => items };
    attributes = new Map();
    field = Object.assign(new EventTarget(), {
      value: "",
      form: new EventTarget(),
      setAttribute: (name, value) => attributes.set(name, value),
      removeAttribute: (name) => attributes.delete(name),
    });
    page = new EventTarget();
    opened = [];
    globalThis.document = { documentElement: { lang: "en" }, querySelector: () => hint };
    globalThis.addEventListener = page.addEventListener.bind(page);
    setUpShortcuts(field, (address) => opened.push(address));
  });

  afterEach(() => {
    delete globalThis.document;
    delete globalThis.addEventListener;
  });

  it("opens the site of the shortcut instead of Google", () => {
    type("!w chameleon");
    assert.equal(submit().defaultPrevented, true);
    assert.deepEqual(opened, ["https://en.wikipedia.org/w/index.php?search=chameleon"]);
  });

  it("lets the form search Google without a known shortcut", () => {
    type("!unknown chameleon");
    assert.equal(submit().defaultPrevented, false);
    assert.deepEqual(opened, []);
  });

  it("lists the shortcuts while one is typed and marks the matching one", () => {
    type("!");
    assert.equal(hint.hidden, false);
    assert.deepEqual(activeItems(), []);
    type("!yt cat");
    assert.deepEqual(activeItems(), ["yt"]);
    type("cat");
    assert.equal(hint.hidden, true);
    assert.deepEqual(activeItems(), []);
  });

  it("describes the field with the list only while the list is visible", () => {
    type("cat");
    assert.equal(attributes.has(DESCRIBED_BY), false);
    type("!");
    assert.equal(attributes.get(DESCRIBED_BY), HINT_ID);
    type("");
    assert.equal(attributes.has(DESCRIBED_BY), false);
  });

  it("lists the shortcuts when the browser brings back the typed text", () => {
    field.value = "!gh cat";
    page.dispatchEvent(new Event("pageshow"));
    assert.equal(hint.hidden, false);
    assert.deepEqual(activeItems(), ["gh"]);
  });
});

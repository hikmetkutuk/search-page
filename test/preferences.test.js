import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { browserLanguage, load, nextOption, pickOption, save, THEMES } from "../docs/js/preferences.js";

const LIGHT = "light";
const DARK = "dark";
const STORAGE = "localStorage";

describe("pickOption", () => {
  it("keeps a valid saved choice", () => {
    assert.equal(pickOption(DARK, THEMES, LIGHT), DARK);
  });

  it("falls back when nothing valid is saved", () => {
    assert.equal(pickOption(null, THEMES, LIGHT), LIGHT);
    assert.equal(pickOption("purple", THEMES, LIGHT), LIGHT);
  });
});

describe("browserLanguage", () => {
  it("takes the first language the page has", () => {
    assert.equal(browserLanguage(["tr-TR", "en-US"]), "tr");
    assert.equal(browserLanguage(["de-DE", "TR"]), "tr");
    assert.equal(browserLanguage(["en-GB", "tr"]), "en");
  });

  it("uses English when the page has none of them", () => {
    assert.equal(browserLanguage(["de-DE", "trv"]), "en");
    assert.equal(browserLanguage([]), "en");
  });
});

describe("nextOption", () => {
  it("switches back and forth", () => {
    assert.equal(nextOption(LIGHT, THEMES), DARK);
    assert.equal(nextOption(DARK, THEMES), LIGHT);
  });
});

describe("storage", () => {
  it("does not break the page when the browser blocks it", (t) => {
    const original = Object.getOwnPropertyDescriptor(globalThis, STORAGE);
    t.after(() => {
      delete globalThis[STORAGE];
      if (original) {
        Object.defineProperty(globalThis, STORAGE, original);
      }
    });
    Object.defineProperty(globalThis, STORAGE, {
      configurable: true,
      get() {
        throw new Error("blocked");
      },
    });
    assert.equal(load("key"), null);
    assert.doesNotThrow(() => save("key", "value"));
  });
});

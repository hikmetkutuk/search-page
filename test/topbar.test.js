import assert from "node:assert/strict";
import { it } from "node:test";

/** Replaces a global for the length of the test; Node defines some of them as read-only. */
function stubGlobal(t, name, value) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { value, configurable: true });
  t.after(() => {
    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      delete globalThis[name];
    }
  });
}

it("opens in the browser's language when none is saved", async (t) => {
  const root = { dataset: {}, lang: "" };
  stubGlobal(t, "document", {
    documentElement: root,
    querySelector: () => new EventTarget(),
    querySelectorAll: () => [],
  });
  stubGlobal(t, "matchMedia", () => Object.assign(new EventTarget(), { matches: false }));
  stubGlobal(t, "localStorage", { getItem: () => null });
  stubGlobal(t, "navigator", { languages: ["de-DE", "tr-TR", "en-US"] });

  // The module reads the page as soon as it loads, so the globals have to be in place first.
  const { setUpTopbar } = await import("../docs/js/topbar.js");
  setUpTopbar();

  assert.equal(root.lang, "tr");
});

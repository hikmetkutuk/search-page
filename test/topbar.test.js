import assert from "node:assert/strict";
import { afterEach, beforeEach, it } from "node:test";

const MOTION_KEY = "search-page:motion";
const MOTION_BUTTON = "#motion";
const originals = new Map();
// The module keeps its media queries from the first load, so they outlive a single test.
const mediaQueries = new Map();
const root = { dataset: {}, lang: "" };
const buttons = { "#theme": new EventTarget(), [MOTION_BUTTON]: new EventTarget(), "#language": new EventTarget() };
let reducedMotion;
let stored;

/** Replaces a global until the test ends; Node defines some of them as read-only. */
function stubGlobal(name, value) {
  originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
  Object.defineProperty(globalThis, name, { value, configurable: true });
}

function matchMedia(query) {
  const matches = () => query.includes("reduced-motion") && reducedMotion;
  const mediaQuery = Object.defineProperty(new EventTarget(), "matches", { get: matches });
  mediaQueries.set(query, mediaQuery);
  return mediaQuery;
}

function changeReducedMotion(value) {
  reducedMotion = value;
  mediaQueries.get("(prefers-reduced-motion: reduce)").dispatchEvent(new Event("change"));
}

/** Sets up the top bar and returns the motion values it reports. */
async function open() {
  // The module reads the page as soon as it loads, so the globals have to be in place first.
  const { setUpTopbar } = await import("../docs/js/topbar.js");
  const motions = [];
  setUpTopbar((motion) => motions.push(motion));
  return motions;
}

beforeEach(() => {
  reducedMotion = false;
  stored = new Map();
  for (const selector of Object.keys(buttons)) {
    buttons[selector] = new EventTarget();
  }
  stubGlobal("document", {
    documentElement: root,
    querySelector: (selector) => buttons[selector],
    querySelectorAll: () => [],
  });
  stubGlobal("matchMedia", matchMedia);
  stubGlobal("localStorage", {
    getItem: (key) => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
  });
  stubGlobal("navigator", { languages: ["de-DE", "tr-TR", "en-US"] });
});

afterEach(() => {
  for (const [name, original] of originals) {
    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      delete globalThis[name];
    }
  }
});

it("opens in the browser's language when none is saved", async () => {
  await open();
  assert.equal(root.lang, "tr");
});

it("pauses and resumes the animation, and remembers the choice", async () => {
  const motions = await open();
  buttons[MOTION_BUTTON].dispatchEvent(new Event("click"));
  assert.equal(root.dataset.motion, "off");
  assert.equal(stored.get(MOTION_KEY), "off");
  buttons[MOTION_BUTTON].dispatchEvent(new Event("click"));
  assert.deepEqual(motions, ["on", "off", "on"]);
});

it("follows the system's reduced motion setting until a choice is saved", async () => {
  reducedMotion = true;
  assert.deepEqual(await open(), ["off"]);
  stored.set(MOTION_KEY, "on");
  assert.deepEqual(await open(), ["on"]);
});

it("reacts when the system's reduced motion setting changes while the page is open", async () => {
  const motions = await open();
  changeReducedMotion(true);
  assert.equal(root.dataset.motion, "off");
  changeReducedMotion(false);
  assert.deepEqual(motions, ["on", "off", "on"]);
});

it("keeps the saved choice when the system's reduced motion setting changes", async () => {
  stored.set(MOTION_KEY, "on");
  const motions = await open();
  changeReducedMotion(true);
  assert.deepEqual(motions, ["on", "on"]);
});

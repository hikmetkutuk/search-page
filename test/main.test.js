import assert from "node:assert/strict";
import { it } from "node:test";
import { CYCLE_MS, EMPTY_MS } from "../docs/js/cycle.js";

const FILLED_CLASS = "filled";

/** Has just enough of a DOM element for the page's modules to set themselves up. */
class FakeElement extends EventTarget {
  classes = new Set();
  classList = {
    add: (name) => this.classes.add(name),
    remove: (name) => this.classes.delete(name),
  };
  attributes = new Map();
  children = [];
  dataset = {};
  style = { setProperty: () => {} };
  value = "";

  constructor(form) {
    super();
    this.form = form;
  }

  querySelector() {
    return new FakeElement();
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  append(...nodes) {
    this.children.push(...nodes);
  }
}

it("stops and resumes the chameleon with the motion button", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const chameleon = new FakeElement();
  const motionButton = new FakeElement();
  const elements = {
    ".chameleon": chameleon,
    "#motion": motionButton,
    input: new FakeElement(new FakeElement()),
  };
  // Node runs every test file in its own process, so these globals do not reach other tests.
  globalThis.document = {
    documentElement: new FakeElement(),
    querySelector: (selector) => elements[selector] ?? new FakeElement(),
    querySelectorAll: () => [],
    createElementNS: () => new FakeElement(),
  };
  globalThis.matchMedia = () => Object.assign(new EventTarget(), { matches: false });
  globalThis.addEventListener = () => {};
  const isFilled = () => chameleon.classes.has(FILLED_CLASS);
  const clickMotion = () => motionButton.dispatchEvent(new Event("click"));

  await import("../docs/js/main.js");
  assert.equal(isFilled(), false);
  t.mock.timers.tick(EMPTY_MS);
  assert.equal(isFilled(), true);

  clickMotion();
  t.mock.timers.tick(CYCLE_MS);
  assert.equal(isFilled(), true, "stays filled while stopped");

  clickMotion();
  assert.equal(isFilled(), false, "starts a new color change");
  t.mock.timers.tick(EMPTY_MS);
  assert.equal(isFilled(), true);
});

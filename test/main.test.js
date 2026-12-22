import assert from "node:assert/strict";
import { it } from "node:test";
import { CYCLE_MS, EMPTY_MS } from "../docs/js/cycle.js";

const FILLED_CLASS = "filled";
const CLICK = "click";

/** Has just enough of a DOM element for the page's modules to set themselves up. */
class FakeElement extends EventTarget {
  classes = new Set();
  classList = {
    add: (name) => this.classes.add(name),
    remove: (name) => this.classes.delete(name),
    toggle: (name, force) => (force ? this.classes.add(name) : this.classes.delete(name)),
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

  querySelectorAll() {
    return [];
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  append(...nodes) {
    this.children.push(...nodes);
  }
}

it("stops and resumes the chameleon with the motion button, not with the pomodoro", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"] });
  const chameleon = new FakeElement();
  const motionButton = new FakeElement();
  const pomodoroButton = new FakeElement();
  const elements = {
    ".chameleon": chameleon,
    "#motion": motionButton,
    "#pomodoro-toggle": pomodoroButton,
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
  const clickMotion = () => motionButton.dispatchEvent(new Event(CLICK));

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

  pomodoroButton.dispatchEvent(new Event(CLICK));
  assert.equal(pomodoroButton.attributes.get("aria-expanded"), "true", "the pomodoro is set up");
  t.mock.timers.tick(CYCLE_MS - EMPTY_MS);
  assert.equal(isFilled(), false, "a running pomodoro does not stop the color changes");
  t.mock.timers.tick(EMPTY_MS);
  assert.equal(isFilled(), true);
});

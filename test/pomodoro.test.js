import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { TEXTS } from "../docs/js/i18n.js";
import {
  nextPhase,
  parseSession,
  PHASE_MS,
  ROUNDS,
  setUpPomodoro,
  startSession,
  timeLeft,
  timeParts,
  toggleSession,
} from "../docs/js/pomodoro.js";

const NOW = 1_000_000;
const LATER = 60_000;
const FOCUS = "focus";
const SHORT_BREAK = "shortBreak";
const LONG_BREAK = "longBreak";

describe("session", () => {
  it("starts with a full focus time", () => {
    const session = startSession(NOW);
    assert.equal(session.phase, FOCUS);
    assert.equal(timeLeft(session, NOW), PHASE_MS.focus);
  });

  it("keeps the time left while paused", () => {
    const paused = toggleSession(startSession(NOW), NOW + LATER);
    assert.equal(timeLeft(paused, NOW + LATER * 9), PHASE_MS.focus - LATER);
    const resumed = toggleSession(paused, NOW + LATER * 9);
    assert.equal(timeLeft(resumed, NOW + LATER * 10), PHASE_MS.focus - LATER * 2);
  });

  it("stays within the phase when the clock jumps", () => {
    const session = startSession(NOW);
    assert.equal(timeLeft(session, NOW - LATER), PHASE_MS.focus);
    assert.equal(timeLeft(session, NOW + PHASE_MS.focus + LATER), 0);
  });

  it("alternates focus and breaks, with a long break after the last round", () => {
    const phases = [];
    let session = startSession(NOW);
    for (let step = 0; step < ROUNDS * 2; step += 1) {
      session = nextPhase(session);
      phases.push(session.phase);
      assert.equal(session.endsAt, undefined, "waits for the visitor");
      assert.equal(session.left, PHASE_MS[session.phase]);
    }
    const round = [SHORT_BREAK, FOCUS];
    assert.deepEqual(phases, [...round, ...round, ...round, LONG_BREAK, FOCUS]);
    assert.equal(session.done, 0);
  });
});

describe("parseSession", () => {
  it("restores running and waiting sessions", () => {
    for (const session of [startSession(NOW), nextPhase(startSession(NOW))]) {
      assert.deepEqual(parseSession(JSON.stringify(session)), session);
    }
  });

  it("ignores missing, damaged and unknown data", () => {
    const unusable = [
      null,
      "null",
      "{",
      "5",
      '{"phase":"nap","done":0,"left":1}',
      '{"phase":"toString","done":0,"left":1}',
      '{"phase":"focus","left":1}',
      '{"phase":"focus","done":0}',
    ];
    for (const text of unusable) {
      assert.equal(parseSession(text), null, String(text));
    }
  });
});

describe("timeParts", () => {
  it("shows minutes and seconds, rounding up", () => {
    assert.deepEqual(timeParts(PHASE_MS.focus), ["25", "00"]);
    assert.deepEqual(timeParts(61_001), ["01", "02"]);
    assert.deepEqual(timeParts(1), ["00", "01"]);
  });
});

function fakeRound() {
  const round = { isDone: false };
  round.classList = {
    toggle: (_name, isDone) => {
      round.isDone = isDone;
    },
  };
  return round;
}

describe("setUpPomodoro", () => {
  const KEY = "search-page:pomodoro";
  const TOGGLE = "#pomodoro-toggle";
  const RUN = "#pomodoro-run";
  const RESET = "#pomodoro-reset";
  const TICK_MS = 500;
  const IDLE = "idle";
  const RUNNING = "running";
  const WAITING = "waiting";
  const BLOCKED = () => {
    throw new Error("storage is blocked");
  };

  let elements;
  let phases;
  let rounds;
  let page;
  let stored;
  let focused;

  function fakeElement(selector) {
    const attributes = new Map();
    return Object.assign(new EventTarget(), {
      attributes,
      dataset: {},
      setAttribute: (name, value) => attributes.set(name, value),
      focus: () => {
        focused = selector;
      },
    });
  }

  function element(selector) {
    elements[selector] ??= fakeElement(selector);
    return elements[selector];
  }

  const click = (selector) => element(selector).dispatchEvent(new Event("click"));
  const send = (name, details) => page.dispatchEvent(Object.assign(new Event(name), details));
  const saved = () => parseSession(stored.get(KEY) ?? null);
  const saveElsewhere = (session) => stored.set(KEY, JSON.stringify(session));
  const state = () => element("#pomodoro").dataset.state;
  const isCardHidden = () => element("#pomodoro-card").hidden;
  const shownTime = () => ["#pomodoro-minutes", "#pomodoro-seconds"].map((part) => element(part).textContent).join(":");
  const shownPhases = () => phases.filter((item) => !item.hidden).map((item) => item.dataset.phase);

  beforeEach((t) => {
    t.mock.timers.enable({ apis: ["setInterval", "Date"], now: NOW });
    elements = {};
    phases = Object.keys(PHASE_MS).map((phase) => ({ dataset: { phase }, hidden: false }));
    rounds = Array.from({ length: ROUNDS }, fakeRound);
    page = new EventTarget();
    stored = new Map();
    focused = undefined;
    element("#pomodoro-card").querySelectorAll = (selector) => (selector === "[data-phase]" ? phases : rounds);
    globalThis.document = { documentElement: { lang: "en" }, querySelector: element, title: "" };
    globalThis.addEventListener = page.addEventListener.bind(page);
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) },
    });
  });

  afterEach(() => {
    delete globalThis.document;
    delete globalThis.addEventListener;
    delete globalThis.localStorage;
  });

  it("starts, saves and shows a session on the first click", () => {
    setUpPomodoro();
    assert.equal(state(), IDLE);
    assert.equal(isCardHidden(), true);
    click(TOGGLE);
    assert.deepEqual(saved(), startSession(NOW));
    assert.equal(state(), RUNNING);
    assert.equal(isCardHidden(), false);
    assert.equal(element(TOGGLE).attributes.get("aria-expanded"), "true");
    assert.equal(shownTime(), "25:00");
    assert.deepEqual(shownPhases(), [FOCUS]);
  });

  it("counts down in the card and in the title", (t) => {
    setUpPomodoro();
    click(TOGGLE);
    t.mock.timers.tick(LATER);
    assert.equal(shownTime(), "24:00");
    assert.equal(document.title, `24:00 ${TEXTS.en.focus} – ${TEXTS.en.title}`);
  });

  it("keeps running while the card is hidden", (t) => {
    setUpPomodoro();
    click(TOGGLE);
    click(TOGGLE);
    t.mock.timers.tick(LATER);
    assert.equal(isCardHidden(), true);
    assert.equal(state(), RUNNING);
    assert.equal(timeLeft(saved(), Date.now()), PHASE_MS.focus - LATER);
  });

  it("pauses and resumes", (t) => {
    setUpPomodoro();
    click(TOGGLE);
    click(RUN);
    t.mock.timers.tick(LATER);
    assert.equal(state(), WAITING);
    assert.equal(shownTime(), "25:00");
    click(RUN);
    assert.equal(state(), RUNNING);
  });

  it("waits in the next phase and shows the card when the time is up", (t) => {
    setUpPomodoro();
    click(TOGGLE);
    click(TOGGLE);
    t.mock.timers.tick(PHASE_MS.focus);
    assert.deepEqual(saved(), { phase: SHORT_BREAK, done: 1, left: PHASE_MS.shortBreak });
    assert.equal(state(), WAITING);
    assert.equal(isCardHidden(), false);
    assert.deepEqual(shownPhases(), [SHORT_BREAK]);
    assert.deepEqual(rounds.map((round) => round.isDone), [true, false, false, false]);
  });

  it("skips to the next phase", () => {
    setUpPomodoro();
    click(TOGGLE);
    click("#pomodoro-skip");
    assert.equal(saved().phase, SHORT_BREAK);
  });

  it("ends the session and moves the focus to the button that is left", () => {
    setUpPomodoro();
    click(TOGGLE);
    click(RESET);
    assert.equal(saved(), null);
    assert.equal(state(), IDLE);
    assert.equal(isCardHidden(), true);
    assert.equal(document.title, TEXTS.en.title);
    assert.equal(focused, TOGGLE);
  });

  it("continues the saved session when the page opens", () => {
    saveElsewhere(startSession(NOW - LATER));
    setUpPomodoro();
    assert.equal(state(), RUNNING);
    assert.equal(shownTime(), "24:00");
  });

  it("follows other tabs, but not other saved values", () => {
    setUpPomodoro();
    saveElsewhere(startSession(NOW));
    send("storage", { key: "search-page:theme" });
    assert.equal(state(), IDLE);
    send("storage", { key: KEY });
    assert.equal(state(), RUNNING);
  });

  it("does not bring back a session that ended while the page was in the back button's cache", (t) => {
    setUpPomodoro();
    click(TOGGLE);
    saveElsewhere(null);
    send("pageshow", { persisted: true });
    assert.equal(state(), IDLE);
    t.mock.timers.tick(PHASE_MS.focus);
    assert.equal(saved(), null);
  });

  it("keeps the session in memory when storage is blocked", (t) => {
    Object.assign(localStorage, { getItem: BLOCKED, setItem: BLOCKED });
    setUpPomodoro();
    click(TOGGLE);
    send("pageshow", { persisted: true });
    t.mock.timers.tick(TICK_MS);
    assert.equal(state(), RUNNING);
  });
});

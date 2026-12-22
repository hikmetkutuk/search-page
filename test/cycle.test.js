import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { createCycle, CYCLE_MS, EMPTY_MS } from "../docs/js/cycle.js";

const EMPTY = "empty";
const GREEN = "green";
const PINK = "pink";

describe("createCycle", () => {
  // Mock timers count a nested timer from the end of the tick, so every timer needs its own tick.
  const tickToNextPalette = (timers) => {
    timers.tick(CYCLE_MS - EMPTY_MS);
    timers.tick(EMPTY_MS);
  };
  let log;
  let cycle;

  beforeEach((t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    log = [];
    cycle = createCycle({
      palettes: [GREEN, PINK],
      empty: () => log.push(EMPTY),
      fill: (palette) => log.push(palette),
    });
  });

  it("goes through the palettes and starts over", (t) => {
    cycle.start();
    t.mock.timers.tick(EMPTY_MS);
    assert.deepEqual(log, [EMPTY, GREEN]);
    tickToNextPalette(t.mock.timers);
    assert.deepEqual(log, [EMPTY, GREEN, EMPTY, PINK]);
    tickToNextPalette(t.mock.timers);
    assert.deepEqual(log.slice(4), [EMPTY, GREEN]);
  });

  it("stays filled after a stop in the middle of a change", (t) => {
    cycle.start();
    cycle.stop();
    t.mock.timers.tick(CYCLE_MS * 3);
    assert.deepEqual(log, [EMPTY, GREEN]);
  });

  it("resumes with the palette it stopped on", (t) => {
    cycle.start();
    t.mock.timers.tick(EMPTY_MS);
    tickToNextPalette(t.mock.timers);
    cycle.stop();
    log.length = 0;
    cycle.start();
    t.mock.timers.tick(EMPTY_MS);
    assert.deepEqual(log, [EMPTY, PINK]);
  });

  it("runs a single cycle when started twice", (t) => {
    cycle.start();
    cycle.start();
    t.mock.timers.tick(EMPTY_MS);
    assert.deepEqual(log, [EMPTY, EMPTY, GREEN]);
  });
});

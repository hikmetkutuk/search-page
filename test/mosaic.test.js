import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { colorAt, createCells, lookOffset } from "../docs/js/mosaic.js";

const COLORS = ["tail", "back", "chest", "head"];

describe("createCells", () => {
  const cells = createCells();

  it("gives every cell six corners", () => {
    assert.ok(cells.length > 0);
    assert.ok(cells.every((cell) => cell.points.split(" ").length === 6));
  });

  it("covers the whole drawing", () => {
    const corners = cells.flatMap((cell) => cell.points.split(" ").map((point) => point.split(",").map(Number)));
    const xs = corners.map(([x]) => x);
    const ys = corners.map(([, y]) => y);
    assert.ok(Math.min(...xs) <= 0 && Math.max(...xs) >= 376);
    assert.ok(Math.min(...ys) <= 44 && Math.max(...ys) >= 262);
  });

  it("finishes filling before the next color cycle", () => {
    const delays = cells.map((cell) => cell.delay);
    assert.ok(Math.min(...delays) >= 0);
    assert.ok(Math.max(...delays) < 6000);
  });

  it("uses every color", () => {
    const used = new Set(cells.map((cell) => colorAt(cell.position, COLORS)));
    assert.deepEqual([...used].sort((a, b) => a.localeCompare(b)), ["back", "chest", "head", "tail"]);
  });
});

describe("colorAt", () => {
  it("picks the color for a position", () => {
    assert.equal(colorAt(0, COLORS), "tail");
    assert.equal(colorAt(0.25, COLORS), "back");
    assert.equal(colorAt(0.99, COLORS), "head");
  });

  it("uses the nearest end outside the range", () => {
    assert.equal(colorAt(-0.1, COLORS), "tail");
    assert.equal(colorAt(1, COLORS), "head");
  });
});

describe("lookOffset", () => {
  it("looks straight ahead when the field is empty", () => {
    assert.equal(lookOffset(0), 0);
  });

  it("moves from left to right and then stops", () => {
    assert.ok(lookOffset(1) < 0);
    assert.equal(lookOffset(15), 0);
    assert.equal(lookOffset(30), 8);
    assert.equal(lookOffset(500), 8);
  });
});

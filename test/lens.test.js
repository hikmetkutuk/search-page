import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pastedImage } from "../docs/js/lens.js";

const FILES = "Files";
const image = { type: "image/png" };
const pdf = { type: "application/pdf" };

describe("pastedImage", () => {
  it("finds the image among the pasted files", () => {
    assert.equal(pastedImage({ types: [FILES], files: [pdf, image] }), image);
  });

  it("ignores files that are not images", () => {
    assert.equal(pastedImage({ types: [FILES], files: [pdf] }), undefined);
  });

  it("leaves text to the search field, even when an image comes with it", () => {
    assert.equal(pastedImage({ types: ["text/plain"], files: [] }), undefined);
    assert.equal(pastedImage({ types: ["text/plain", FILES], files: [image] }), undefined);
  });
});

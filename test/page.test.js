import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { PALETTES } from "../docs/js/palettes.js";

const SITE = new URL("../docs/", import.meta.url);
const html = readFileSync(new URL("index.html", SITE), "utf8");
const MIN_CONTRAST = 4.5;

function contrastWithWhite(hex) {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return 1.05 / (luminance + 0.05);
}

describe("page", () => {
  it("asks search engines not to list it", () => {
    assert.match(html, /<meta name="robots" content="noindex">/);
  });

  it("sends the query to Google", () => {
    assert.match(html, /<form action="https:\/\/www\.google\.com\/search" method="get"/);
    assert.match(html, /<input [^>]*name="q"/);
  });

  it("loads only existing files through relative paths", () => {
    // GitHub Pages serves the site under /<repo>/, so a leading slash would break it.
    const paths = [...html.matchAll(/(?:src|href)="(?!https:|#)([^"]+)"/g)].map((match) => match[1]);
    assert.equal(paths.length, 3);
    for (const path of paths) {
      assert.ok(!path.startsWith("/"), path);
      assert.ok(existsSync(new URL(path, SITE)), path);
    }
  });
});

describe("palettes", () => {
  it("keep white button text readable", () => {
    for (const { accent } of PALETTES) {
      assert.ok(contrastWithWhite(accent) >= MIN_CONTRAST, accent);
    }
  });
});

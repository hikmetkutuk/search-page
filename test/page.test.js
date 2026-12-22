import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { parseBindings, TEXTS } from "../docs/js/i18n.js";
import { SHORTCUTS } from "../docs/js/shortcuts.js";
import { PALETTES } from "../docs/js/palettes.js";

const SITE = new URL("../docs/", import.meta.url);
const html = readFileSync(new URL("index.html", SITE), "utf8");
const MIN_CONTRAST = 4.5;

/** A PNG stores its width and height at these byte offsets. */
function pngSize(path) {
  const png = readFileSync(new URL(path, SITE));
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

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

  it("sends photos to Google Lens", () => {
    assert.match(html, /<form id="lens" action="https:\/\/lens\.google\.com\/[^"]+" method="post" enctype="multipart\/form-data"/);
    assert.match(html, /<meta name="referrer" content="no-referrer">/);
    assert.match(html, /<input type="file" name="encoded_image" accept="image\/\*"/);
  });

  it("lets the preview of a pasted image load", () => {
    assert.match(html, /<meta http-equiv="Content-Security-Policy" content="[^"]*img-src [^;"]*\bblob:/);
  });

  it("has a link preview image of the declared size", () => {
    const property = (name) => html.match(new RegExp(`<meta property="og:${name}" content="([^"]+)">`))[1];
    const address = property("url");
    assert.ok(property("image").startsWith(address));
    assert.deepEqual(pngSize(property("image").slice(address.length)), {
      width: Number(property("image:width")),
      height: Number(property("image:height")),
    });
  });

  it("links to the project and opens an email", () => {
    assert.match(html, /href="https:\/\/github\.com\/hikmetkutuk\/search-page"/);
    assert.match(html, /href="mailto:hikmetkutuk@gmail\.com"/);
  });

  it("loads only existing files through relative paths", () => {
    // GitHub Pages serves the site under /<repo>/, so a leading slash would break it.
    const paths = [...html.matchAll(/(?:src|href)="(?!https:|mailto:|#)([^"]+)"/g)].map((match) => match[1]);
    assert.equal(paths.length, 3);
    for (const path of paths) {
      assert.ok(!path.startsWith("/"), path);
      assert.ok(existsSync(new URL(path, SITE)), path);
    }
  });
});

describe("extension", () => {
  const manifest = JSON.parse(readFileSync(new URL("manifest.json", SITE), "utf8"));

  it("has icons of the declared sizes", () => {
    for (const [size, path] of Object.entries(manifest.icons)) {
      assert.deepEqual(pngSize(path), { width: Number(size), height: Number(size) }, path);
    }
  });

  it("opens an existing page in new tabs", () => {
    assert.equal(manifest.manifest_version, 3);
    assert.ok(existsSync(new URL(manifest.chrome_url_overrides.newtab, SITE)));
  });
});

describe("shortcuts", () => {
  it("do not describe the search field before one is typed", () => {
    assert.doesNotMatch(html, /aria-describedby="shortcuts"/);
  });

  it("are all listed in the hint", () => {
    const listed = [...html.matchAll(/data-shortcut="(\w+)"><kbd>!(\w+)<\/kbd>/g)].map((match) => match.slice(1));
    assert.deepEqual(listed, SHORTCUTS.map((name) => [name, name]));
  });
});

describe("pomodoro", () => {
  it("names the run button after what a click does", () => {
    const button = html.match(/<button id="pomodoro-run"([^>]*)>(.*?)<\/button>/s);
    assert.doesNotMatch(button[1], /aria-label|title/, "a name of its own would hide the state");
    assert.match(button[2], /<span class="hold" [^>]*data-i18n="title:pomodoroPause">\s*<span [^>]*data-i18n="text:pomodoroPause"/);
    assert.match(button[2], /<span class="go" [^>]*data-i18n="title:pomodoroStart">\s*<span [^>]*data-i18n="text:pomodoroStart"/);
  });

  it("uses native elements instead of roles", () => {
    assert.match(html, /<fieldset id="pomodoro-card" aria-label=/);
    assert.match(html, /<output class="phase">/);
    assert.doesNotMatch(html, /role="(?:group|status|img)"/);
  });
});

describe("texts", () => {
  const used = [...html.matchAll(/data-i18n="([^"]+)"/g)].flatMap((match) => parseBindings(match[1]));

  it("have the same keys in both languages", () => {
    assert.deepEqual(Object.keys(TEXTS.en), Object.keys(TEXTS.tr));
  });

  it("are exactly the ones the page uses", () => {
    const keys = new Set(used.map(({ key }) => key));
    assert.deepEqual(keys, new Set(Object.keys(TEXTS.tr)));
  });
});

describe("palettes", () => {
  it("keep white button text readable", () => {
    for (const { accent } of PALETTES) {
      assert.ok(contrastWithWhite(accent) >= MIN_CONTRAST, accent);
    }
  });
});

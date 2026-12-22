import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { pastedImage, setUpLens } from "../docs/js/lens.js";

const FILES = "Files";
const PLAIN_TEXT = "text/plain";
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
    assert.equal(pastedImage({ types: [PLAIN_TEXT], files: [] }), undefined);
    assert.equal(pastedImage({ types: [PLAIN_TEXT, FILES], files: [image] }), undefined);
  });
});

class FakeElement extends EventTarget {
  hidden = false;
  focused = false;
  src = "";

  focus() {
    this.focused = true;
  }

  removeAttribute(name) {
    this[name] = "";
  }
}

class FakeDataTransfer {
  files = [];
  items = { add: (file) => this.files.push(file) };
}

function createPage() {
  const page = {
    searchField: new FakeElement(),
    photo: new FakeElement(),
    form: new FakeElement(),
    picker: new FakeElement(),
    preview: new FakeElement(),
    cancel: new FakeElement(),
    send: new FakeElement(),
    submitCount: 0,
    pickerClicks: 0,
  };
  const parts = {
    input: page.picker,
    img: page.preview,
    "[type=button]": page.cancel,
    "[type=submit]": page.send,
  };
  page.picker.files = [];
  page.picker.click = () => {
    page.pickerClicks += 1;
  };
  page.form.hidden = true;
  page.form.querySelector = (selector) => parts[selector];
  page.form.reset = () => {
    page.picker.files = [];
  };
  page.form.submit = () => {
    page.submitCount += 1;
  };
  page.document = { querySelector: (selector) => ({ "#lens": page.form, "#photo": page.photo })[selector] };
  return page;
}

function dispatch(target, type, properties = {}) {
  const event = Object.assign(new Event(type, { cancelable: true }), properties);
  target.dispatchEvent(event);
  return event;
}

describe("setUpLens", () => {
  const screenshot = new File(["pixels"], "screenshot.png", { type: "image/png" });
  let page;

  const paste = (clipboardData) => dispatch(page.searchField, "paste", { clipboardData });
  const pasteScreenshot = () => paste({ types: [FILES], files: [screenshot] });

  function assertPreviewClosed() {
    assert.equal(page.form.hidden, true);
    assert.deepEqual(page.picker.files, []);
    assert.equal(page.preview.src, "");
  }

  beforeEach(() => {
    page = createPage();
    globalThis.document = page.document;
    globalThis.DataTransfer = FakeDataTransfer;
    setUpLens(page.searchField);
  });

  afterEach(() => {
    delete globalThis.document;
    delete globalThis.DataTransfer;
  });

  it("previews a pasted image without sending it", () => {
    const event = pasteScreenshot();
    assert.equal(event.defaultPrevented, true);
    assert.equal(page.form.hidden, false);
    assert.deepEqual(page.picker.files, [screenshot]);
    assert.match(page.preview.src, /^blob:/);
    assert.equal(page.submitCount, 0);
  });

  it("focuses the send button, so that a single Enter confirms", () => {
    pasteScreenshot();
    assert.equal(page.send.focused, true);
  });

  it("leaves pasted text to the browser", () => {
    const event = paste({ types: [PLAIN_TEXT], files: [] });
    assert.equal(event.defaultPrevented, false);
    assert.equal(page.form.hidden, true);
  });

  it("sends a chosen photo right away", () => {
    dispatch(page.picker, "change");
    assert.equal(page.submitCount, 1);
  });

  it("drops the pasted image when a photo is about to be chosen", () => {
    pasteScreenshot();
    dispatch(page.photo, "click");
    assertPreviewClosed();
    assert.equal(page.pickerClicks, 1);
  });

  it("drops the pasted image on cancel", () => {
    pasteScreenshot();
    dispatch(page.cancel, "click");
    assertPreviewClosed();
    assert.equal(page.searchField.focused, true);
    assert.equal(page.submitCount, 0);
  });

  it("drops the pasted image on Escape, but not on other keys", () => {
    pasteScreenshot();
    dispatch(page.form, "keydown", { key: "Tab" });
    assert.equal(page.form.hidden, false);
    dispatch(page.form, "keydown", { key: "Escape" });
    assertPreviewClosed();
    assert.equal(page.searchField.focused, true);
    assert.equal(page.submitCount, 0);
  });
});

const PASTED_TEXT = "text/plain";

/** The pasted image, or undefined when the clipboard has text to paste or no image. */
export function pastedImage({ types, files }) {
  if (types.includes(PASTED_TEXT)) {
    return undefined;
  }
  return [...files].find((file) => file.type.startsWith("image/"));
}

export function setUpLens(searchField) {
  const form = document.querySelector("#lens");
  const picker = form.querySelector("input");
  const preview = form.querySelector("img");

  function closePreview() {
    form.hidden = true;
    // Without a reset, choosing the same photo again would not fire "change".
    form.reset();
    URL.revokeObjectURL(preview.src);
    preview.removeAttribute("src");
  }

  function openPreview(image) {
    closePreview();
    const transfer = new DataTransfer();
    transfer.items.add(image);
    picker.files = transfer.files;
    preview.src = URL.createObjectURL(image);
    form.hidden = false;
    form.querySelector("[type=submit]").focus();
  }

  function cancel() {
    closePreview();
    searchField.focus();
  }

  document.querySelector("#photo").addEventListener("click", () => {
    closePreview();
    picker.click();
  });

  picker.addEventListener("change", () => form.submit());

  // A paste is easy to do by mistake, so the image leaves the page only after a confirmation.
  searchField.addEventListener("paste", (event) => {
    const image = pastedImage(event.clipboardData);
    if (image) {
      event.preventDefault();
      openPreview(image);
    }
  });

  form.querySelector("[type=button]").addEventListener("click", cancel);
  form.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      cancel();
    }
  });
}

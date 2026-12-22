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

  document.querySelector("#photo").addEventListener("click", () => {
    // Without a reset, choosing the same photo again would not fire "change".
    form.reset();
    picker.click();
  });

  picker.addEventListener("change", () => form.submit());

  searchField.addEventListener("paste", (event) => {
    const image = pastedImage(event.clipboardData);
    if (!image) {
      return;
    }
    event.preventDefault();
    const transfer = new DataTransfer();
    transfer.items.add(image);
    picker.files = transfer.files;
    form.submit();
  });
}

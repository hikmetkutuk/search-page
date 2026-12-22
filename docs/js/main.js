import { setUpLens } from "./lens.js";
import { colorAt, createCells, lookOffset } from "./mosaic.js";
import { PALETTES } from "./palettes.js";
import { setUpTopbar } from "./topbar.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const FILLED_CLASS = "filled";
const EMPTY_MS = 1200;
const CYCLE_MS = 11000;

const root = document.documentElement;
const chameleon = document.querySelector(".chameleon");
const field = document.querySelector("input");

function renderCell({ points, delay, position }) {
  const element = document.createElementNS(SVG_NS, "polygon");
  element.setAttribute("class", "cell");
  element.setAttribute("points", points);
  element.style.setProperty("--delay", `${delay}ms`);
  return { element, position };
}

setUpTopbar();
setUpLens(field);

const cells = createCells().map(renderCell);
document.querySelector("#cells").append(...cells.map((cell) => cell.element));

function fill({ accent, colors }) {
  for (const { element, position } of cells) {
    element.style.fill = colorAt(position, colors);
  }
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--tone-back", colors[1]);
  root.style.setProperty("--tone-front", colors[2]);
  chameleon.classList.add(FILLED_CLASS);
}

function startCycle() {
  let index = 0;
  setTimeout(() => fill(PALETTES[index]), EMPTY_MS);
  setInterval(() => {
    index = (index + 1) % PALETTES.length;
    chameleon.classList.remove(FILLED_CLASS);
    setTimeout(() => fill(PALETTES[index]), EMPTY_MS);
  }, CYCLE_MS);
}

if (globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  fill(PALETTES[0]);
} else {
  startCycle();
}

field.addEventListener("input", () => {
  root.style.setProperty("--look", `${lookOffset(field.value.length)}px`);
});

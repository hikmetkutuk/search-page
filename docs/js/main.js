import { createCycle } from "./cycle.js";
import { setUpLens } from "./lens.js";
import { colorAt, createCells, lookOffset } from "./mosaic.js";
import { PALETTES } from "./palettes.js";
import { setUpPomodoro } from "./pomodoro.js";
import { MOTION_ON } from "./preferences.js";
import { setUpShortcuts } from "./shortcuts.js";
import { setUpTopbar } from "./topbar.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const FILLED_CLASS = "filled";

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

setUpLens(field);
setUpShortcuts(field, (address) => globalThis.location.assign(address));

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

const cycle = createCycle({
  palettes: PALETTES,
  empty: () => chameleon.classList.remove(FILLED_CLASS),
  fill,
});

setUpTopbar((motion) => {
  if (motion === MOTION_ON) {
    cycle.start();
  } else {
    cycle.stop();
  }
});

setUpPomodoro();

field.addEventListener("input", () => {
  root.style.setProperty("--look", `${lookOffset(field.value.length)}px`);
});

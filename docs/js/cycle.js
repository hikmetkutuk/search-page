export const EMPTY_MS = 1200;
export const CYCLE_MS = 11000;

/** Empties and refills the chameleon with the next palette in turn, until it is stopped. */
export function createCycle({ palettes, empty, fill }) {
  let index = 0;
  let timer;

  function advance() {
    index = (index + 1) % palettes.length;
    run();
  }

  function run() {
    empty();
    timer = setTimeout(() => {
      fill(palettes[index]);
      timer = setTimeout(advance, CYCLE_MS - EMPTY_MS);
    }, EMPTY_MS);
  }

  return {
    start() {
      clearTimeout(timer);
      run();
    },
    /** Stops on a filled chameleon, even in the middle of a color change. */
    stop() {
      clearTimeout(timer);
      fill(palettes[index]);
    },
  };
}

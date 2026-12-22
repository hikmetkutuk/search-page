import { TEXTS } from "./i18n.js";
import { load, save } from "./preferences.js";

const POMODORO_KEY = "search-page:pomodoro";
const FOCUS = "focus";
const CLICK = "click";
const SECOND_MS = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTE_MS = SECONDS_PER_MINUTE * SECOND_MS;
const TICK_MS = 500;

export const ROUNDS = 4;
export const PHASE_MS = {
  [FOCUS]: 25 * MINUTE_MS,
  shortBreak: 5 * MINUTE_MS,
  longBreak: 15 * MINUTE_MS,
};

/*
 * A session is { phase, done, endsAt } while it runs and { phase, done, left } while it waits;
 * `done` counts the finished focus rounds and `isHidden` is set while the visitor keeps the card closed.
 * The end is a clock time, so it holds while no tab is open.
 */

/** The saved session, or null when there is none or it cannot be used. */
export function parseSession(text) {
  let session;
  try {
    session = JSON.parse(text);
  } catch {
    // Damaged data is the same as no session.
    return null;
  }
  const isValid =
    Object.hasOwn(PHASE_MS, session?.phase) &&
    Number.isInteger(session.done) &&
    Number.isFinite(session.endsAt ?? session.left);
  return isValid ? session : null;
}

export function startSession(now) {
  return { phase: FOCUS, done: 0, endsAt: now + PHASE_MS[FOCUS] };
}

/** Milliseconds left; stays within the phase even if the computer's clock was changed. */
export function timeLeft({ phase, endsAt, left }, now) {
  return Math.min(PHASE_MS[phase], Math.max(0, endsAt === undefined ? left : endsAt - now));
}

/** Pauses a running session and runs a waiting one. */
export function toggleSession(session, now) {
  const { phase, done, endsAt } = session;
  const left = timeLeft(session, now);
  return endsAt === undefined ? { phase, done, endsAt: now + left } : { phase, done, left };
}

/** The phase after this one; it waits until the visitor starts it. */
export function nextPhase({ phase, done }) {
  if (phase !== FOCUS) {
    return { phase: FOCUS, done: done % ROUNDS, left: PHASE_MS[FOCUS] };
  }
  const finished = done + 1;
  const rest = finished >= ROUNDS ? "longBreak" : "shortBreak";
  return { phase: rest, done: finished, left: PHASE_MS[rest] };
}

/** Two-digit minutes and seconds. */
export function timeParts(milliseconds) {
  const seconds = Math.ceil(milliseconds / SECOND_MS);
  return [Math.floor(seconds / SECONDS_PER_MINUTE), seconds % SECONDS_PER_MINUTE].map((part) =>
    String(part).padStart(2, "0"),
  );
}

export function setUpPomodoro() {
  const box = document.querySelector("#pomodoro");
  const toggle = document.querySelector("#pomodoro-toggle");
  const card = document.querySelector("#pomodoro-card");
  const minutes = document.querySelector("#pomodoro-minutes");
  const seconds = document.querySelector("#pomodoro-seconds");
  const phases = [...card.querySelectorAll("[data-phase]")];
  const rounds = [...card.querySelectorAll(".rounds i")];
  let session = null;

  function showCard(isVisible) {
    card.hidden = !isVisible;
    toggle.setAttribute("aria-expanded", String(isVisible));
  }

  function showIdle() {
    box.dataset.state = "idle";
    showCard(false);
    document.title = TEXTS[document.documentElement.lang].title;
  }

  function showSession() {
    const { phase, done, endsAt, isHidden } = session;
    const left = timeLeft(session, Date.now());
    const isRunning = endsAt !== undefined;
    const texts = TEXTS[document.documentElement.lang];
    const parts = timeParts(left);

    box.dataset.state = isRunning ? "running" : "waiting";
    showCard(!isHidden);
    [minutes.textContent, seconds.textContent] = parts;
    document.title = `${parts.join(":")} ${texts[phase]} – ${texts.title}`;
    for (const item of phases) {
      item.hidden = item.dataset.phase !== phase;
    }
    for (const [index, cell] of rounds.entries()) {
      cell.classList.toggle("done", index < done);
    }
  }

  function change(next) {
    session = next;
    save(POMODORO_KEY, JSON.stringify(session));
    render();
  }

  function render() {
    if (session === null) {
      showIdle();
    } else if (timeLeft(session, Date.now()) === 0) {
      change(nextPhase(session));
    } else {
      showSession();
    }
  }

  function restore() {
    session = parseSession(load(POMODORO_KEY));
    render();
  }

  // The first click starts a session, later ones hide and show its card. The next phase shows it again.
  toggle.addEventListener(CLICK, () => {
    change(session === null ? startSession(Date.now()) : { ...session, isHidden: !session.isHidden });
  });

  document.querySelector("#pomodoro-run").addEventListener(CLICK, () => {
    change(toggleSession(session, Date.now()));
  });

  document.querySelector("#pomodoro-skip").addEventListener(CLICK, () => {
    change(nextPhase(session));
  });

  document.querySelector("#pomodoro-reset").addEventListener(CLICK, () => {
    change(null);
    // The clicked button disappears with the card; keyboard users continue from the one that opens it.
    toggle.focus();
  });

  // Every open tab shows the same session.
  globalThis.addEventListener("storage", ({ key }) => {
    if (key === POMODORO_KEY) {
      restore();
    }
  });

  // A page kept by the back button may have missed changes. Without a record, as when storage is blocked,
  // the session in memory is the only one.
  globalThis.addEventListener("pageshow", ({ persisted }) => {
    if (persisted && load(POMODORO_KEY) !== null) {
      restore();
    }
  });

  // Also runs while waiting, because a language change resets the title.
  setInterval(() => {
    if (session !== null) {
      render();
    }
  }, TICK_MS);
  restore();
}

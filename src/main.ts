import { PATHFINDERS } from "./algorithms/pathfinding/pathfinders";
import { SORTS } from "./algorithms/sorting/sorts";
import { createRaceAudio, type RaceAudio } from "./audio/race-audio";
import type { LoadedRace, Mode } from "./modes/mode";
import { pathMode } from "./modes/path-mode";
import { sortMode } from "./modes/sort-mode";
import { DEFAULT_LINEUP, isLineup, MAX_LANES, MIN_LANES } from "./race/lineup";
import { REPLAY_RATE } from "./race/race-controller";
import { formatRaceLink, parseRaceLink } from "./race/race-link";
import { laneColor } from "./render/theme";
import "./style.css";

/** A longer gap than this, such as a hidden tab, pauses the race's clock instead of jumping it. */
const MAX_FRAME_MS = 100;
/** How long the "Copy link" button shows whether it worked. */
const COPY_FEEDBACK_MS = 2000;

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector} element`);
  return element;
}

const setup = find<HTMLFormElement>("#setup");
const modeTabs = find<HTMLFieldSetElement>("#mode");
const sortFields = find<HTMLFieldSetElement>("#sort-fields");
const pathFields = find<HTMLFieldSetElement>("#path-fields");
const pauseButton = find<HTMLButtonElement>("#pause");
const speed = find<HTMLSelectElement>("#speed");
const replayButton = find<HTMLButtonElement>("#replay");
const skipButton = find<HTMLButtonElement>("#skip");
const muteButton = find<HTMLButtonElement>("#mute");
const copyButton = find<HTMLButtonElement>("#copy-link");
const status = find<HTMLElement>("#status");
const canvas = find<HTMLCanvasElement>("#track");
const rankingList = find<HTMLOListElement>("#ranking");

const context = canvas.getContext("2d");
if (!context) throw new Error("Canvas 2D is not available");

let race: LoadedRace;
/** The link query for the loaded race, which unsubmitted form edits don't change. */
let raceQuery: string;
let audio: RaceAudio | undefined;
let muted = false;

/** Sound may only start from a click or key press, so every control calls this. */
function unlockAudio(): void {
  if (!audio) {
    audio = createRaceAudio();
    audio.setMuted(muted);
  }
  audio.resume();
}

function selectedMode(): Mode {
  return find<HTMLInputElement>('input[name="mode"]:checked').value === "path"
    ? pathMode
    : sortMode;
}

/** A disabled fieldset's fields are left out of `FormData` and of form validation. */
function showModeFields(): void {
  const path = selectedMode() === pathMode;
  for (const [fields, shown] of [
    [sortFields, !path],
    [pathFields, path],
  ] as const) {
    fields.hidden = !shown;
    fields.disabled = !shown;
  }
}

/** One checkbox per algorithm in the roster, the default lineup checked. */
function addChips(
  fields: HTMLFieldSetElement,
  roster: readonly { id: string; name: string }[],
  checked: readonly string[],
): void {
  const chips = roster.map(({ id, name }) => {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "algos";
    input.value = id;
    input.checked = checked.includes(id);
    const label = document.createElement("label");
    label.append(input, ` ${name}`);
    return label;
  });
  fields.querySelector(".lineup")?.replaceChildren(...chips);
}

function chips(fields: HTMLFieldSetElement): HTMLInputElement[] {
  return [...fields.querySelectorAll<HTMLInputElement>('input[name="algos"]')];
}

/** Blocks submitting a lineup that is too small or too big, with a message on its first chip. */
function checkLineups(): void {
  for (const [fields, roster] of [
    [sortFields, SORTS],
    [pathFields, PATHFINDERS],
  ] as const) {
    const inputs = chips(fields);
    const ids = inputs.filter((input) => input.checked).map((input) => input.value);
    inputs[0]?.setCustomValidity(
      isLineup(roster, ids) ? "" : `Pick ${MIN_LANES} to ${MAX_LANES} algorithms`,
    );
  }
}

function loadRace(): void {
  const mode = selectedMode();
  const data = new FormData(setup);
  race = mode.load(data);
  raceQuery = formatRaceLink(mode === pathMode ? "path" : "sort", data);
  race.controller.setRate(Number(speed.value));
  canvas.setAttribute("aria-label", race.label);
  canvas.dataset.mode = mode === pathMode ? "path" : "sort";
  canvas.style.setProperty("--lanes", String(race.results.length));
  rankingList.replaceChildren();
}

/** Fills the form from the page's link. A missing or invalid link leaves it as it is. */
function applyLink(): void {
  const link = parseRaceLink(location.search);
  if (!link) return;
  find<HTMLInputElement>(`input[name="mode"][value="${link.mode}"]`).checked = true;
  for (const [name, value] of Object.entries(link.fields)) {
    const field = setup.elements.namedItem(name);
    if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) {
      field.value = value;
    }
  }
  for (const input of chips(link.mode === "path" ? pathFields : sortFields)) {
    input.checked = link.algos.includes(input.value);
  }
}

/** Puts the loaded race in the address bar, without adding a history entry. */
function showLink(): void {
  history.replaceState(null, "", `${location.pathname}?${raceQuery}`);
}

let copyReset: number | undefined;

/** Feedback goes on the button, since `frame()` overwrites the status every frame. */
async function copyLink(): Promise<void> {
  showLink();
  let label = "Link copied";
  try {
    // `navigator.clipboard` is missing outside HTTPS and localhost.
    await navigator.clipboard.writeText(location.href);
  } catch {
    label = "Copy from address bar";
  }
  copyButton.textContent = label;
  window.clearTimeout(copyReset);
  copyReset = window.setTimeout(() => {
    copyButton.textContent = "Copy link";
  }, COPY_FEEDBACK_MS);
}

function part(className: string, text: string): HTMLSpanElement {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

/** A podium row per contestant. Its bar's length is its ticks against the slowest's. */
function showRanking(): void {
  const slowest = Math.max(...race.results.map((result) => result.ticks), 1);
  const items = race.results.map(({ place, lane, name, ticks, gap, detail }) => {
    const item = document.createElement("li");
    item.value = place;
    item.classList.toggle("winner", place === 1);
    item.style.setProperty("--lane", laneColor(lane));
    item.style.setProperty("--share", String(ticks / slowest));
    // The spaces keep the parts apart when the row is read out or copied.
    item.append(
      part("place", String(place)),
      " ",
      part("name", name),
      " ",
      part("ticks", `${ticks.toLocaleString()} ticks`),
      " ",
      part("gap", place === 1 ? "Winner" : `+${gap.toLocaleString()}`),
    );
    if (detail) item.append(" ", part("detail", detail));
    return item;
  });
  rankingList.replaceChildren(...items);
}

/** Matches the canvas's pixels to its size on screen, so it stays sharp. */
function fitCanvas(): { width: number; height: number } {
  const { clientWidth: width, clientHeight: height } = canvas;
  const ratio = window.devicePixelRatio || 1;
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  context?.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height };
}

/** Writes only on change, so screen readers aren't told the same thing every frame. */
function setText(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

let previousTime: number | undefined;

function frame(time: number): void {
  const elapsed = previousTime === undefined ? 0 : time - previousTime;
  previousTime = time;
  const step = Math.min(Math.max(elapsed, 0), MAX_FRAME_MS);

  const { controller } = race;
  if (context) race.frame(step, context, fitCanvas(), audio);

  setText(pauseButton, controller.playing ? "Pause" : "Play");
  pauseButton.disabled = controller.finished;
  skipButton.disabled = controller.finished;
  replayButton.disabled = !controller.canReplay;
  const replaying = controller.rate === REPLAY_RATE && Number(speed.value) !== REPLAY_RATE;
  setText(status, replaying ? "Instant replay" : "");
  if (!controller.finished) rankingList.replaceChildren();
  else if (rankingList.childElementCount === 0) showRanking();

  requestAnimationFrame(frame);
}

function togglePause(): void {
  unlockAudio();
  const { controller } = race;
  if (controller.playing) controller.pause();
  else controller.play();
}

setup.addEventListener("submit", (event) => {
  event.preventDefault();
  unlockAudio();
  loadRace();
  showLink();
  race.controller.play();
});

setup.addEventListener("change", checkLineups);

modeTabs.addEventListener("change", () => {
  showModeFields();
  // An invalid seed or size keeps the old race until the form is submitted.
  if (setup.reportValidity()) {
    loadRace();
    showLink();
  }
});

pauseButton.addEventListener("click", togglePause);

speed.addEventListener("change", () => race.controller.setRate(Number(speed.value)));

replayButton.addEventListener("click", () => {
  unlockAudio();
  race.controller.instantReplay();
});

skipButton.addEventListener("click", () => race.controller.skipToEnd());

muteButton.addEventListener("click", () => {
  muted = !muted;
  muteButton.setAttribute("aria-pressed", String(muted));
  unlockAudio();
  audio?.setMuted(muted);
});

copyButton.addEventListener("click", copyLink);

// Space toggles pause everywhere except in form fields. A focused button would otherwise
// also be clicked by it, on key down or key up depending on the browser.
const isPauseKey = (event: KeyboardEvent) =>
  event.code === "Space" &&
  !(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement);

window.addEventListener("keydown", (event) => {
  if (!isPauseKey(event)) return;
  event.preventDefault();
  if (!event.repeat) togglePause();
});

window.addEventListener("keyup", (event) => {
  if (isPauseKey(event)) event.preventDefault();
});

// The browser may restore the selected mode on reload.
addChips(sortFields, SORTS, DEFAULT_LINEUP.sort);
addChips(pathFields, PATHFINDERS, DEFAULT_LINEUP.path);
applyLink();
checkLineups();
showModeFields();
loadRace();
requestAnimationFrame(frame);

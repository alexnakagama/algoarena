import { createSortAudio, type SortAudio } from "./audio/sort-audio";
import type { InputShape } from "./race/input";
import { RaceController, REPLAY_RATE } from "./race/race-controller";
import { createSortRace, type SortRace } from "./race/sort-race";
import { drawSortLanes } from "./render/sort-lanes";
import "./style.css";

/** A longer gap than this, such as a hidden tab, pauses the race's clock instead of jumping it. */
const MAX_FRAME_MS = 100;

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector} element`);
  return element;
}

const setup = find<HTMLFormElement>("#setup");
const pauseButton = find<HTMLButtonElement>("#pause");
const speed = find<HTMLSelectElement>("#speed");
const replayButton = find<HTMLButtonElement>("#replay");
const skipButton = find<HTMLButtonElement>("#skip");
const muteButton = find<HTMLButtonElement>("#mute");
const status = find<HTMLElement>("#status");
const canvas = find<HTMLCanvasElement>("#track");
const rankingList = find<HTMLOListElement>("#ranking");

const context = canvas.getContext("2d");
if (!context) throw new Error("Canvas 2D is not available");

let race: SortRace;
let controller: RaceController;
let audio: SortAudio | undefined;
let muted = false;

/** Sound may only start from a click or key press, so every control calls this. */
function unlockAudio(): void {
  if (!audio) {
    audio = createSortAudio();
    audio.setMuted(muted);
  }
  audio.resume();
}

function loadRace(): void {
  const data = new FormData(setup);
  race = createSortRace({
    seed: Number(data.get("seed")),
    size: Number(data.get("size")),
    shape: data.get("shape") as InputShape,
  });
  controller = new RaceController(race);
  controller.setRate(Number(speed.value));
  rankingList.replaceChildren();
}

function showRanking(): void {
  const items = race.ranking.map(({ id, place }) => {
    const lane = race.lanes.find((candidate) => candidate.id === id);
    const item = document.createElement("li");
    item.value = place;
    item.textContent = `${lane?.name}: ${lane?.trace.cost.toLocaleString()} ticks`;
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
  const lanes = controller.advance(Math.min(Math.max(elapsed, 0), MAX_FRAME_MS));

  if (context) drawSortLanes(context, fitCanvas(), lanes);
  lanes.forEach((lane, index) => {
    audio?.play(index, lane.newEvents, lane.values);
  });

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
  if (controller.playing) controller.pause();
  else controller.play();
}

setup.addEventListener("submit", (event) => {
  event.preventDefault();
  unlockAudio();
  loadRace();
  controller.play();
});

pauseButton.addEventListener("click", togglePause);

speed.addEventListener("change", () => controller.setRate(Number(speed.value)));

replayButton.addEventListener("click", () => {
  unlockAudio();
  controller.instantReplay();
});

skipButton.addEventListener("click", () => controller.skipToEnd());

muteButton.addEventListener("click", () => {
  muted = !muted;
  muteButton.setAttribute("aria-pressed", String(muted));
  unlockAudio();
  audio?.setMuted(muted);
});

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

loadRace();
requestAnimationFrame(frame);

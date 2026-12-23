/** Canvas colors and lane spacing, shared by both renderers. */
const LANE_COLORS = ["#4cc9f0", "#a78bfa", "#4ade80", "#f472b6"] as const;

/** One color per lane position, in both modes. */
export function laneColor(index: number): string {
  return LANE_COLORS[index % LANE_COLORS.length] ?? LANE_COLORS[0];
}

/** Highlight colors stay clear of the lane colors. */
export const THEME = {
  panel: "#141826",
  label: "#e8eaf0",
  muted: "#8b93a7",
  open: "#222839",
  wall: "#5b6378",
  mud: "#5a3f28",
  compare: "#ffffff",
  write: "#facc15",
  route: "#facc15",
  start: "#e8eaf0",
  goal: "#ff4d5e",
};

export const LABEL_HEIGHT = 22;
export const PADDING = 6;
export const LANE_GAP = 8;

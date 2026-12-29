// One colour per note name, C to B. White text on them has a contrast of at least 4.5.
import { staffStep } from "../../core/score/index.ts";

const COLOURS = ["#b3261e", "#9a5b00", "#3f7d20", "#0f6f8c", "#5b3fa8", "#a3266f", "#475569"];

export const colourOf = (key: number): string => COLOURS[staffStep(key) % 7]!;

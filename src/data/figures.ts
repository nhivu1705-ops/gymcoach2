import type { FigureParams } from "@/lib/library/figure";
import { EXTRA_FIGURES } from "./figures-extra";

// Hai pha minh họa cho từng bài: "up" là pha đầu, "down" là pha hạ xuống / gập.
// Đây là minh họa tư thế gần đúng, không phải số đo thực tế.
const BASE_FIGURES: Record<string, { up: FigureParams; down: FigureParams }> = {
  squat: { up: { torso: 0, thigh: 180, shank: 180, upperArm: 100, forearm: 90 }, down: { torso: 30, thigh: 125, shank: 205, upperArm: 100, forearm: 90 } },
  pushup: { up: { torso: 90, thigh: 270, shank: 270, upperArm: 180, forearm: 180 }, down: { torso: 90, thigh: 270, shank: 270, upperArm: 145, forearm: 200 } },
  lunge: { up: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 180 }, down: { torso: 5, thigh: 165, shank: 205, upperArm: 180, forearm: 180 } },
  "bicep-curl": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 180 }, down: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 60 } },
  "overhead-press": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 5, forearm: 5 }, down: { torso: 0, thigh: 180, shank: 180, upperArm: 150, forearm: 0 } },
  "lateral-raise": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 180 }, down: { torso: 0, thigh: 180, shank: 180, upperArm: 90, forearm: 90 } },
  "romanian-deadlift": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 180 }, down: { torso: 110, thigh: 175, shank: 190, upperArm: 180, forearm: 180 } },
  "donkey-kick": { up: { torso: 90, thigh: 180, shank: 270, upperArm: 180, forearm: 180 }, down: { torso: 90, thigh: 270, shank: 270, upperArm: 180, forearm: 180 } },
  "side-leg-raise": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 180 }, down: { torso: 0, thigh: 140, shank: 160, upperArm: 180, forearm: 180 } },
  "sumo-squat": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 100, forearm: 90 }, down: { torso: 25, thigh: 130, shank: 210, upperArm: 100, forearm: 90 } },
  "lying-leg-raise": { up: { torso: 270, thigh: 0, shank: 0, upperArm: 0, forearm: 0 }, down: { torso: 270, thigh: 90, shank: 90, upperArm: 0, forearm: 0 } },
  "high-knees": { up: { torso: 0, thigh: 90, shank: 180, upperArm: 160, forearm: 140 }, down: { torso: 0, thigh: 180, shank: 180, upperArm: 160, forearm: 140 } },
  "wall-sit": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 160, forearm: 160 }, down: { torso: 10, thigh: 90, shank: 180, upperArm: 160, forearm: 160 } },
  "glute-bridge": { up: { torso: -130, thigh: 60, shank: 180, upperArm: 270, forearm: 270 }, down: { torso: -90, thigh: 60, shank: 180, upperArm: 270, forearm: 270 } },
  "calf-raise": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 180 }, down: { torso: 0, thigh: 180, shank: 160, upperArm: 180, forearm: 180 } },
  plank: { up: { torso: 90, thigh: 270, shank: 270, upperArm: 180, forearm: 180 }, down: { torso: 85, thigh: 270, shank: 270, upperArm: 180, forearm: 180 } },
  crunch: { up: { torso: -40, thigh: 60, shank: 180, upperArm: 0, forearm: 0 }, down: { torso: -85, thigh: 60, shank: 180, upperArm: 270, forearm: 270 } },
  "mountain-climber": { up: { torso: 90, thigh: 270, shank: 270, upperArm: 180, forearm: 180 }, down: { torso: 90, thigh: 30, shank: 270, upperArm: 180, forearm: 180 } },
  "jumping-jack": { up: { torso: 0, thigh: 180, shank: 180, upperArm: 170, forearm: 175 }, down: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 180 } },
  burpee: { up: { torso: 0, thigh: 180, shank: 180, upperArm: 180, forearm: 180 }, down: { torso: 70, thigh: 120, shank: 250, upperArm: 150, forearm: 180 } },
  superman: { up: { torso: 88, thigh: 275, shank: 275, upperArm: 265, forearm: 265 }, down: { torso: 90, thigh: 270, shank: 270, upperArm: 230, forearm: 230 } },
  "dumbbell-row": { up: { torso: 60, thigh: 180, shank: 180, upperArm: 180, forearm: 180 }, down: { torso: 60, thigh: 180, shank: 180, upperArm: 240, forearm: 270 } },
  "dumbbell-floor-press": { up: { torso: -90, thigh: 90, shank: 90, upperArm: 0, forearm: 0 }, down: { torso: -90, thigh: 90, shank: 90, upperArm: 90, forearm: 90 } },
  "pike-pushup": { up: { torso: -120, thigh: 270, shank: 270, upperArm: 180, forearm: 180 }, down: { torso: -150, thigh: 270, shank: 270, upperArm: 180, forearm: 200 } },
};

/** Minh họa đầy đủ: bài AI và bài mở rộng. */
export const FIGURES: Record<string, { up: FigureParams; down: FigureParams }> = { ...BASE_FIGURES, ...EXTRA_FIGURES };

export type LearnGestureState =
  | "idle"
  | "tracking"
  | "swipe_left"
  | "swipe_right"
  | "image_focus"
  | "opening_website"
  | "cooldown";

export interface LearnTelemetry {
  handsDetected: number;
  activeState: LearnGestureState;
  detectedGesture: "none" | "one_finger" | "two_fingers" | "five_fingers";
  confidence: number;
  cursorX: number;
  cursorY: number;
}

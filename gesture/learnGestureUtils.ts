import { type NormalizedLandmark } from "@mediapipe/tasks-vision";

// Finger tip and joint indices
const TIPS = [4, 8, 12, 16, 20]; // Thumb, Index, Middle, Ring, Pinky
const MCPS = [2, 5, 9, 13, 17];
const PIPS = [3, 6, 10, 14, 18];

/**
 * Classifies the active hand gesture by counting extended fingers.
 */
export function classifyFingers(landmarks: NormalizedLandmark[]): "none" | "one_finger" | "two_fingers" | "five_fingers" {
  // Check index, middle, ring, pinky extension
  const indexExtended = landmarks[8].y < landmarks[6].y && landmarks[8].y < landmarks[5].y;
  const middleExtended = landmarks[12].y < landmarks[10].y && landmarks[12].y < landmarks[9].y;
  const ringExtended = landmarks[16].y < landmarks[14].y && landmarks[16].y < landmarks[13].y;
  const pinkyExtended = landmarks[20].y < landmarks[18].y && landmarks[20].y < landmarks[17].y;
  
  // Thumb extension (check horizontal offset from base)
  const thumbExtended = Math.abs(landmarks[4].x - landmarks[2].x) > 0.05 && landmarks[4].y < landmarks[2].y;

  // 5 Fingers (Open Palm)
  if (indexExtended && middleExtended && ringExtended && pinkyExtended && thumbExtended) {
    return "five_fingers";
  }

  // 2 Fingers (Index + Middle extended, others folded)
  if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
    return "two_fingers";
  }

  // 1 Finger (Index extended, others folded)
  if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
    return "one_finger";
  }

  return "none";
}

/**
 * Simple Exponential Moving Average filter for smoothing coordinates
 */
export function exponentialFilter(current: number, target: number, alpha: number): number {
  return current + alpha * (target - current);
}

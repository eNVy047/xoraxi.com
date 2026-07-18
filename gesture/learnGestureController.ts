import {
  FilesetResolver,
  HandLandmarker,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";

const WASM_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export interface LearnGestureCallbacks {
  onSwipeLeft(): void;
  onSwipeRight(): void;
  onStatus(hands: number, trackingActive: boolean): void;
}

export class LearnGestureController {
  private video: HTMLVideoElement;
  private callbacks: LearnGestureCallbacks;
  private landmarker: HandLandmarker | null = null;
  private stream: MediaStream | null = null;
  private rafId = 0;
  private running = false;
  private lastVideoTime = -1;

  // Swiping velocity variables
  private prevPalmX: number | null = null;
  private lastSwipeTime = 0;
  private cooldown = 1000; // 1 second swipe cooldown

  constructor(video: HTMLVideoElement, callbacks: LearnGestureCallbacks) {
    this.video = video;
    this.callbacks = callbacks;
  }

  async start(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 320, height: 240, facingMode: "user" },
      audio: false,
    });
    this.video.srcObject = this.stream;
    await this.video.play();

    const fileset = await FilesetResolver.forVisionTasks(WASM_CDN);
    const options = {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" as const },
      runningMode: "VIDEO" as const,
      numHands: 1,
      minHandDetectionConfidence: 0.6,
      minHandPresenceConfidence: 0.6,
      minTrackingConfidence: 0.6,
    };

    try {
      this.landmarker = await HandLandmarker.createFromOptions(fileset, options);
    } catch {
      // Fallback to CPU delegate
      this.landmarker = await HandLandmarker.createFromOptions(fileset, {
        ...options,
        baseOptions: { ...options.baseOptions, delegate: "CPU" as const },
      });
    }

    this.running = true;
    this.loop();
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.landmarker?.close();
    this.landmarker = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.video.srcObject = null;
    this.prevPalmX = null;
    this.callbacks.onStatus(0, false);
  }

  private loop = () => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);

    if (!this.landmarker || this.video.readyState < 2) return;
    if (this.video.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = this.video.currentTime;

    const result = this.landmarker.detectForVideo(this.video, performance.now());
    this.processGestures(result.landmarks);
  };

  private processGestures(landmarks: NormalizedLandmark[][]): void {
    const handsCount = landmarks.length;
    this.callbacks.onStatus(handsCount, handsCount > 0);

    if (handsCount === 0) {
      this.prevPalmX = null;
      return;
    }

    const lm = landmarks[0];
    const palmCenter = lm[9]; // Middle MCP as proxy for palm center
    const currentPalmX = 1 - palmCenter.x; // Mirrored

    const now = Date.now();
    if (this.prevPalmX !== null && now - this.lastSwipeTime > this.cooldown) {
      const deltaX = currentPalmX - this.prevPalmX;
      const velocity = deltaX * 100; // raw speed metric

      if (velocity > 12) {
        // Swipe right (finger movement pointing left to right) -> previous project
        this.callbacks.onSwipeRight();
        this.lastSwipeTime = now;
      } else if (velocity < -12) {
        // Swipe left (finger movement pointing right to left) -> next project
        this.callbacks.onSwipeLeft();
        this.lastSwipeTime = now;
      }
    }

    this.prevPalmX = currentPalmX;
  }
}

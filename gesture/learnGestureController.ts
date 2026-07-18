import {
  FilesetResolver,
  HandLandmarker,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import { type LearnGestureState, type LearnTelemetry } from "./learnGestureState";
import { classifyFingers, exponentialFilter } from "./learnGestureUtils";

const WASM_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export interface LearnControllerCallbacks {
  onSwipeLeft(): void;
  onSwipeRight(): void;
  onImageFocusToggle(focus: boolean): void;
  onOpenWebsite(): void;
  onTelemetry(telemetry: LearnTelemetry): void;
}

export class LearnGestureController {
  private video: HTMLVideoElement;
  private overlay: HTMLCanvasElement;
  private callbacks: LearnControllerCallbacks;
  private landmarker: HandLandmarker | null = null;
  private stream: MediaStream | null = null;
  
  private rafId = 0;
  private running = false;
  private lastVideoTime = -1;

  // State Machine Variables
  private state: LearnGestureState = "idle";
  private prevPalmX: number | null = null;
  private stateTimer = 0;
  private currentCursorX = 0.5;
  private currentCursorY = 0.5;

  // Hysteresis counts to prevent noisy state toggles
  private twoFingerCount = 0;
  private fiveFingerCount = 0;
  private isCurrentlyExpanded = false;
  private oneFingerTriggered = false;

  constructor(video: HTMLVideoElement, overlay: HTMLCanvasElement, callbacks: LearnControllerCallbacks) {
    this.video = video;
    this.overlay = overlay;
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
    this.state = "idle";
    const ctx = this.overlay.getContext("2d");
    ctx?.clearRect(0, 0, this.overlay.width, this.overlay.height);
    this.emitTelemetry("none", 0, 0.5, 0.5);
  }

  private loop = () => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);

    if (!this.landmarker || this.video.readyState < 2) return;
    if (this.video.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = this.video.currentTime;

    const result = this.landmarker.detectForVideo(this.video, performance.now());
    this.processFrame(result.landmarks);
  };

  private processFrame(landmarks: NormalizedLandmark[][]): void {
    const handsCount = landmarks.length;
    const confidence = handsCount > 0 ? 0.95 : 0;

    // Cooldown management
    if (this.state === "cooldown" && Date.now() > this.stateTimer) {
      this.state = "tracking";
    }

    const ctx = this.overlay.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, this.overlay.width, this.overlay.height);
    }

    if (handsCount === 0) {
      if (this.state !== "cooldown" && this.state !== "opening_website") {
        this.state = "idle";
      }
      this.prevPalmX = null;
      this.emitTelemetry("none", confidence, this.currentCursorX, this.currentCursorY);
      return;
    }

    // Set status to tracking if not in cooldown
    if (this.state === "idle") {
      this.state = "tracking";
    }

    const lm = landmarks[0];
    const indexTip = lm[8];
    const targetCursorX = 1 - indexTip.x; // Mirror
    const targetCursorY = indexTip.y;

    // Interpolation & smoothing filters
    this.currentCursorX = exponentialFilter(this.currentCursorX, targetCursorX, 0.25);
    this.currentCursorY = exponentialFilter(this.currentCursorY, targetCursorY, 0.25);

    const gesture = classifyFingers(lm);

    // One finger: Swipe left/right recognition
    if (gesture === "one_finger") {
      const currentPalmX = 1 - lm[9].x; // Mirrored Middle MCP
      if (this.prevPalmX !== null && this.state === "tracking") {
        const deltaX = currentPalmX - this.prevPalmX;
        const speed = deltaX * 100;

        if (speed > 10) {
          // Swipe Right -> Previous slide
          this.state = "swipe_right";
          this.callbacks.onSwipeRight();
          this.triggerCooldown(1000); // 1s transition cooldown
        } else if (speed < -10) {
          // Swipe Left -> Next slide
          this.state = "swipe_left";
          this.callbacks.onSwipeLeft();
          this.triggerCooldown(1000);
        }
      }
      this.prevPalmX = currentPalmX;
    } else {
      this.prevPalmX = null;
    }

    // Two fingers: Toggle Expanded Focus mode
    if (gesture === "two_fingers" && this.state === "tracking") {
      this.twoFingerCount++;
      if (this.twoFingerCount > 15) {
        this.state = "image_focus";
        this.isCurrentlyExpanded = !this.isCurrentlyExpanded;
        this.callbacks.onImageFocusToggle(this.isCurrentlyExpanded);
        this.triggerCooldown(1500);
        this.twoFingerCount = 0;
      }
    } else {
      this.twoFingerCount = Math.max(0, this.twoFingerCount - 1);
    }

    // Five fingers: Open website trigger
    if (gesture === "five_fingers" && this.state === "tracking") {
      this.fiveFingerCount++;
      if (this.fiveFingerCount > 25) {
        this.state = "opening_website";
        this.callbacks.onOpenWebsite();
        this.triggerCooldown(3500); // 3.5s cooldown
        this.fiveFingerCount = 0;
      }
    } else {
      this.fiveFingerCount = Math.max(0, this.fiveFingerCount - 1);
    }

    // Draw hand skeleton landmarks overlay on the PIP preview canvas
    if (ctx) {
      const { width, height } = this.overlay;
      
      // Draw wrist connection lines
      ctx.strokeStyle = "rgba(255, 100, 30, 0.4)";
      ctx.lineWidth = 1.5;
      
      // Render simple connection skeleton between joints
      const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
        [0, 5], [5, 6], [6, 7], [7, 8], // Index
        [5, 9], [9, 10], [10, 11], [11, 12], // Middle
        [9, 13], [13, 14], [14, 15], [15, 16], // Ring
        [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
        [0, 17] // Palm base connection
      ];

      ctx.beginPath();
      for (const [a, b] of connections) {
        const ptA = lm[a];
        const ptB = lm[b];
        ctx.moveTo((1 - ptA.x) * width, ptA.y * height);
        ctx.lineTo((1 - ptB.x) * width, ptB.y * height);
      }
      ctx.stroke();

      // Render joint dots (highlighting index fingertip)
      for (let i = 0; i < lm.length; i++) {
        const pt = lm[i];
        const cx = (1 - pt.x) * width;
        const cy = pt.y * height;
        ctx.beginPath();
        if (i === 8) {
          // Index fingertip tracking indicator dot
          ctx.arc(cx, cy, 5, 0, 2 * Math.PI);
          ctx.fillStyle = "#ff641e";
        } else {
          ctx.arc(cx, cy, 2, 0, 2 * Math.PI);
          ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        }
        ctx.fill();
      }
    }

    this.emitTelemetry(gesture, confidence, this.currentCursorX, this.currentCursorY);
  }

  private triggerCooldown(ms: number) {
    this.state = "cooldown";
    this.stateTimer = Date.now() + ms;
  }

  private emitTelemetry(gesture: LearnTelemetry["detectedGesture"], confidence: number, cx: number, cy: number) {
    this.callbacks.onTelemetry({
      handsDetected: confidence > 0 ? 1 : 0,
      activeState: this.state,
      detectedGesture: gesture,
      confidence,
      cursorX: cx,
      cursorY: cy,
    });
  }
}

import { create } from 'zustand';

export type WebcamPermission = 'prompt' | 'granted' | 'denied';
export type CameraStatus = 'disconnected' | 'connecting' | 'active' | 'error';
export type ActiveGesture = 'open' | 'pinch' | 'fist' | 'swipe_left' | 'swipe_right' | 'none';

interface GestureState {
  gestureEnabled: boolean;
  gesturePaused: boolean;
  webcamPermission: WebcamPermission;
  cameraStatus: CameraStatus;
  cursorPos: { x: number; y: number };
  activeGesture: ActiveGesture;
  objectRotation: { x: number; y: number };
  objectZoom: number;

  setGestureEnabled: (enabled: boolean) => void;
  setGesturePaused: (paused: boolean) => void;
  setWebcamPermission: (permission: WebcamPermission) => void;
  setCameraStatus: (status: CameraStatus) => void;
  setCursorPos: (pos: { x: number; y: number }) => void;
  setActiveGesture: (gesture: ActiveGesture) => void;
  setObjectRotation: (rotation: { x: number; y: number }) => void;
  setObjectZoom: (zoom: number) => void;
  resetGestureState: () => void;
}

export const useGestureStore = create<GestureState>((set) => ({
  gestureEnabled: false,
  gesturePaused: false,
  webcamPermission: 'prompt',
  cameraStatus: 'disconnected',
  cursorPos: { x: 0, y: 0 },
  activeGesture: 'none',
  objectRotation: { x: 0, y: 0 },
  objectZoom: 1.0,

  setGestureEnabled: (gestureEnabled) => set({ gestureEnabled }),
  setGesturePaused: (gesturePaused) => set({ gesturePaused }),
  setWebcamPermission: (webcamPermission) => set({ webcamPermission }),
  setCameraStatus: (cameraStatus) => set({ cameraStatus }),
  setCursorPos: (cursorPos) => set({ cursorPos }),
  setActiveGesture: (activeGesture) => set({ activeGesture }),
  setObjectRotation: (objectRotation) => set({ objectRotation }),
  setObjectZoom: (objectZoom) => set({ objectZoom }),
  resetGestureState: () => set({
    gestureEnabled: false,
    gesturePaused: false,
    cameraStatus: 'disconnected',
    cursorPos: { x: 0, y: 0 },
    activeGesture: 'none',
    objectRotation: { x: 0, y: 0 },
    objectZoom: 1.0,
  }),
}));

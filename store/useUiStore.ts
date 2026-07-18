import { create } from 'zustand';

export type PerformanceMode = 'high' | 'medium' | 'low';

export interface SlideDetails {
  title: string;
  subtitle: string;
  desc: string;
  rightTitle: string;
  rightDesc: string;
}

export const SLIDES_DATA: SlideDetails[] = [
  {
    subtitle: "IMPROVE",
    title: "Focus",
    desc: "Staying focused helps you get more done in less time.",
    rightTitle: "TRACK RESULTS",
    rightDesc: "We all have areas of life that are important to us, but that we aren't measuring."
  },
  {
    subtitle: "QUANTIFY",
    title: "Metrics",
    desc: "Understand your cognitive baseline through passive indicators.",
    rightTitle: "REAL-TIME INPUT",
    rightDesc: "Continuous integration of hand posture parameters mapping focus levels."
  },
  {
    subtitle: "RESTORE",
    title: "Flow",
    desc: "Dynamic feedback loops adjust ambient environments to prevent mental fatigue.",
    rightTitle: "COGNITIVE STACK",
    rightDesc: "Automated state transition thresholds adjusted based on neural signals."
  },
  {
    subtitle: "SYNTHESIZE",
    title: "Context",
    desc: "Connect sparse datasets into a singular high-dimensional workspace.",
    rightTitle: "DIMENSIONALITY",
    rightDesc: "Abstract vectors mapped dynamically to local application nodes."
  },
  {
    subtitle: "ACCELERATE",
    title: "Output",
    desc: "Leverage natural hand gesture pathways to speed up complex operations.",
    rightTitle: "ZERO FRICTION",
    rightDesc: "Natural interfaces bypass keypress limits and drag latency bottlenecks."
  },
  {
    subtitle: "XORAXI",
    title: "Quantum",
    desc: "The final frontier of human-computer synthesis is zero-latency control.",
    rightTitle: "FUTURE PROTOCOL",
    rightDesc: "A singular unified dashboard built for spatial computing paradigms."
  }
];

interface UiState {
  activeSlide: number; // 0 to 5 (mapped to 1/6 to 6/6 UI)
  loadingState: 'idle' | 'preloading' | 'ready';
  hoveredElement: string | null;
  clickedElement: string | null;
  performanceMode: PerformanceMode;
  viewportSize: { width: number; height: number };
  setActiveSlide: (index: number) => void;
  nextSlide: () => void;
  prevSlide: () => void;
  setLoadingState: (state: 'idle' | 'preloading' | 'ready') => void;
  setHoveredElement: (id: string | null) => void;
  setClickedElement: (id: string | null) => void;
  setPerformanceMode: (mode: PerformanceMode) => void;
  setViewportSize: (size: { width: number; height: number }) => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeSlide: 0,
  loadingState: 'idle',
  hoveredElement: null,
  clickedElement: null,
  performanceMode: 'high',
  viewportSize: { width: 1200, height: 800 },
  setActiveSlide: (index) => set({ activeSlide: (index + 6) % 6 }),
  nextSlide: () => set((state) => ({ activeSlide: (state.activeSlide + 1) % 6 })),
  prevSlide: () => set((state) => ({ activeSlide: (state.activeSlide - 1 + 6) % 6 })),
  setLoadingState: (loadingState) => set({ loadingState }),
  setHoveredElement: (hoveredElement) => set({ hoveredElement }),
  setClickedElement: (clickedElement) => set({ clickedElement }),
  setPerformanceMode: (performanceMode) => set({ performanceMode }),
  setViewportSize: (viewportSize) => set({ viewportSize }),
}));

# XORAXI

A premium, interactive 3D landing page and project showcase website integrating real-time WebGL rendering, custom post-processing shaders, and low-latency webcam-based hand gesture controls. Built with **Next.js 16 (App Router)** and **Three.js**.

## 🌟 Features

### 🌌 Interactive 3D Background Workspace
- **Custom WebGL Scene (`orbScene.ts`)**: Rendered using vanilla Three.js for optimal performance.
- **Concentric Spherical Wireframes**: Math-driven orbit systems drawing data node vectors.
- **Premium Shader Passes**: UnrealBloomPass, Chromatic Aberration, and custom vignette overlays combining grid lines and film grain noise.
- **Responsive Camera Bounds**: Automatically scales dimensions and zooms based on viewport aspect ratios.

### 🖐 Space Gesture Tracking Engine
- **MediaPipe Tasks Vision**: Integrated landmarks detection engine using low-latency WebGL delegate pipelines.
- **Home Page Gestures**:
  - Drag and rotate the background 3D coordinate orb directly using palm movements.
- **Projects/Learn Page Gestures (`learnGestureController.ts`)**:
  - **1 Finger (Index Out)**: Moves to the next project slide sequentially with a state latch to prevent skips.
  - **2 Fingers (Index+Middle)**: Toggles a premium, fullscreen glassmorphic gallery image viewer.
  - **5 Fingers (Open Palm)**: Triggers a redirect modal warning and opens the project's website link in a new browser tab.
- **Skeleton Tracking PIP HUD**: Displays live mirrored video stream and overlay lines showcasing joint bones in the bottom-right corner.

### 🎨 Visual Identity & Layout
- **Strict UI Consistency**: Zero Cumulative Layout Shift (CLS) when toggling webcam controls.
- **Futuristic Aesthetics**: Custom sloped sci-fi polygon button cuts, dark `#050505` backdrops, neon accent orange glows (`#ff641e`), and glassmorphism.
- **Top Navigation Menu**: Glass menu panel containing a slide-in Hand Gesture Tutorial guide.

---

## 🛠 Tech Stack

- **Framework**: Next.js 16.2 (App Router)
- **Styling**: Tailwind CSS v4, PostCSS
- **3D Graphics**: Three.js, Custom GLSL Shaders
- **Computer Vision**: `@mediapipe/tasks-vision`
- **Animations**: Framer Motion, GSAP
- **State Management**: Zustand
- **Smooth Scroll**: Lenis Scroll

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.x
- npm / yarn / pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/eNVy047/xoraxi.com.git
   cd xoraxi.com
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. Compile production build:
   ```bash
   npm run build
   ```

---

## 📂 Project Architecture

```
app/
├── learn/
│   └── page.tsx         # Redesigned projects keynote slider
├── page.tsx             # Futuristic landing layout
├── layout.tsx           # Global configurations and font preloading
├── globals.css          # Core design system tokens and noise overlays
components/
├── background/
│   └── FuturisticBg.tsx # Background canvas host and MediaPipe hook
├── hero/
│   ├── TitleSection.tsx # Slanted CTA buttons and title transitions
│   └── InfoPanel.tsx    # Technical parameters sidebar
└── ui/
    ├── Button.tsx       # Interactive accessible buttons
    └── GlassPanel.tsx   # Glass backdrop components
data/
└── projects.json        # Centralized projects showcase dataset
gesture/
├── learnGestureController.ts # Standalone 1/2/5-finger vision controller
├── learnGestureState.ts      # Telemetry state models
└── learnGestureUtils.ts      # Joint classifiers and EMA filters
lib/
├── handTracker.ts       # Global hand tracking coordinate manager
└── orbScene.ts          # Vanilla Three.js bloom scene builder
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

© 2026 XORAXI SYSTEMS CORPORATION. ALL RIGHTS RESERVED.

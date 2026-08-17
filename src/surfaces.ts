import type { SurfaceProfile } from "./types";

export const surfaces: SurfaceProfile[] = [
  {
    id: "mobile-portrait",
    name: "Mobile Portrait",

    width: 320,
    height: 480,

    safeArea: {
      top: 16,
      right: 16,
      bottom: 16,
      left: 16,
    },

    minTapTarget: 44,
  },

  {
    id: "mobile-landscape",
    name: "Mobile Landscape",

    width: 480,
    height: 320,

    safeArea: {
      top: 16,
      right: 16,
      bottom: 16,
      left: 16,
    },

    minTapTarget: 44,
  },

  {
    id: "broadcast",
    name: "Broadcast Lower Third",

    width: 1920,
    height: 250,

    safeArea: {
      top: 20,
      right: 40,
      bottom: 20,
      left: 40,
    },

    minTextSize: 32,
    viewingDistance: "far",
  },

  {
    id: "square-kiosk",
    name: "Square Kiosk",

    width: 1080,
    height: 1080,

    safeArea: {
      top: 40,
      right: 40,
      bottom: 40,
      left: 40,
    },

    minTapTarget: 60,
    touchOnly: true,
  },
];
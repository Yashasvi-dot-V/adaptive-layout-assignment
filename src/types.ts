export type ElementType = "text" | "image" | "button";

export type ElementRole =
  | "primary"
  | "hero"
  | "action"
  | "branding"
  | "secondary";

export interface AdElement {
  id: string;
  type: ElementType;
  role: ElementRole;
  priority: number;

  content?: string;
  minWidth?: number;
  minHeight?: number;
}

export interface AdSpec {
  elements: AdElement[];
}

export interface SurfaceProfile {
  id: string;
  name: string;

  width: number;
  height: number;

  safeArea: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };

  minTapTarget?: number;
  minTextSize?: number;

  touchOnly?: boolean;
  viewingDistance?: "near" | "far";
}

export interface ResolvedElement {
  id: string;
  type: ElementType;
  role: ElementRole;

  x: number;
  y: number;
  width: number;
  height: number;

  visible: boolean;

  fontSize?: number;
  content?: string;
}

export type ResolvedLayout = {
  surfaceId: string;
  width: number;
  height: number;
  layoutMode: "vertical" | "horizontal" | "grid";
  elements: ResolvedElement[];
};
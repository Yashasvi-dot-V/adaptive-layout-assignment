import type {
  AdSpec,
  SurfaceProfile,
  ResolvedElement,
  ResolvedLayout,
} from "./types";

export function resolveLayout(
  adSpec: AdSpec,
  surface: SurfaceProfile
): ResolvedLayout {
  const availableWidth =
    surface.width -
    surface.safeArea.left -
    surface.safeArea.right;

  const availableHeight =
    surface.height -
    surface.safeArea.top -
    surface.safeArea.bottom;

  const aspectRatio =
    availableWidth / availableHeight;

  let layoutMode: "vertical" | "horizontal" | "grid";

  if (aspectRatio < 0.8) {
    layoutMode = "vertical";
  } else if (aspectRatio > 1.3) {
    layoutMode = "horizontal";
  } else {
    layoutMode = "grid";
  }

  const sortedElements = [...adSpec.elements].sort(
    (a, b) => a.priority - b.priority
  );

  const resolvedElements: ResolvedElement[] = [];

  if (layoutMode === "vertical") {
    resolveVertical(
      sortedElements,
      surface,
      availableWidth,
      availableHeight,
      resolvedElements
    );
  } else if (layoutMode === "horizontal") {
    resolveHorizontal(
      sortedElements,
      surface,
      availableWidth,
      availableHeight,
      resolvedElements
    );
  } else {
    resolveGrid(
      sortedElements,
      surface,
      availableWidth,
      availableHeight,
      resolvedElements
    );
  }

  // Final validation:
  // Make sure every element stays inside the safe area.
  const clampedElements = resolvedElements.map(
    (element) =>
      clampElementToSurface(element, surface)
  );

  // Resolve any remaining overlaps.
  const finalElements =
    resolveCollisions(clampedElements);

  return {
    surfaceId: surface.id,
    width: surface.width,
    height: surface.height,
    layoutMode,
    elements: finalElements,
  };
}


// ======================================================
// CLAMP ELEMENT TO SURFACE
// ======================================================

function clampElementToSurface(
  element: ResolvedElement,
  surface: SurfaceProfile
): ResolvedElement {
  const minX = surface.safeArea.left;
  const minY = surface.safeArea.top;

  const maxX =
    surface.width -
    surface.safeArea.right;

  const maxY =
    surface.height -
    surface.safeArea.bottom;

  let x = element.x;
  let y = element.y;
  let width = element.width;
  let height = element.height;

  // Completely outside the safe area.
  if (
    width <= 0 ||
    height <= 0 ||
    x >= maxX ||
    y >= maxY ||
    x + width <= minX ||
    y + height <= minY
  ) {
    return {
      ...element,
      visible: false,
      width: 0,
      height: 0,
    };
  }

  // Prevent negative coordinates.
  x = Math.max(x, minX);
  y = Math.max(y, minY);

  // Prevent right-side overflow.
  if (x + width > maxX) {
    width = maxX - x;
  }

  // Prevent bottom overflow.
  if (y + height > maxY) {
    height = maxY - y;
  }

  // Element became too small.
  if (width <= 0 || height <= 0) {
    return {
      ...element,
      visible: false,
      width: 0,
      height: 0,
    };
  }

  return {
    ...element,
    x,
    y,
    width,
    height,
    visible: true,
  };
}


// ======================================================
// COLLISION CHECK
// ======================================================

function rectanglesOverlap(
  a: ResolvedElement,
  b: ResolvedElement
): boolean {
  if (!a.visible || !b.visible) {
    return false;
  }

  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}


// ======================================================
// COLLISION RESOLUTION
// ======================================================

function resolveCollisions(
  elements: ResolvedElement[]
): ResolvedElement[] {
  const result: ResolvedElement[] = [];

  for (const element of elements) {
    let current = element;

    for (const previous of result) {
      if (!rectanglesOverlap(current, previous)) {
        continue;
      }

      /*
       * Lower-priority elements are moved down
       * when they collide with an element that
       * was already placed.
       */
      if (
        current.role === "action" ||
        current.role === "secondary" ||
        current.role === "branding"
      ) {
        current = {
          ...current,
          y:
            previous.y +
            previous.height +
            12,
        };
      }
    }

    result.push(current);
  }

  return result;
}


// ======================================================
// VERTICAL LAYOUT
// ======================================================

function resolveVertical(
  elements: AdSpec["elements"],
  surface: SurfaceProfile,
  availableWidth: number,
  availableHeight: number,
  result: ResolvedElement[]
): void {
  const gap = 12;

  let currentY = surface.safeArea.top;

  for (const element of elements) {
    let width = availableWidth;
    let height = 50;
    let fontSize = 24;

    if (element.role === "hero") {
      height = Math.min(
        availableHeight * 0.35,
        180
      );
    }

    if (element.role === "primary") {
      height = 70;
      fontSize = 28;
    }

    if (element.role === "action") {
      height = Math.max(
        surface.minTapTarget ?? 44,
        44
      );
      fontSize = 18;
    }

    if (element.role === "secondary") {
      height = 45;
      fontSize = 20;
    }

    if (element.role === "branding") {
      height = 35;
      fontSize = 16;
    }

    const remainingHeight =
      surface.height -
      surface.safeArea.bottom -
      currentY;

    if (height > remainingHeight) {
      result.push({
        id: element.id,
        type: element.type,
        role: element.role,
        x: surface.safeArea.left,
        y: currentY,
        width,
        height: 0,
        visible: false,
        fontSize,
        content: element.content,
      });

      continue;
    }

    result.push({
      id: element.id,
      type: element.type,
      role: element.role,
      x: surface.safeArea.left,
      y: currentY,
      width,
      height,
      visible: true,
      fontSize,
      content: element.content,
    });

    currentY += height + gap;
  }
}


// ======================================================
// HORIZONTAL LAYOUT
// ======================================================

function resolveHorizontal(
  elements: AdSpec["elements"],
  surface: SurfaceProfile,
  availableWidth: number,
  availableHeight: number,
  result: ResolvedElement[]
): void {
  const gap = 16;

  const columnWidth =
    (availableWidth - gap) / 2;

  const topRowHeight =
    Math.min(
      availableHeight * 0.48,
      170
    );

  const middleRowHeight =
    Math.min(
      availableHeight * 0.22,
      60
    );

  const bottomRowHeight =
    Math.min(
      availableHeight * 0.15,
      45
    );

  const leftX =
    surface.safeArea.left;

  const rightX =
    surface.safeArea.left +
    columnWidth +
    gap;

  const topY =
    surface.safeArea.top;

  const middleY =
    topY +
    topRowHeight +
    gap;

  const bottomY =
    middleY +
    middleRowHeight +
    gap;

  for (const element of elements) {
    let x = leftX;
    let y = topY;
    let width = columnWidth;
    let height = topRowHeight;

    let fontSize =
      surface.minTextSize ?? 20;

    if (element.role === "primary") {
      x = leftX;
      y = topY;
      width = columnWidth;
      height = topRowHeight;

      fontSize = Math.max(
        surface.minTextSize ?? 28,
        28
      );
    }

    else if (element.role === "hero") {
      x = rightX;
      y = topY;
      width = columnWidth;
      height = topRowHeight;

      fontSize = 18;
    }

    else if (element.role === "action") {
      x = leftX;
      y = middleY;
      width = columnWidth;

      height = Math.max(
        surface.minTapTarget ?? 44,
        Math.min(
          middleRowHeight,
          56
        )
      );

      fontSize = 18;
    }

    else if (element.role === "secondary") {
      x = rightX;
      y = middleY;
      width = columnWidth;
      height = middleRowHeight;

      fontSize = 20;
    }

    else if (element.role === "branding") {
      x = surface.safeArea.left;
      y = bottomY;
      width = availableWidth;
      height = bottomRowHeight;

      fontSize = 16;
    }

    const fits =
      x >= surface.safeArea.left &&
      y >= surface.safeArea.top &&
      x + width <=
        surface.width -
          surface.safeArea.right &&
      y + height <=
        surface.height -
          surface.safeArea.bottom;

    result.push({
      id: element.id,
      type: element.type,
      role: element.role,
      x,
      y,
      width: fits ? width : 0,
      height: fits ? height : 0,
      visible: fits,
      fontSize,
      content: element.content,
    });
  }
}


// ======================================================
// GRID LAYOUT
// ======================================================

function resolveGrid(
  elements: AdSpec["elements"],
  surface: SurfaceProfile,
  availableWidth: number,
  availableHeight: number,
  result: ResolvedElement[]
): void {
  const gap = 20;

  /*
   * Grid composition:
   *
   * ┌──────────────────────────────┐
   * │            HERO              │
   * │                              │
   * ├───────────────┬──────────────┤
   * │   HEADLINE    │    PRICE     │
   * ├───────────────┼──────────────┤
   * │      CTA      │    BRAND     │
   * └───────────────┴──────────────┘
   */

  const topHeight = Math.min(
    availableHeight * 0.42,
    420
  );

  const bottomHeight =
    availableHeight -
    topHeight -
    gap;

  const halfWidth =
    (availableWidth - gap) / 2;

  const hero = elements.find(
    (element) => element.role === "hero"
  );

  const primary = elements.find(
    (element) => element.role === "primary"
  );

  const action = elements.find(
    (element) => element.role === "action"
  );

  const secondary = elements.find(
    (element) => element.role === "secondary"
  );

  const branding = elements.find(
    (element) => element.role === "branding"
  );

  // HERO
  if (hero) {
    result.push({
      id: hero.id,
      type: hero.type,
      role: hero.role,
      x: surface.safeArea.left,
      y: surface.safeArea.top,
      width: availableWidth,
      height: topHeight,
      visible: true,
      fontSize: 22,
      content: hero.content,
    });
  }

  // PRIMARY
  if (primary) {
    result.push({
      id: primary.id,
      type: primary.type,
      role: primary.role,
      x: surface.safeArea.left,
      y:
        surface.safeArea.top +
        topHeight +
        gap,
      width: halfWidth,
      height: bottomHeight * 0.45,
      visible: true,
      fontSize: 30,
      content: primary.content,
    });
  }

  // SECONDARY / PRICE
  if (secondary) {
    result.push({
      id: secondary.id,
      type: secondary.type,
      role: secondary.role,
      x:
        surface.safeArea.left +
        halfWidth +
        gap,
      y:
        surface.safeArea.top +
        topHeight +
        gap,
      width: halfWidth,
      height: bottomHeight * 0.45,
      visible: true,
      fontSize: 24,
      content: secondary.content,
    });
  }

  // CTA
  if (action) {
    result.push({
      id: action.id,
      type: action.type,
      role: action.role,
      x: surface.safeArea.left,
      y:
        surface.safeArea.top +
        topHeight +
        gap +
        bottomHeight * 0.45 +
        gap,
      width: halfWidth,
      height: Math.min(
        surface.minTapTarget ?? 56,
        bottomHeight * 0.35
      ),
      visible: true,
      fontSize: 20,
      content: action.content,
    });
  }

  // BRANDING
  if (branding) {
    result.push({
      id: branding.id,
      type: branding.type,
      role: branding.role,
      x:
        surface.safeArea.left +
        halfWidth +
        gap,
      y:
        surface.safeArea.top +
        topHeight +
        gap +
        bottomHeight * 0.45 +
        gap,
      width: halfWidth,
      height: Math.min(
        50,
        bottomHeight * 0.35
      ),
      visible: true,
      fontSize: 18,
      content: branding.content,
    });
  }

  // Handle any unexpected elements safely.
  const handledIds = new Set(
    [
      hero,
      primary,
      action,
      secondary,
      branding,
    ]
      .filter(Boolean)
      .map(
        (element) => element!.id
      )
  );

  for (const element of elements) {
    if (handledIds.has(element.id)) {
      continue;
    }

    result.push({
      id: element.id,
      type: element.type,
      role: element.role,
      x: surface.safeArea.left,
      y: surface.safeArea.top,
      width: 0,
      height: 0,
      visible: false,
      fontSize: 16,
      content: element.content,
    });
  }
}
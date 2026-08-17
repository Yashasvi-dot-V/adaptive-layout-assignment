import { useState } from "react";

import AdRenderer from "./AdRenderer";
import { adSpec } from "./spec";
import { surfaces } from "./surfaces";
import { resolveLayout } from "./resolver";

function App() {
  const [selectedSurface, setSelectedSurface] =
    useState(surfaces[0]);

  // The resolver is now responsible for:
  // - layout mode
  // - element positions
  // - element sizes
  // - visibility
  const layout = resolveLayout(
    adSpec,
    selectedSurface
  );

  /*
   * Keep the actual layout dimensions unchanged.
   * Only scale the preview visually when necessary.
   */
  const MAX_PREVIEW_WIDTH = 900;
  const MAX_PREVIEW_HEIGHT = 520;

  const scale = Math.min(
    MAX_PREVIEW_WIDTH / layout.width,
    MAX_PREVIEW_HEIGHT / layout.height,
    1
  );

  return (
    <div
      style={{
        padding: "32px",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      {/* ==========================================
          PAGE TITLE
      ========================================== */}

      <h1
        style={{
          marginBottom: "30px",
          fontSize: "42px",
        }}
      >
        Adaptive Layout Engine
      </h1>

      {/* ==========================================
          SURFACE SELECT
      ========================================== */}

      <div
        style={{
          marginBottom: "20px",
          fontSize: "20px",
        }}
      >
        <label htmlFor="surface-select">
          Surface:{" "}
        </label>

        <select
          id="surface-select"
          value={selectedSurface.id}
          onChange={(event) => {
            const surface = surfaces.find(
              (item) =>
                item.id === event.target.value
            );

            if (surface) {
              setSelectedSurface(surface);
            }
          }}
          style={{
            padding: "10px 16px",
            fontSize: "18px",
            borderRadius: "8px",
            marginLeft: "8px",
          }}
        >
          {surfaces.map((surface) => (
            <option
              key={surface.id}
              value={surface.id}
            >
              {surface.name}
            </option>
          ))}
        </select>
      </div>

      {/* ==========================================
          SURFACE INFORMATION
      ========================================== */}

      <div
        style={{
          marginBottom: "30px",
          fontSize: "18px",
          lineHeight: "1.7",
        }}
      >
        <div>
          <strong>Surface size:</strong>{" "}
          {layout.width} × {layout.height}
        </div>

        <div>
          <strong>Layout mode:</strong>{" "}
          {formatLayoutMode(layout.layoutMode)}
        </div>

        <div>
          <strong>Resolved elements:</strong>{" "}
          {layout.elements.length}
        </div>
      </div>

      {/* ==========================================
          PREVIEW
      ========================================== */}

      <div
        style={{
          width: `${layout.width * scale}px`,
          height: `${layout.height * scale}px`,
          position: "relative",
          marginBottom: "40px",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: `${layout.width}px`,
            height: `${layout.height}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <AdRenderer
            elements={layout.elements}
            width={layout.width}
            height={layout.height}
          />
        </div>
      </div>

      {/* ==========================================
          RESOLVED LAYOUT
      ========================================== */}

      <h2
        style={{
          fontSize: "30px",
          marginTop: "30px",
        }}
      >
        Resolved Layout
      </h2>

      <div>
        {layout.elements.map((element) => (
          <div
            key={element.id}
            style={{
              padding: "12px 0",
              borderBottom: "1px solid #dddddd",
              fontSize: "16px",
            }}
          >
            <strong>
              {element.id}
            </strong>

            {" — "}

            {element.visible
              ? "Visible"
              : "Hidden"}

            {" | "}

            x: {Math.round(element.x)}

            {" | "}

            y: {Math.round(element.y)}

            {" | "}

            width: {Math.round(element.width)}

            {" | "}

            height: {Math.round(element.height)}
          </div>
        ))}
      </div>
    </div>
  );
}


// ======================================================
// DISPLAY LAYOUT MODE
// ======================================================

function formatLayoutMode(
  mode: "vertical" | "horizontal" | "grid"
) {
  if (mode === "vertical") {
    return "Vertical";
  }

  if (mode === "horizontal") {
    return "Horizontal";
  }

  return "Grid";
}

export default App;
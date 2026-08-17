import type { CSSProperties } from "react";
import type { ResolvedElement } from "./types";

type AdRendererProps = {
  elements: ResolvedElement[];
  width: number;
  height: number;
};

function AdRenderer({
  elements,
  width,
  height,
}: AdRendererProps) {
  return (
    <div
      style={{
        position: "relative",
        width: `${width}px`,
        height: `${height}px`,
        boxSizing: "border-box",

        border: "2px solid #222",
        borderRadius: "16px",

        backgroundColor: "#ffffff",

        overflow: "hidden",

        fontFamily:
          "Arial, Helvetica, sans-serif",
      }}
    >
      {elements.map((element) => {
        if (!element.visible) {
          return null;
        }

        const baseStyle: CSSProperties = {
          position: "absolute",

          left: `${element.x}px`,
          top: `${element.y}px`,

          width: `${element.width}px`,
          height: `${element.height}px`,

          boxSizing: "border-box",

          padding: "8px",

          overflow: "hidden",

          display: "flex",

          alignItems: "center",
          justifyContent: "center",

          textAlign: "center",

          fontSize: `${element.fontSize}px`,
        };

        // ==========================================
        // HERO
        // ==========================================

        if (element.role === "hero") {
          return (
            <div
              key={element.id}
              style={{
                ...baseStyle,

                backgroundColor: "#e8eef5",

                fontSize: `${element.fontSize}px`,
              }}
            >
              🖼️ Product Image
            </div>
          );
        }

        // ==========================================
        // PRIMARY
        // ==========================================

        if (element.role === "primary") {
          return (
            <div
              key={element.id}
              style={{
                ...baseStyle,

                fontWeight: 700,

                lineHeight: 1.2,
              }}
            >
              {element.content}
            </div>
          );
        }

        // ==========================================
        // ACTION
        // ==========================================

        if (element.role === "action") {
          return (
            <button
              key={element.id}
              style={{
                ...baseStyle,

                border: "none",

                borderRadius: "8px",

                backgroundColor: "#111111",

                color: "#ffffff",

                fontSize: `${element.fontSize}px`,

                fontWeight: 600,

                cursor: "pointer",
              }}
            >
              {element.content ?? "Shop Now"}
            </button>
          );
        }

        // ==========================================
        // SECONDARY / PRICE
        // ==========================================

        if (element.role === "secondary") {
          return (
            <div
              key={element.id}
              style={{
                ...baseStyle,

                fontWeight: 600,
              }}
            >
              {element.content}
            </div>
          );
        }

        // ==========================================
        // BRANDING
        // ==========================================

        if (element.role === "branding") {
          return (
            <div
              key={element.id}
              style={{
                ...baseStyle,

                fontWeight: 700,
              }}
            >
              {element.content ?? "BRAND"}
            </div>
          );
        }

        // ==========================================
        // DEFAULT
        // ==========================================

        return (
          <div
            key={element.id}
            style={baseStyle}
          >
            {element.content ?? element.id}
          </div>
        );
      })}
    </div>
  );
}

export default AdRenderer;
# Adaptive Layout Engine

A React + TypeScript adaptive layout engine that takes a single ad specification and automatically resolves it into different layouts depending on the target surface.

## Features

- Adaptive layout resolution based on surface geometry
- Vertical, horizontal, and grid layouts
- Safe-area handling
- Minimum tap-target support
- Minimum text-size support
- Element visibility handling
- Responsive preview scaling
- Visual rendering of resolved layouts

## Supported Surfaces

| Surface | Size | Layout |
|---|---:|---|
| Mobile Portrait | 320 × 480 | Vertical |
| Mobile Landscape | 480 × 320 | Horizontal |
| Broadcast Lower Third | 1920 × 250 | Horizontal |
| Square Kiosk | 1080 × 1080 | Grid |

## Ad Elements

The example advertisement contains:

- Headline
- Product image
- CTA button
- Price
- Brand logo

The same ad specification is automatically rearranged for each target surface.

## Project Structure

```text
src/
├── App.tsx
├── AdRenderer.tsx
├── resolver.ts
├── spec.ts
├── surfaces.ts
├── types.ts
└── index.css
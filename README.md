# SVG Pixel Preview

Preview how any SVG looks when rasterized at small pixel sizes. See a side-by-side comparison of the blocky pixelated version next to the crisp original — useful for designing icons that need to look good at 16x16, 24x24, 32x32, or 48x48 pixels.

**Live:** [material-extensions.github.io/svg-pixel-preview](https://material-extensions.github.io/svg-pixel-preview/)

## Features

- Drag-and-drop or file picker to load any SVG
- Canvas-based rasterization at the exact target pixel size
- Pixelated upscale (`image-rendering: pixelated`) to inspect individual pixels
- Toggle between multiple preview sizes (16, 24, 32, 48)
- Dark UI with checkerboard transparency background

## Development

```bash
npm install
npm run dev
```

## Tech Stack

Vite + React + TypeScript

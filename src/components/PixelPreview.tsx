import { useEffect, useState } from 'react';

interface PixelPreviewProps {
  svgContent: string;
  size: number;
  displaySize?: number;
  label?: string;
}

export function PixelPreview({
  svgContent,
  size,
  displaySize = 256,
  label,
}: PixelPreviewProps) {
  const [rasterUrl, setRasterUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const parser = new DOMParser();
    const doc = parser.parseFromString(svgContent, 'image/svg+xml');
    const svgEl = doc.documentElement;

    // Inject explicit dimensions so the browser rasterizes at exactly this size
    svgEl.setAttribute('width', String(size));
    svgEl.setAttribute('height', String(size));

    const serialized = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([serialized], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const img = new Image();
    img.onload = () => {
      if (cancelled) {
        URL.revokeObjectURL(url);
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;

      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);

      setRasterUrl(canvas.toDataURL());
      URL.revokeObjectURL(url);
    };
    img.src = url;

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [svgContent, size]);

  return (
    <div className="pixel-preview">
      {label && <div className="pixel-preview__label">{label}</div>}
      <div className="pixel-preview__images">
        <div className="pixel-preview__cell">
          <div className="pixel-preview__subtitle">
            Pixelated ({size}x{size})
          </div>
          <div
            className="checkerboard"
            style={{ width: displaySize, height: displaySize }}
          >
            {rasterUrl && (
              <img
                src={rasterUrl}
                alt={`${size}x${size} pixelated`}
                className="pixelated"
                width={displaySize}
                height={displaySize}
              />
            )}
          </div>
        </div>
        <div className="pixel-preview__cell">
          <div className="pixel-preview__subtitle">Original SVG</div>
          <div
            className="checkerboard"
            style={{ width: displaySize, height: displaySize }}
          >
            <img
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}`}
              alt="Original SVG"
              width={displaySize}
              height={displaySize}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { PixelPreview } from './PixelPreview';

interface SizeGridProps {
  svgContent: string;
}

const SIZES = [
  { size: 16, displaySize: 256 },
  { size: 24, displaySize: 240 },
  { size: 32, displaySize: 256 },
  { size: 48, displaySize: 240 },
];

export function SizeGrid({ svgContent }: SizeGridProps) {
  const [selected, setSelected] = useState<Set<number>>(() => new Set([16]));

  const toggle = (size: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(size)) {
        next.delete(size);
      } else {
        next.add(size);
      }
      return next;
    });
  };

  return (
    <div>
      <div className="size-toggles">
        {SIZES.map(({ size }) => (
          <button
            key={size}
            className={`size-toggle ${selected.has(size) ? 'size-toggle--active' : ''}`}
            onClick={() => toggle(size)}
          >
            {size}x{size}
          </button>
        ))}
      </div>

      <div className="size-grid">
        {SIZES.filter(({ size }) => selected.has(size)).map(
          ({ size, displaySize }) => (
            <PixelPreview
              key={size}
              svgContent={svgContent}
              size={size}
              displaySize={displaySize}
              label={`${size}x${size}`}
            />
          ),
        )}
      </div>
    </div>
  );
}

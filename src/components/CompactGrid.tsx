import { PixelPreview } from './PixelPreview';

interface CompactGridProps {
  svgContent: string;
  sizes: Array<{ size: number; displaySize: number }>;
  expandedSize: number | null;
  onExpand: (size: number | null) => void;
  bgStyle?: React.CSSProperties;
  useCheckerboard: boolean;
}

export function CompactGrid({
  svgContent,
  sizes,
  expandedSize,
  onExpand,
  bgStyle,
  useCheckerboard,
}: CompactGridProps) {
  return (
    <div>
      <div className="compact-grid">
        {sizes.map(({ size }) => (
          <div
            key={size}
            className={`compact-cell ${expandedSize === size ? 'compact-cell--expanded' : ''}`}
            onClick={() => onExpand(expandedSize === size ? null : size)}
          >
            <PixelPreview
              svgContent={svgContent}
              size={size}
              displaySize={128}
              compact
              bgStyle={bgStyle}
              useCheckerboard={useCheckerboard}
            />
            <div className="compact-cell__label">{size}x{size}</div>
          </div>
        ))}
      </div>

      {expandedSize && (
        <div className="expanded-detail fade-in">
          <PixelPreview
            svgContent={svgContent}
            size={expandedSize}
            displaySize={256}
            label={`${expandedSize}x${expandedSize}`}
            bgStyle={bgStyle}
            useCheckerboard={useCheckerboard}
          />
        </div>
      )}
    </div>
  );
}

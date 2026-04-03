import { useRasterize } from '../hooks/useRasterize';

interface PixelPreviewProps {
  svgContent: string;
  size: number;
  displaySize?: number;
  label?: string;
  compact?: boolean;
  bgStyle?: React.CSSProperties;
  useCheckerboard?: boolean;
}

export function PixelPreview({
  svgContent,
  size,
  displaySize = 256,
  label,
  compact = false,
  bgStyle,
  useCheckerboard = true,
}: PixelPreviewProps) {
  const { rasterUrl, isLoading } = useRasterize(svgContent, size);

  const handleDownload = () => {
    if (!rasterUrl) return;
    const a = document.createElement('a');
    a.href = rasterUrl;
    a.download = `preview-${size}x${size}.png`;
    a.click();
  };

  const bgClassName = useCheckerboard ? 'checkerboard' : 'preview-bg';
  const bgInlineStyle = useCheckerboard
    ? { width: displaySize, height: displaySize }
    : { width: displaySize, height: displaySize, ...bgStyle };

  if (compact) {
    return (
      <div className="pixel-preview">
        <div
          className={`${bgClassName} ${isLoading ? 'loading-skeleton' : ''}`}
          style={{ width: displaySize, height: displaySize, ...(!useCheckerboard ? bgStyle : {}) }}
        >
          {rasterUrl && (
            <img
              src={rasterUrl}
              alt={`${size}x${size} pixelated`}
              className="pixelated fade-in"
              width={displaySize}
              height={displaySize}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="pixel-preview">
      {label && <div className="pixel-preview__label">{label}</div>}
      <div className="pixel-preview__images">
        <div className="pixel-preview__cell">
          <div className="pixel-preview__subtitle">
            Pixelated ({size}x{size})
          </div>
          <div
            className={`${bgClassName} ${isLoading ? 'loading-skeleton' : ''}`}
            style={bgInlineStyle}
          >
            {rasterUrl && (
              <img
                src={rasterUrl}
                alt={`${size}x${size} pixelated`}
                className="pixelated fade-in"
                width={displaySize}
                height={displaySize}
              />
            )}
          </div>
          <button className="download-btn" onClick={handleDownload} disabled={!rasterUrl}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            PNG
          </button>
        </div>
        <div className="pixel-preview__cell">
          <div className="pixel-preview__subtitle">Original SVG</div>
          <div
            className={bgClassName}
            style={bgInlineStyle}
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

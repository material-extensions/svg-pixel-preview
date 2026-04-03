import { useState } from 'react';
import { PixelPreview } from './PixelPreview';
import { CompactGrid } from './CompactGrid';

interface SizeGridProps {
  svgContent: string;
  selectedSizes: Set<number>;
  onToggleSize?: (size: number) => void;
  onSelectAll?: () => void;
  onDeselectAll?: () => void;
  isDemo?: boolean;
}

const SIZES = [
  { size: 16, displaySize: 256 },
  { size: 24, displaySize: 256 },
  { size: 32, displaySize: 256 },
  { size: 48, displaySize: 256 },
];

type BgMode = 'checkerboard' | 'white' | 'dark' | 'custom';
type ViewMode = 'compact' | 'detail';

export function SizeGrid({
  svgContent,
  selectedSizes,
  onToggleSize,
  onSelectAll,
  onDeselectAll,
  isDemo = false,
}: SizeGridProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('compact');
  const [expandedSize, setExpandedSize] = useState<number | null>(null);
  const [bgMode, setBgMode] = useState<BgMode>('checkerboard');
  const [customBgColor, setCustomBgColor] = useState('#000000');

  const useCheckerboard = bgMode === 'checkerboard';
  const bgStyle: React.CSSProperties | undefined = useCheckerboard
    ? undefined
    : {
        backgroundColor:
          bgMode === 'white' ? '#ffffff' :
          bgMode === 'dark' ? '#1a1a1a' :
          customBgColor,
      };

  const filteredSizes = SIZES.filter(({ size }) => selectedSizes.has(size));
  const allSelected = selectedSizes.size === SIZES.length;

  if (isDemo) {
    return (
      <div className="preview-card">
        <CompactGrid
          svgContent={svgContent}
          sizes={SIZES}
          expandedSize={null}
          onExpand={() => {}}
          useCheckerboard
        />
      </div>
    );
  }

  return (
    <div>
      <div className="controls-bar">
        <div className="controls-left">
          <div className="size-toggles">
            {SIZES.map(({ size }) => (
              <button
                key={size}
                className={`size-toggle ${selectedSizes.has(size) ? 'size-toggle--active' : ''}`}
                onClick={() => onToggleSize?.(size)}
              >
                {size}x{size}
              </button>
            ))}
          </div>
          <button
            className="select-all-btn"
            onClick={() => (allSelected ? onDeselectAll?.() : onSelectAll?.())}
          >
            {allSelected ? 'Deselect all' : 'Select all'}
          </button>
        </div>

        <div className="controls-right">
          <div className="bg-toggle">
            <button
              className={`bg-toggle__btn ${bgMode === 'checkerboard' ? 'bg-toggle__btn--active' : ''}`}
              onClick={() => setBgMode('checkerboard')}
              title="Checkerboard"
            >
              <svg width="14" height="14" viewBox="0 0 8 8">
                <rect x="0" y="0" width="4" height="4" fill="currentColor" opacity="0.6" />
                <rect x="4" y="4" width="4" height="4" fill="currentColor" opacity="0.6" />
                <rect x="4" y="0" width="4" height="4" fill="currentColor" opacity="0.2" />
                <rect x="0" y="4" width="4" height="4" fill="currentColor" opacity="0.2" />
              </svg>
            </button>
            <button
              className={`bg-toggle__btn ${bgMode === 'white' ? 'bg-toggle__btn--active' : ''}`}
              onClick={() => setBgMode('white')}
              title="White background"
              style={{ fontWeight: 700 }}
            >
              W
            </button>
            <button
              className={`bg-toggle__btn ${bgMode === 'dark' ? 'bg-toggle__btn--active' : ''}`}
              onClick={() => setBgMode('dark')}
              title="Dark background"
              style={{ fontWeight: 700 }}
            >
              D
            </button>
            <input
              type="color"
              className="bg-toggle__color-input"
              value={customBgColor}
              title="Custom background color"
              onChange={(e) => {
                setCustomBgColor(e.target.value);
                setBgMode('custom');
              }}
            />
          </div>

          <div className="view-toggle">
            <button
              className={`view-toggle__btn ${viewMode === 'compact' ? 'view-toggle__btn--active' : ''}`}
              onClick={() => setViewMode('compact')}
              title="Compact grid"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <rect x="1" y="1" width="6" height="6" rx="1" />
                <rect x="9" y="1" width="6" height="6" rx="1" />
                <rect x="1" y="9" width="6" height="6" rx="1" />
                <rect x="9" y="9" width="6" height="6" rx="1" />
              </svg>
            </button>
            <button
              className={`view-toggle__btn ${viewMode === 'detail' ? 'view-toggle__btn--active' : ''}`}
              onClick={() => setViewMode('detail')}
              title="Detail view"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <rect x="1" y="1" width="14" height="6" rx="1" />
                <rect x="1" y="9" width="14" height="6" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <hr className="separator" />

      <div className="preview-card">
        {filteredSizes.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text)', opacity: 0.5 }}>
            Select a size to preview
          </p>
        ) : viewMode === 'compact' ? (
          <CompactGrid
            svgContent={svgContent}
            sizes={filteredSizes}
            expandedSize={expandedSize}
            onExpand={setExpandedSize}
            bgStyle={bgStyle}
            useCheckerboard={useCheckerboard}
          />
        ) : (
          <div className="size-grid">
            {filteredSizes.map(({ size, displaySize }) => (
              <PixelPreview
                key={size}
                svgContent={svgContent}
                size={size}
                displaySize={displaySize}
                label={`${size}x${size}`}
                bgStyle={bgStyle}
                useCheckerboard={useCheckerboard}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

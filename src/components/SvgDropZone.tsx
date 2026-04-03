import { useCallback, useRef, useState, type DragEvent } from 'react';

interface SvgDropZoneProps {
  onFileLoad: (file: File) => void;
  onContentLoad: (content: string, name?: string) => void;
  onClear: () => void;
  fileName: string | null;
  svgContent: string | null;
}

export function SvgDropZone({
  onFileLoad,
  onContentLoad,
  onClear,
  fileName,
  svgContent,
}: SvgDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showTextarea, setShowTextarea] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (
        file.type === 'image/svg+xml' ||
        file.name.toLowerCase().endsWith('.svg')
      ) {
        onFileLoad(file);
        setShowTextarea(false);
      }
    },
    [onFileLoad],
  );

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleTextareaSubmit = (value: string) => {
    const trimmed = value.trim();
    if (trimmed.includes('<svg')) {
      onContentLoad(trimmed);
      setShowTextarea(false);
    }
  };

  return (
    <div
      className={`drop-zone ${isDragging ? 'drop-zone--active' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".svg,image/svg+xml"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {fileName && svgContent ? (
        <>
          <button
            className="drop-zone__clear-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            aria-label="Clear file"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <div className="drop-zone__file-info">
            <img
              className="drop-zone__thumbnail"
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}`}
              alt=""
              width={32}
              height={32}
            />
            <p>
              <strong>{fileName}</strong> — drop another SVG to replace
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="drop-zone__upload-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <p>Drop an SVG file here or click to browse</p>
          <button
            className="drop-zone__paste-toggle"
            onClick={(e) => {
              e.stopPropagation();
              setShowTextarea(!showTextarea);
            }}
          >
            or paste SVG markup
          </button>
          {showTextarea && (
            <textarea
              className="svg-textarea"
              placeholder="Paste SVG markup here..."
              autoFocus
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleTextareaSubmit((e.target as HTMLTextAreaElement).value);
                }
              }}
              onBlur={(e) => {
                if (e.target.value.trim()) {
                  handleTextareaSubmit(e.target.value);
                }
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

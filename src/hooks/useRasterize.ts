import { useEffect, useState } from 'react';

export function useRasterize(
  svgContent: string,
  size: number,
): { rasterUrl: string | null; isLoading: boolean } {
  const [rasterUrl, setRasterUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const parser = new DOMParser();
    const doc = parser.parseFromString(svgContent, 'image/svg+xml');
    const svgEl = doc.documentElement;

    svgEl.setAttribute('width', String(size));
    svgEl.setAttribute('height', String(size));

    const serialized = new XMLSerializer().serializeToString(svgEl);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;

      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;

      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);

      setRasterUrl(canvas.toDataURL());
    };
    img.src = dataUrl;

    return () => {
      cancelled = true;
    };
  }, [svgContent, size]);

  return { rasterUrl, isLoading: rasterUrl === null };
}

import { useState, useCallback } from 'react';

interface SvgFile {
  svgContent: string | null;
  svgUrl: string | null;
  fileName: string | null;
  loadFile: (file: File) => void;
  loadContent: (content: string, name?: string) => void;
  clear: () => void;
}

export function useSvgFile(): SvgFile {
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [svgUrl, setSvgUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const clear = useCallback(() => {
    if (svgUrl) URL.revokeObjectURL(svgUrl);
    setSvgContent(null);
    setSvgUrl(null);
    setFileName(null);
  }, [svgUrl]);

  const loadFile = useCallback(
    (file: File) => {
      if (svgUrl) URL.revokeObjectURL(svgUrl);

      const url = URL.createObjectURL(file);
      setSvgUrl(url);
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = () => {
        setSvgContent(reader.result as string);
      };
      reader.readAsText(file);
    },
    [svgUrl],
  );

  const loadContent = useCallback(
    (content: string, name?: string) => {
      if (svgUrl) URL.revokeObjectURL(svgUrl);

      const blob = new Blob([content], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      setSvgUrl(url);
      setSvgContent(content);
      setFileName(name ?? 'pasted.svg');
    },
    [svgUrl],
  );

  return { svgContent, svgUrl, fileName, loadFile, loadContent, clear };
}

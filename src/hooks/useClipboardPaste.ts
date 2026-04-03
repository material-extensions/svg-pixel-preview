import { useEffect } from 'react';

export function useClipboardPaste(onPaste: (svgText: string) => void): void {
  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      const text = e.clipboardData?.getData('text/plain')?.trim();
      if (!text) return;

      if (
        text.startsWith('<svg') ||
        text.startsWith('<?xml') ||
        text.includes('<svg')
      ) {
        e.preventDefault();
        onPaste(text);
      }
    };

    document.addEventListener('paste', handler);
    return () => document.removeEventListener('paste', handler);
  }, [onPaste]);
}

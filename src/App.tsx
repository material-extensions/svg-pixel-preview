import { useSvgFile } from './hooks/useSvgFile';
import { SvgDropZone } from './components/SvgDropZone';
import { SizeGrid } from './components/SizeGrid';

export default function App() {
  const { svgContent, fileName, loadFile } = useSvgFile();

  return (
    <>
      <h1>SVG Pixel Preview</h1>
      <SvgDropZone onFileLoad={loadFile} fileName={fileName} />

      {svgContent && <SizeGrid svgContent={svgContent} />}
    </>
  );
}

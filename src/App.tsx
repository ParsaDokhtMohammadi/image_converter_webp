import { useState, type ChangeEvent } from 'react';
import './App.css';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [webpUrl, setWebpUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [converting, setConverting] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null);
    setWebpUrl(null);
    setProgress(0);
  };

  const handleConvert = () => {
    if (!file) return;

    setConverting(true);
    setProgress(0);

    const img = new Image();
    img.onload = () => {
      setProgress(40);

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);

      setProgress(75);

      canvas.toBlob((blob) => {
        if (blob) {
          setWebpUrl(URL.createObjectURL(blob));
        }
        setProgress(100);
        setConverting(false);
      }, 'image/webp', 0.5);
    };
    img.src = URL.createObjectURL(file);
    setProgress(15);
  };

  const handleDownload = () => {
    if (!webpUrl || !file) return;
    const a = document.createElement('a');
    a.href = webpUrl;
    a.download = file.name.replace(/\.[^/.]+$/, '') + '.webp';
    a.click();
  };

  return (
    <div className="app">
      <h2>Image to WebP Converter</h2>

      <div className="upload-row">
        <input type="file" accept="image/*" onChange={handleFileChange} />
        <button onClick={handleConvert} disabled={!file || converting}>
          Convert
        </button>
      </div>

      {(converting || progress > 0) && (
        <div className="progress-wrapper">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <p className="progress-label">{progress}%</p>
        </div>
      )}

      {webpUrl && (
        <div className="preview">
          <img src={webpUrl} alt="preview" />
          <button onClick={handleDownload}>Download .webp</button>
        </div>
      )}
    </div>
  );
}
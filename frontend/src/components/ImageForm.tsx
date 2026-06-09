import { useRef, useState } from 'react';

const LANGUAGES = [
  'English',
  'Ukrainian',
  'Polish',
  'German',
  'French',
  'Spanish',
  'Italian',
  'Portuguese',
];

interface Props {
  onSubmit: (formData: FormData) => void;
  isLoading: boolean;
}

export default function ImageForm({ onSubmit, isLoading }: Props) {
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [headlines, setHeadlines] = useState('');
  const [language, setLanguage] = useState('English');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(file: File | null) {
    if (!file) return;
    const allowed = ['image/png', 'image/svg+xml', 'image/svg'];
    if (!allowed.includes(file.type)) {
      alert('Only PNG and SVG files are allowed.');
      return;
    }
    setLogo(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    handleFileChange(e.dataTransfer.files[0] ?? null);
  }

  function clearLogo() {
    setLogo(null);
    setLogoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!logo || !headlines.trim()) return;
    const fd = new FormData();
    fd.append('logo', logo);
    fd.append('headlines', headlines);
    fd.append('language', language);
    onSubmit(fd);
  }

  const headlineCount = headlines
    .split('\n')
    .map((h) => h.trim())
    .filter(Boolean).length;

  return (
    <form className="form-panel" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Logo (PNG or SVG)</label>
        {logoPreview && logo ? (
          <div className="logo-preview-wrapper">
            <img src={logoPreview} alt="logo preview" className="logo-preview-image" />
            <span className="logo-preview-name">{logo.name}</span>
            <button type="button" className="logo-clear-button" onClick={clearLogo} title="Remove">
              ✕
            </button>
          </div>
        ) : (
          <div
            className="logo-upload-area"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.svg,image/png,image/svg+xml"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            />
            <div className="logo-upload-icon">⬆</div>
            <p className="logo-upload-text">
              <strong>Click to upload</strong> or drag & drop
              <br />
              PNG or SVG, max 10 MB
            </p>
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">
          Headlines{headlineCount > 0 ? ` · ${headlineCount} banner${headlineCount > 1 ? 's' : ''}` : ''}
        </label>
        <textarea
          className="form-textarea"
          placeholder={"New product launch\nSummer sale — up to 50% off\nJoin our team"}
          value={headlines}
          onChange={(e) => setHeadlines(e.target.value)}
          required
        />
        <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
          One headline per line. Each line generates a separate banner.
        </span>
      </div>

      <div className="form-group">
        <label className="form-label">Language</label>
        <select
          className="form-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="generate-button"
        disabled={isLoading || !logo || !headlines.trim()}
      >
        {isLoading ? 'Generating…' : `Generate${headlineCount > 1 ? ` ${headlineCount} Banners` : ' Banner'}`}
      </button>
    </form>
  );
}

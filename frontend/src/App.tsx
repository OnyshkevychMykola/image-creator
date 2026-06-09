import { useState } from 'react';
import ImageForm from './components/ImageForm';
import ResultGrid, { BannerResult } from './components/ResultGrid';

interface ApiResponse {
  results: BannerResult[];
  error?: string;
}

export default function App() {
  const [results, setResults] = useState<BannerResult[]>([]);
  const [loadingHeadlines, setLoadingHeadlines] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate(formData: FormData) {
    setError(null);
    setResults([]);

    const headlinesRaw = formData.get('headlines') as string;
    const pending = headlinesRaw
      .split('\n')
      .map((h) => h.trim())
      .filter(Boolean);
    setLoadingHeadlines(pending);

    try {
      const res = await fetch('/api/generate', { method: 'POST', body: formData });
      const data: ApiResponse = await res.json();

      if (!res.ok) {
        setError(data.error ?? `Server error: ${res.status}`);
        return;
      }

      setResults(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoadingHeadlines([]);
    }
  }

  const isLoading = loadingHeadlines.length > 0;

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-header-dot" />
        <h1>Image Creator</h1>
      </header>
      <ImageForm onSubmit={handleGenerate} isLoading={isLoading} />
      <ResultGrid results={results} loadingHeadlines={loadingHeadlines} error={error} />
    </div>
  );
}

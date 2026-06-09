export interface BannerResult {
  headline: string;
  localizedText: string;
  image: string;
}

interface Props {
  results: BannerResult[];
  loadingHeadlines: string[];
  error: string | null;
}

function downloadImage(dataUrl: string, headline: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `banner-${headline.replace(/\s+/g, '-').toLowerCase().slice(0, 40)}.png`;
  a.click();
}

function SkeletonCard({ headline }: { headline: string }) {
  return (
    <div className="banner-skeleton">
      <div className="banner-skeleton-header">
        <div className="skeleton-line skeleton-line--title" />
        <div className="skeleton-line skeleton-line--subtitle" />
      </div>
      <div className="banner-skeleton-body">
        <div className="skeleton-spinner" />
        <span>Generating "{headline}"…</span>
      </div>
    </div>
  );
}

export default function ResultGrid({ results, loadingHeadlines, error }: Props) {
  const hasContent = results.length > 0 || loadingHeadlines.length > 0;

  if (!hasContent && !error) {
    return (
      <div className="results-panel">
        <div className="results-empty">
          <div className="results-empty-icon">🖼</div>
          <p>Your generated banners will appear here.</p>
          <p style={{ fontSize: 13 }}>Upload a logo, add headlines, and click Generate.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="results-panel">
      {error && <div className="error-banner" style={{ marginBottom: 20 }}>{error}</div>}
      <div className="results-grid">
        {results.map((r) => (
          <div key={r.headline} className="banner-card">
            <div className="banner-card-header">
              <span className="banner-card-headline">{r.headline}</span>
              <span className="banner-card-localized">{r.localizedText}</span>
              <button
                className="banner-download-button"
                onClick={() => downloadImage(r.image, r.headline)}
              >
                Download
              </button>
            </div>
            <img src={r.image} alt={r.headline} className="banner-image" />
          </div>
        ))}
        {loadingHeadlines.map((h) => (
          <SkeletonCard key={h} headline={h} />
        ))}
      </div>
    </div>
  );
}

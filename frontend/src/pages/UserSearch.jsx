import { useState } from "react";
import api from "../api/axios";

export default function UserSearch() {
  const [query, setQuery] = useState("");
  const [topK, setTopK] = useState(5);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setResults(null);
    try {
      const res = await api.post("/search", { query, top_k: topK });
      setResults(res.data.results);
    } catch (err) {
      setError(err.response?.data?.detail || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score) => {
    if (score >= 0.7) return "#22c55e";
    if (score >= 0.4) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Semantic Search</h1>
        <p className="page-subtitle">
          Search indexed documents using AI-powered embeddings (no external LLM)
        </p>
      </div>

      <div className="card search-card">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-input-row">
            <input
              id="search-query"
              type="text"
              className="field-input search-input"
              placeholder="Enter your search query..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              required
            />
            <div className="field-group top-k-group">
              <label htmlFor="top-k" className="field-label">Results</label>
              <select
                id="top-k"
                className="filter-select"
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
              >
                {[3, 5, 10].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <button
              id="search-submit"
              type="submit"
              className="btn btn-primary search-btn"
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : "Search"}
            </button>
          </div>
        </form>

        <div className="search-meta">
          <span className="muted">
            Powered by <strong>all-MiniLM-L6-v2</strong> · ChromaDB cosine similarity · No LLM API
          </span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {results !== null && (
        <div>
          <div className="section-header">
            <h2 className="section-title">
              {results.length > 0
                ? `${results.length} results for "${query}"`
                : `No results found for "${query}"`}
            </h2>
          </div>

          <div className="results-list">
            {results.map((r, i) => (
              <div key={i} className="result-card">
                <div className="result-header">
                  <div className="result-rank">#{i + 1}</div>
                  <div className="result-source">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M9 12h6M9 8h6M9 16h4M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    {r.filename}
                  </div>
                  <div
                    className="result-score"
                    style={{ color: scoreColor(r.score) }}
                  >
                    {(r.score * 100).toFixed(1)}% match
                  </div>
                </div>
                <div className="result-score-bar">
                  <div
                    className="result-score-fill"
                    style={{
                      width: `${Math.max(r.score * 100, 2)}%`,
                      backgroundColor: scoreColor(r.score),
                    }}
                  />
                </div>
                <p className="result-chunk">{r.chunk_text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

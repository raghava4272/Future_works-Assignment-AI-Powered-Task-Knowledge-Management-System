import { useState, useEffect } from "react";
import api from "../api/axios";

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      const res = await api.get("/analytics");
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) return <div className="page-content"><div className="loading-spinner" /></div>;
  if (error) return <div className="page-content"><div className="alert alert-error">{error}</div></div>;

  const completionRate = data.total_tasks > 0
    ? Math.round((data.completed_count / data.total_tasks) * 100)
    : 0;

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Analytics Dashboard</h1>
        <p className="page-subtitle">Real-time overview of tasks and search activity</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-value">{data.total_tasks}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card stat-completed">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M8 12l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-value">{data.completed_count}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card stat-pending">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="stat-value">{data.pending_count}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card stat-rate">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 17l5-5 4 4 9-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-value">{completionRate}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card progress-card">
        <h2 className="card-title">Task Completion Progress</h2>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${completionRate}%` }} />
        </div>
        <div className="progress-labels">
          <span className="muted">{data.completed_count} completed</span>
          <span className="muted">{data.pending_count} pending</span>
        </div>
      </div>

      {/* Most searched queries */}
      <div className="card">
        <h2 className="card-title">Most Searched Queries</h2>
        {data.most_searched_queries.length === 0 ? (
          <p className="empty-state">No searches recorded yet.</p>
        ) : (
          <div className="search-queries-list">
            {data.most_searched_queries.map((q, i) => (
              <div key={i} className="query-row">
                <span className="query-rank">#{i + 1}</span>
                <span className="query-text">{q.query}</span>
                <span className="query-count">{q.count} searches</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

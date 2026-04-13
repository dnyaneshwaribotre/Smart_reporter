import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { reportsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './ReportsPage.css';

const CATEGORIES = ['', 'garbage', 'pothole', 'drainage', 'street_light', 'water_leakage', 'open_defecation', 'sewage', 'encroachment', 'other'];
const STATUSES = ['', 'pending', 'in_progress', 'resolved', 'rejected'];
const PRIORITIES = ['', 'low', 'medium', 'high', 'urgent'];

const categoryEmoji = { garbage: '🗑️', pothole: '🕳️', drainage: '🚿', street_light: '💡', water_leakage: '💧', open_defecation: '🚽', sewage: '🏚️', encroachment: '⚠️', other: '📋' };

function ReportCard({ report, onUpvote }) {
  const timeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="report-card fade-in">
      {report.image_url && (
        <div className="report-card-image">
          <img src={report.image_url} alt={report.title} />
          <span className={`badge status-${report.status} report-status-badge`}>
            {report.status.replace('_', ' ')}
          </span>
        </div>
      )}
      {!report.image_url && (
        <div className="report-card-no-image">
          <span>{categoryEmoji[report.category] || '📋'}</span>
          <span className={`badge status-${report.status}`}>{report.status.replace('_', ' ')}</span>
        </div>
      )}
      <div className="report-card-body">
        <div className="report-card-meta">
          <span className={`badge priority-${report.priority}`}>{report.priority}</span>
          <span className="report-card-category">{categoryEmoji[report.category]} {report.category?.replace('_', ' ')}</span>
          <span className="report-card-time">{timeAgo(report.created_at)}</span>
        </div>
        <h3 className="report-card-title">{report.title}</h3>
        <p className="report-card-desc">{report.description?.slice(0, 100)}{report.description?.length > 100 ? '…' : ''}</p>
        <div className="report-card-location">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          {report.address?.slice(0, 60)}{report.address?.length > 60 ? '…' : ''}
        </div>
        {report.ai_category && (
          <div className="report-card-ai">
            🤖 AI: <strong>{report.ai_category}</strong> &bull; {Math.round(report.ai_confidence * 100)}% confidence
          </div>
        )}
        <div className="report-card-footer">
          <div className="report-card-reporter">
            <div className="report-avatar">{report.reporter?.first_name?.[0] || report.reporter?.username?.[0]}</div>
            <span>{report.reporter?.first_name || report.reporter?.username}</span>
          </div>
          <div className="report-card-actions">
            <button className={`report-upvote-btn ${report.has_upvoted ? 'upvoted' : ''}`}
              onClick={(e) => { e.preventDefault(); onUpvote(report.id); }}>
              👍 {report.upvotes}
            </button>
            <span className="report-comments-count">💬 {report.comments?.length || 0}</span>
            <Link to={`/reports/${report.id}`} className="btn btn-secondary btn-sm">View</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ status: '', category: '', priority: '' });
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const myReports = searchParams.get('my_reports') === 'true';

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, my_reports: myReports || undefined };
      if (search) params.search = search;
      const { data } = await reportsAPI.list(params);
      setReports(Array.isArray(data) ? data : data.results || []);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, [filters, search, myReports]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const handleUpvote = async (id) => {
    try {
      const { data } = await reportsAPI.upvote(id);
      setReports(prev => prev.map(r => r.id === id ? { ...r, upvotes: data.upvotes, has_upvoted: data.upvoted } : r));
    } catch { toast.error('Failed to upvote'); }
  };

  const handleFilterChange = (key, val) => setFilters(p => ({ ...p, [key]: val }));
  const clearFilters = () => { setFilters({ status: '', category: '', priority: '' }); setSearch(''); };

  const activeFiltersCount = Object.values(filters).filter(Boolean).length + (search ? 1 : 0);

  return (
    <div className="page-content">
      <div className="reports-header">
        <div>
          <h1 className="reports-title">{myReports ? 'My Reports' : 'All Reports'}</h1>
          <p className="reports-subtitle">{reports.length} issue{reports.length !== 1 ? 's' : ''} found</p>
        </div>
        <Link to="/submit" className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>
          Report Issue
        </Link>
      </div>

      {/* Filters */}
      <div className="reports-filters card card-body">
        <div className="reports-search-wrap">
          <svg className="reports-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
          <input className="form-input reports-search" placeholder="Search reports…" value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="reports-filter-row">
          <select className="form-input form-select" value={filters.status} onChange={e => handleFilterChange('status', e.target.value)}>
            <option value="">All Statuses</option>
            {STATUSES.filter(Boolean).map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
          <select className="form-input form-select" value={filters.category} onChange={e => handleFilterChange('category', e.target.value)}>
            <option value="">All Categories</option>
            {CATEGORIES.filter(Boolean).map(c => <option key={c} value={c}>{categoryEmoji[c]} {c.replace('_', ' ')}</option>)}
          </select>
          <select className="form-input form-select" value={filters.priority} onChange={e => handleFilterChange('priority', e.target.value)}>
            <option value="">All Priorities</option>
            {PRIORITIES.filter(Boolean).map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {activeFiltersCount > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={clearFilters}>
              Clear ({activeFiltersCount})
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : reports.length === 0 ? (
        <div className="reports-empty">
          <div className="reports-empty-icon">📋</div>
          <h3>No reports found</h3>
          <p>Try adjusting your filters or be the first to report an issue!</p>
          <Link to="/submit" className="btn btn-primary mt-4">Report an Issue</Link>
        </div>
      ) : (
        <div className="reports-grid">
          {reports.map(r => <ReportCard key={r.id} report={r} onUpvote={handleUpvote} />)}
        </div>
      )}
    </div>
  );
}

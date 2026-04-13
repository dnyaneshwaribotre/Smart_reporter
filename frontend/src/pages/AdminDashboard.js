import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { reportsAPI, authAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import './AdminDashboard.css';

const COLORS = ['#16a34a', '#3b82f6', '#f97316', '#ef4444', '#8b5cf6', '#06b6d4', '#eab308', '#ec4899'];

const STATUS_COLORS = { pending: '#eab308', in_progress: '#3b82f6', resolved: '#16a34a', rejected: '#ef4444' };

function StatCard({ label, value, icon, color, sub }) {
  return (
    <div className="admin-stat-card" style={{ borderTop: `4px solid ${color}` }}>
      <div className="admin-stat-top">
        <div className="admin-stat-icon" style={{ background: color + '18' }}>{icon}</div>
        <div className="admin-stat-value" style={{ color }}>{value}</div>
      </div>
      <div className="admin-stat-label">{label}</div>
      {sub && <div className="admin-stat-sub">{sub}</div>}
    </div>
  );
}

function ReportRow({ report, onStatusChange }) {
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState(report.status);

  const handleUpdate = async () => {
    if (newStatus === report.status) return;
    setUpdating(true);
    try {
      await reportsAPI.update(report.id, { status: newStatus });
      onStatusChange(report.id, newStatus);
      toast.success(`Status updated to ${newStatus.replace('_', ' ')}`);
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const timeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <tr className="admin-report-row">
      <td>
        <div className="admin-report-title-cell">
          <span className="admin-report-id">#{report.id}</span>
          <span className="admin-report-name">{report.title}</span>
          <span className="admin-report-address">{report.address?.slice(0, 40)}…</span>
        </div>
      </td>
      <td><span className={`badge badge-gray`} style={{ textTransform: 'capitalize' }}>{report.category?.replace('_', ' ')}</span></td>
      <td><span className={`badge priority-${report.priority}`}>{report.priority}</span></td>
      <td>
        <div className="admin-status-cell">
          <select className="form-input form-select admin-status-select"
            value={newStatus} onChange={e => setNewStatus(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
          {newStatus !== report.status && (
            <button className="btn btn-primary btn-sm" onClick={handleUpdate} disabled={updating}>
              {updating ? '…' : 'Save'}
            </button>
          )}
        </div>
      </td>
      <td>
        <div className="admin-reporter-cell">
          <div className="report-avatar">{report.reporter?.first_name?.[0] || report.reporter?.username?.[0]}</div>
          <span>{report.reporter?.username}</span>
        </div>
      </td>
      <td className="admin-time-cell">{timeAgo(report.created_at)}</td>
      <td>
        <a href={`/reports/${report.id}`} className="btn btn-secondary btn-sm">View</a>
      </td>
    </tr>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, reportsRes, usersRes] = await Promise.all([
        reportsAPI.getStats(),
        reportsAPI.list({ status: filterStatus || undefined }),
        authAPI.getAllUsers(),
      ]);
      setStats(statsRes.data);
      setReports(Array.isArray(reportsRes.data) ? reportsRes.data : reportsRes.data.results || []);
      setUsers(usersRes.data);
    } catch (e) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleStatusChange = (id, status) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    fetchData();
  };

  const statusPieData = stats ? [
    { name: 'Pending', value: stats.pending },
    { name: 'In Progress', value: stats.in_progress },
    { name: 'Resolved', value: stats.resolved },
    { name: 'Rejected', value: stats.rejected },
  ] : [];

  const categoryData = stats ? Object.entries(stats.by_category || {}).map(([name, value]) => ({
    name: name.replace('_', ' '), value
  })) : [];

  const TABS = ['overview', 'reports', 'users'];

  if (loading && !stats) return (
    <div className="loading-center"><div className="spinner" style={{ width: '3rem', height: '3rem' }} /></div>
  );

  return (
    <div className="page-content">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Admin Dashboard</h1>
          <p className="admin-subtitle">Manage and resolve civic issues</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchData}>
          🔄 Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {TABS.map(tab => (
          <button key={tab} className={`admin-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && stats && (
        <div className="fade-in">
          <div className="admin-stats-grid">
            <StatCard label="Total Reports" value={stats.total} icon="📋" color="#6366f1" />
            <StatCard label="Pending" value={stats.pending} icon="⏳" color="#eab308" />
            <StatCard label="In Progress" value={stats.in_progress} icon="🔄" color="#3b82f6" />
            <StatCard label="Resolved" value={stats.resolved} icon="✅" color="#16a34a" sub={`${stats.resolution_rate}% rate`} />
          </div>

          <div className="admin-charts-grid">
            <div className="card card-body">
              <h3 className="admin-chart-title">Status Distribution</h3>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={statusPieData} cx="50%" cy="50%" innerRadius={60} outerRadius={95}
                    paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                    {statusPieData.map((entry, i) => (
                      <Cell key={i} fill={Object.values(STATUS_COLORS)[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="card card-body">
              <h3 className="admin-chart-title">Reports by Category</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={categoryData} margin={{ top: 0, right: 10, left: -20, bottom: 30 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick stats */}
          <div className="admin-quick-stats card card-body">
            <h3 className="admin-chart-title">Ward-wise Summary</h3>
            {Object.keys(stats.by_ward || {}).length === 0 ? (
              <p style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>No ward data available yet.</p>
            ) : (
              <div className="admin-ward-grid">
                {Object.entries(stats.by_ward).map(([ward, count]) => (
                  <div key={ward} className="admin-ward-item">
                    <span className="admin-ward-name">{ward || 'Unassigned'}</span>
                    <span className="admin-ward-count">{count}</span>
                    <div className="admin-ward-bar">
                      <div style={{ width: `${(count / stats.total) * 100}%`, background: 'var(--green-500)', height: '100%', borderRadius: 4 }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* REPORTS TABLE */}
      {activeTab === 'reports' && (
        <div className="fade-in">
          <div className="admin-reports-header">
            <div className="admin-filter-row">
              <select className="form-input form-select" value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)} style={{ maxWidth: 180 }}>
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected</option>
              </select>
              <span className="admin-report-count">{reports.length} reports</span>
            </div>
          </div>

          <div className="card admin-table-card">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Report</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Reporter</th>
                    <th>Time</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-400)' }}>No reports found</td></tr>
                  ) : (
                    reports.map(r => (
                      <ReportRow key={r.id} report={r} onStatusChange={handleStatusChange} />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* USERS TABLE */}
      {activeTab === 'users' && (
        <div className="fade-in">
          <div className="card admin-table-card">
            <div className="card-header">
              <h3>Registered Users ({users.length})</h3>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>City</th>
                    <th>Reports</th>
                    <th>Resolved</th>
                    <th>Eco Points</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="admin-report-row">
                      <td>
                        <div className="admin-reporter-cell">
                          <div className="report-avatar">{u.first_name?.[0] || u.username?.[0]}</div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.first_name} {u.last_name}</div>
                            <div style={{ color: 'var(--gray-400)', fontSize: '0.75rem' }}>{u.username} &bull; {u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className={`badge ${u.role === 'admin' ? 'badge-red' : u.role === 'authority' ? 'badge-blue' : 'badge-green'}`}>{u.role}</span></td>
                      <td style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>{u.city || '—'}</td>
                      <td style={{ fontWeight: 600, textAlign: 'center' }}>{u.total_reports}</td>
                      <td style={{ fontWeight: 600, textAlign: 'center', color: 'var(--green-600)' }}>{u.resolved_reports}</td>
                      <td style={{ fontWeight: 700, color: 'var(--green-700)', textAlign: 'center' }}>🌿 {u.eco_points}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );  
}

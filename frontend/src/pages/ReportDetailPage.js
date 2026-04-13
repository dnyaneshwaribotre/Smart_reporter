import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { reportsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function ReportDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState('');
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    reportsAPI.get(id)
      .then(r => { setReport(r.data); setStatusUpdate(r.data.status); })
      .catch(() => { toast.error('Report not found'); navigate('/reports'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpvote = async () => {
    try {
      const { data } = await reportsAPI.upvote(id);
      setReport(p => ({ ...p, upvotes: data.upvotes, has_upvoted: data.upvoted }));
    } catch { toast.error('Failed'); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await reportsAPI.addComment(id, { text: comment });
      setReport(p => ({ ...p, comments: [...(p.comments || []), data] }));
      setComment('');
      toast.success('Comment added');
    } catch { toast.error('Failed to add comment'); }
    finally { setSubmitting(false); }
  };

  const handleAdminUpdate = async () => {
    try {
      const fd = new FormData();
      fd.append('status', statusUpdate);
      if (adminNote) fd.append('admin_notes', adminNote);
      const { data } = await reportsAPI.update(id, { status: statusUpdate, admin_notes: adminNote });
      setReport(p => ({ ...p, status: statusUpdate, admin_notes: adminNote }));
      toast.success('Report updated!');
    } catch { toast.error('Update failed'); }
  };

  const timeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (loading) return <div className="loading-center"><div className="spinner" style={{ width: '3rem', height: '3rem' }} /></div>;
  if (!report) return null;

  return (
    <div className="page-content">
      <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--gray-500)', fontSize: '0.875rem', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', marginBottom: '1.5rem' }}>
        ← Back to Reports
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Main */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {report.image_url && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <img src={report.image_url} alt={report.title} style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }} />
            </div>
          )}

          <div className="card card-body">
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <span className={`badge status-${report.status}`}>{report.status.replace('_', ' ')}</span>
              <span className={`badge priority-${report.priority}`}>{report.priority}</span>
              <span className="badge badge-gray" style={{ textTransform: 'capitalize' }}>{report.category?.replace('_', ' ')}</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>{report.title}</h1>
            <p style={{ color: 'var(--gray-600)', lineHeight: 1.7, fontSize: '0.95rem' }}>{report.description}</p>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', fontSize: '0.82rem', color: 'var(--gray-400)' }}>
              <span>📍 {report.address}</span>
              <span>🕐 {timeAgo(report.created_at)}</span>
            </div>
          </div>

          {report.ai_category && (
            <div className="card card-body" style={{ background: 'var(--green-50)', border: '1.5px solid var(--green-100)' }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--green-800)', marginBottom: '0.75rem' }}>🤖 AI Classification</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                {[['Category', report.ai_category], ['Priority', report.ai_priority], ['Confidence', `${Math.round(report.ai_confidence * 100)}%`]].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--green-700)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{k}</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)', textTransform: 'capitalize', marginTop: '0.2rem' }}>{v}</div>
                  </div>
                ))}
              </div>
              {report.ai_description && <p style={{ marginTop: '0.75rem', fontSize: '0.82rem', color: 'var(--gray-600)', lineHeight: 1.6 }}>{report.ai_description}</p>}
            </div>
          )}

          {/* Comments */}
          <div className="card card-body">
            <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--gray-800)' }}>
              💬 Comments ({report.comments?.length || 0})
            </h3>
            {(report.comments || []).map(c => (
              <div key={c.id} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--gray-100)' }}>
                <div className="report-avatar" style={{ flexShrink: 0 }}>{c.user?.first_name?.[0] || c.user?.username?.[0]}</div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--gray-700)' }}>{c.user?.username} <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>{timeAgo(c.created_at)}</span></div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginTop: '0.25rem', lineHeight: 1.5 }}>{c.text}</div>
                </div>
              </div>
            ))}
            {(report.comments || []).length === 0 && <p style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>No comments yet. Be the first!</p>}
            <form onSubmit={handleComment} style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <input className="form-input" style={{ flex: 1 }} value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment…" />
              <button className="btn btn-primary" type="submit" disabled={submitting || !comment.trim()}>Post</button>
            </form>
          </div>

          {/* Status history */}
          {(report.status_updates || []).length > 0 && (
            <div className="card card-body">
              <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--gray-800)' }}>📋 Status History</h3>
              {report.status_updates.map(su => (
                <div key={su.id} style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', fontSize: '0.82rem' }}>
                  <span style={{ color: 'var(--gray-400)' }}>{timeAgo(su.created_at)}</span>
                  <span className={`badge status-${su.old_status}`}>{su.old_status.replace('_', ' ')}</span>
                  <span style={{ color: 'var(--gray-400)' }}>→</span>
                  <span className={`badge status-${su.new_status}`}>{su.new_status.replace('_', ' ')}</span>
                  {su.note && <span style={{ color: 'var(--gray-500)' }}>{su.note}</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card card-body">
            <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--gray-700)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Reporter</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="report-avatar" style={{ width: '2.5rem', height: '2.5rem', fontSize: '1rem' }}>{report.reporter?.first_name?.[0] || report.reporter?.username?.[0]}</div>
              <div>
                <div style={{ fontWeight: 600 }}>{report.reporter?.first_name} {report.reporter?.last_name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>@{report.reporter?.username}</div>
              </div>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
              <button className={`btn btn-sm ${report.has_upvoted ? 'btn-primary' : 'btn-secondary'}`} onClick={handleUpvote}>
                👍 {report.upvotes} Upvotes
              </button>
            </div>
          </div>

          {isAdmin && (
            <div className="card card-body">
              <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--gray-700)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Admin Actions</h3>
              <div className="form-group">
                <label className="form-label">Update Status</label>
                <select className="form-input form-select" value={statusUpdate} onChange={e => setStatusUpdate(e.target.value)}>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div className="form-group mt-4">
                <label className="form-label">Admin Notes</label>
                <textarea className="form-input form-textarea" value={adminNote} onChange={e => setAdminNote(e.target.value)} placeholder="Notes about this report…" style={{ minHeight: 80 }} />
              </div>
              <button className="btn btn-primary w-full mt-4" onClick={handleAdminUpdate}>Update Report</button>
            </div>
          )}

          <div className="card card-body" style={{ fontSize: '0.82rem', color: 'var(--gray-500)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '0.75rem', color: 'var(--gray-700)', fontSize: '0.85rem' }}>Details</h3>
            {[['ID', `#${report.id}`], ['Created', timeAgo(report.created_at)], ['Ward', report.ward_number || '—'], ['City', report.city || '—'], ['Lat/Lng', `${Number(report.latitude).toFixed(4)}, ${Number(report.longitude).toFixed(4)}`]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px solid var(--gray-100)', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--gray-600)' }}>{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '', city: user?.city || '', ward_number: user?.ward_number || '' });
  const [saving, setSaving] = useState(false);

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const save = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const { authAPI } = await import('../services/api');
      const { data } = await authAPI.updateProfile(form);
      updateUser(data);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="page-content" style={{ maxWidth: 720, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem', letterSpacing: '-0.02em' }}>My Profile</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {[['Total Reports', user?.total_reports, '#6366f1'], ['Resolved', user?.resolved_reports, '#16a34a'], ['Eco Points', user?.eco_points, '#f97316']].map(([k, v, c]) => (
          <div key={k} className="card card-body" style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: c }}>{v}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>{k}</div>
          </div>
        ))}
      </div>
      <div className="card card-body">
        <h2 style={{ fontWeight: 700, marginBottom: '1.5rem', color: 'var(--gray-800)' }}>Edit Profile</h2>
        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group"><label className="form-label">First Name</label><input className="form-input" name="first_name" value={form.first_name} onChange={handle} /></div>
            <div className="form-group"><label className="form-label">Last Name</label><input className="form-input" name="last_name" value={form.last_name} onChange={handle} /></div>
          </div>
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" name="phone" value={form.phone} onChange={handle} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group"><label className="form-label">City</label><input className="form-input" name="city" value={form.city} onChange={handle} /></div>
            <div className="form-group"><label className="form-label">Ward Number</label><input className="form-input" name="ward_number" value={form.ward_number} onChange={handle} /></div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
        </form>
      </div>
    </div>
  );
}

export function LeaderboardPage() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { authAPI } = require('../services/api');

  useEffect(() => {
    import('../services/api').then(({ authAPI }) => {
      authAPI.getLeaderboard().then(r => setLeaders(r.data)).finally(() => setLoading(false));
    });
  }, []);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="page-content" style={{ maxWidth: 720, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>🏆 Leaderboard</h1>
      <p style={{ color: 'var(--gray-500)', marginBottom: '2rem', fontSize: '0.9rem' }}>Top citizen champions by Eco Points</p>
      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {leaders.map((u, i) => (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', borderBottom: '1px solid var(--gray-100)', background: i < 3 ? 'var(--gray-50)' : 'white' }}>
              <div style={{ fontSize: i < 3 ? '1.5rem' : '1rem', fontWeight: 700, width: '2rem', textAlign: 'center', color: i < 3 ? undefined : 'var(--gray-400)' }}>{i < 3 ? medals[i] : i + 1}</div>
              <div className="report-avatar" style={{ width: '2.5rem', height: '2.5rem', fontSize: '1rem' }}>{u.first_name?.[0] || u.username?.[0]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'var(--gray-800)' }}>{u.first_name} {u.last_name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>@{u.username} &bull; {u.city}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--green-600)' }}>🌿 {u.eco_points}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)' }}>{u.total_reports} reports</div>
              </div>
            </div>
          ))}
          {leaders.length === 0 && <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--gray-400)' }}>No data yet. Submit reports to earn Eco Points!</div>}
        </div>
      )}
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: '2rem' }}>
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🌿</div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.5rem' }}>Page Not Found</h1>
      <p style={{ color: 'var(--gray-500)', marginBottom: '1.5rem' }}>The page you're looking for doesn't exist.</p>
      <a href="/" className="btn btn-primary">Go Home</a>
    </div>
  );
}

export default ReportDetailPage;

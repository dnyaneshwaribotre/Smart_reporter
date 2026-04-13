import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { reportsAPI, aiAPI } from '../services/api';
import './SubmitReportPage.css';

const CATEGORIES = [
  { value: 'garbage', label: '🗑️ Garbage / Waste' },
  { value: 'pothole', label: '🕳️ Pothole' },
  { value: 'drainage', label: '🚿 Drainage Issue' },
  { value: 'street_light', label: '💡 Street Light' },
  { value: 'water_leakage', label: '💧 Water Leakage' },
  { value: 'open_defecation', label: '🚽 Open Defecation' },
  { value: 'sewage', label: '🏚️ Sewage Problem' },
  { value: 'encroachment', label: '⚠️ Encroachment' },
  { value: 'other', label: '📋 Other' },
];

const STEPS = ['Details', 'Location', 'Photo', 'Review'];

export default function SubmitReportPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [locating, setLocating] = useState(false);
  const fileRef = useRef();

  const [form, setForm] = useState({
    title: '', description: '', category: '',
    latitude: '', longitude: '', address: '', ward_number: '', city: '',
    image: null,
  });

  const handle = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image' && files[0]) {
      setForm(p => ({ ...p, image: files[0] }));
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target.result);
      reader.readAsDataURL(files[0]);
    } else {
      setForm(p => ({ ...p, [name]: value }));
    }
  };

  const getLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm(p => ({ ...p, latitude, longitude }));
        // Reverse geocode with Nominatim (free)
        try {
          const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const geo = await resp.json();
          setForm(p => ({
            ...p,
            address: geo.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            city: geo.address?.city || geo.address?.town || geo.address?.village || '',
          }));
        } catch {
          setForm(p => ({ ...p, address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}` }));
        }
        toast.success('Location captured!');
        setLocating(false);
      },
      () => { toast.error('Could not get location'); setLocating(false); }
    );
  };

  const classifyWithAI = async () => {
    if (!form.title && !form.description) return;
    setAiLoading(true);
    try {
      const { data } = await aiAPI.classify({ title: form.title, description: form.description, category: form.category });
      setAiResult(data);
      if (data.category && !form.category) setForm(p => ({ ...p, category: data.category }));
      toast.success('AI classification complete! 🤖');
    } catch {
      toast.error('AI classification unavailable');
    } finally {
      setAiLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return form.title && form.description && form.category;
    if (step === 1) return form.latitude && form.longitude && form.address;
    return true;
  };

  const submit = async () => {
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== null && v !== '') fd.append(k, v); });
      const { data } = await reportsAPI.create(fd);
      toast.success('Report submitted! 🎉 +10 Eco Points');
      navigate(`/reports/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data ? JSON.stringify(err.response.data) : 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="submit-wrapper">
        {/* Header */}
        <div className="submit-header">
          <h1>Report an Issue</h1>
          <p>Help make your community cleaner. Our AI will auto-classify your report.</p>
        </div>

        {/* Stepper */}
        <div className="submit-stepper">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`submit-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
                <div className="submit-step-dot">
                  {i < step ? '✓' : i + 1}
                </div>
                <span>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`submit-step-line ${i < step ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="submit-body">
          {/* STEP 0: Details */}
          {step === 0 && (
            <div className="submit-step-content fade-in">
              <div className="card card-body">
                <h2 className="submit-section-title">Issue Details</h2>
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input className="form-input" name="title" value={form.title}
                    onChange={handle} placeholder="e.g. Large garbage pile near market" />
                </div>
                <div className="form-group mt-4">
                  <label className="form-label">Category *</label>
                  <div className="submit-category-grid">
                    {CATEGORIES.map(cat => (
                      <button key={cat.value}
                        className={`submit-category-btn ${form.category === cat.value ? 'selected' : ''}`}
                        onClick={() => setForm(p => ({ ...p, category: cat.value }))}>
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group mt-4">
                  <label className="form-label">Description *</label>
                  <textarea className="form-input form-textarea" name="description" value={form.description}
                    onChange={handle} placeholder="Describe the issue in detail. Our AI will analyze this to classify and prioritize your report."
                    style={{ minHeight: 120 }} />
                </div>

                {/* AI Classify */}
                <div className="submit-ai-section">
                  <button className="btn btn-secondary" onClick={classifyWithAI}
                    disabled={aiLoading || (!form.title && !form.description)}>
                    {aiLoading ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Analyzing…</> : '🤖 Auto-Classify with AI'}
                  </button>
                  {aiResult && (
                    <div className="submit-ai-result fade-in">
                      <div className="submit-ai-result-header">🤖 AI Analysis Complete</div>
                      <div className="submit-ai-result-grid">
                        <div><label>Category</label><span>{aiResult.category}</span></div>
                        <div><label>Priority</label><span className={`badge priority-${aiResult.priority}`}>{aiResult.priority}</span></div>
                        <div><label>Confidence</label><span>{Math.round((aiResult.confidence || 0) * 100)}%</span></div>
                      </div>
                      {aiResult.description && <p className="submit-ai-desc">{aiResult.description}</p>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: Location */}
          {step === 1 && (
            <div className="submit-step-content fade-in">
              <div className="card card-body">
                <h2 className="submit-section-title">Location</h2>
                <button className="btn btn-primary w-full" onClick={getLocation} disabled={locating}>
                  {locating
                    ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Getting Location…</>
                    : '📍 Use My Current Location'}
                </button>
                {form.latitude && (
                  <div className="submit-location-info fade-in">
                    <div className="submit-location-coords">
                      <span>Lat: {Number(form.latitude).toFixed(5)}</span>
                      <span>Lng: {Number(form.longitude).toFixed(5)}</span>
                    </div>
                    <p className="submit-location-address">{form.address}</p>
                  </div>
                )}
                <div className="form-group mt-4">
                  <label className="form-label">Address *</label>
                  <input className="form-input" name="address" value={form.address} onChange={handle}
                    placeholder="Enter address manually or use GPS" />
                </div>
                <div className="submit-location-grid">
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input className="form-input" name="city" value={form.city} onChange={handle} placeholder="Mumbai" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ward Number</label>
                    <input className="form-input" name="ward_number" value={form.ward_number} onChange={handle} placeholder="Ward 12" />
                  </div>
                </div>
                <div className="submit-coord-grid">
                  <div className="form-group">
                    <label className="form-label">Latitude *</label>
                    <input className="form-input" name="latitude" type="number" step="any" value={form.latitude} onChange={handle} placeholder="18.9220" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Longitude *</label>
                    <input className="form-input" name="longitude" type="number" step="any" value={form.longitude} onChange={handle} placeholder="72.8347" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Photo */}
          {step === 2 && (
            <div className="submit-step-content fade-in">
              <div className="card card-body">
                <h2 className="submit-section-title">Attach Photo <span style={{ fontWeight: 400, color: 'var(--gray-400)', fontSize: '0.875rem' }}>(optional but recommended)</span></h2>
                <div className={`submit-upload-zone ${imagePreview ? 'has-image' : ''}`}
                  onClick={() => fileRef.current.click()}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="submit-preview-img" />
                  ) : (
                    <div className="submit-upload-placeholder">
                      <span>📸</span>
                      <p>Click to upload a photo</p>
                      <span className="submit-upload-hint">PNG, JPG up to 10MB</span>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" name="image" accept="image/*" onChange={handle} style={{ display: 'none' }} />
                {imagePreview && (
                  <button className="btn btn-secondary btn-sm mt-2"
                    onClick={() => { setImagePreview(null); setForm(p => ({ ...p, image: null })); }}>
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Review */}
          {step === 3 && (
            <div className="submit-step-content fade-in">
              <div className="card card-body">
                <h2 className="submit-section-title">Review Your Report</h2>
                <div className="submit-review-grid">
                  <div className="submit-review-item">
                    <label>Title</label>
                    <span>{form.title}</span>
                  </div>
                  <div className="submit-review-item">
                    <label>Category</label>
                    <span className="badge badge-green">{form.category.replace('_', ' ')}</span>
                  </div>
                  <div className="submit-review-item">
                    <label>Description</label>
                    <span>{form.description}</span>
                  </div>
                  <div className="submit-review-item">
                    <label>Address</label>
                    <span>{form.address}</span>
                  </div>
                  {form.city && <div className="submit-review-item"><label>City</label><span>{form.city}</span></div>}
                  {form.ward_number && <div className="submit-review-item"><label>Ward</label><span>{form.ward_number}</span></div>}
                  {aiResult && (
                    <div className="submit-review-item submit-review-ai">
                      <label>AI Classification</label>
                      <div className="submit-ai-result-grid">
                        <div><label>Category</label><span>{aiResult.category}</span></div>
                        <div><label>Priority</label><span className={`badge priority-${aiResult.priority}`}>{aiResult.priority}</span></div>
                        <div><label>Confidence</label><span>{Math.round((aiResult.confidence || 0) * 100)}%</span></div>
                      </div>
                    </div>
                  )}
                  {imagePreview && (
                    <div className="submit-review-item">
                      <label>Photo</label>
                      <img src={imagePreview} alt="preview" style={{ maxWidth: 200, borderRadius: 8, marginTop: 8 }} />
                    </div>
                  )}
                </div>
                <div className="submit-review-points">
                  🌿 Submitting this report will earn you <strong>+10 Eco Points</strong>!
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="submit-nav">
            {step > 0 && (
              <button className="btn btn-secondary" onClick={() => setStep(p => p - 1)}>← Back</button>
            )}
            <div style={{ flex: 1 }} />
            {step < STEPS.length - 1 ? (
              <button className="btn btn-primary" onClick={() => setStep(p => p + 1)} disabled={!canProceed()}>
                Continue →
              </button>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={submit} disabled={loading}>
                {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Submitting…</> : '🚀 Submit Report'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

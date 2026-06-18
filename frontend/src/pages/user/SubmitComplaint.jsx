import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, AlertTriangle, CheckCircle2, FileText, Paperclip } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { CATEGORIES, PRIORITIES, formatFileSize, CATEGORY_ICONS } from '../../utils/helpers';

const STEPS = ['Details', 'Description', 'Attachments', 'Review'];

const SubmitComplaint = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [dragging, setDragging] = useState(false);

  const [form, setForm] = useState({
    title: '', category: '', priority: 'Medium',
    description: '', tags: '', files: [],
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const addFiles = (newFiles) => {
    const valid = Array.from(newFiles).filter((f) => f.size <= 10 * 1024 * 1024);
    const invalid = Array.from(newFiles).filter((f) => f.size > 10 * 1024 * 1024);
    if (invalid.length) toast.error(`${invalid.length} file(s) exceed 10MB limit`);
    setForm((f) => ({ ...f, files: [...f.files, ...valid].slice(0, 5) }));
  };

  const removeFile = (idx) => setForm((f) => ({ ...f, files: f.files.filter((_, i) => i !== idx) }));

  const validateStep = () => {
    const errs = {};
    if (step === 0) {
      if (!form.title.trim()) errs.title = 'Title is required';
      else if (form.title.trim().length < 10) errs.title = 'Title must be at least 10 characters';
      if (!form.category) errs.category = 'Please select a category';
    }
    if (step === 1) {
      if (!form.description.trim()) errs.description = 'Description is required';
      else if (form.description.trim().length < 20) errs.description = 'Please provide more detail (at least 20 characters)';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextStep = () => { if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length - 1)); };
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('description', form.description.trim());
      formData.append('category', form.category);
      formData.append('priority', form.priority);
      if (form.tags.trim()) formData.append('tags', form.tags.trim());
      form.files.forEach((f) => formData.append('attachments', f));

      const { data } = await api.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="page-container animate-up" style={{ maxWidth: 600, margin: '2rem auto' }}>
        <div className="glass-card-static" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{
            width: 72, height: 72,
            borderRadius: '50%',
            background: 'rgba(16,185,129,0.15)',
            border: '2px solid rgba(16,185,129,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem',
          }}>
            <CheckCircle2 size={36} color="var(--success)" />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8 }}>Complaint Submitted!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Your complaint has been registered and assigned to our team.
          </p>

          <div style={{
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 'var(--radius)', padding: '1rem', marginBottom: '1.5rem',
          }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Complaint ID</p>
            <p style={{ fontFamily: 'monospace', fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent-light)' }}>
              {success.complaintId}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate(`/complaints/${success._id}`)}>
              <FileText size={14} /> View Complaint
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/my-complaints')}>
              All My Complaints
            </button>
            <button className="btn btn-ghost" onClick={() => { setSuccess(null); setStep(0); setForm({ title: '', category: '', priority: 'Medium', description: '', tags: '', files: [] }); }}>
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade" style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Submit a Complaint</h1>
          <p className="page-subtitle">Describe your issue and we'll route it to the right team.</p>
        </div>
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', gap: 0, marginBottom: '2rem' }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 16px',
              background: i === step ? 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.15))'
                : i < step ? 'rgba(16,185,129,0.1)' : 'transparent',
              border: `1px solid ${i === step ? 'rgba(99,102,241,0.4)' : i < step ? 'rgba(16,185,129,0.3)' : 'var(--border)'}`,
              borderRadius: 'var(--radius)',
              flex: 1,
              transition: 'all 0.3s',
            }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.7rem', fontWeight: 700,
                background: i === step ? 'var(--accent)' : i < step ? 'var(--success)' : 'var(--bg-input)',
                color: i < step || i === step ? 'white' : 'var(--text-muted)',
                flexShrink: 0,
              }}>
                {i < step ? '✓' : i + 1}
              </div>
              <span style={{
                fontSize: '0.8rem', fontWeight: 600,
                color: i === step ? 'var(--text-primary)' : i < step ? 'var(--success)' : 'var(--text-muted)',
              }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ width: 8, height: 1, background: 'var(--border)', flexShrink: 0 }} />
            )}
          </div>
        ))}
      </div>

      {/* Form card */}
      <div className="glass-card-static" style={{ padding: '2rem' }}>
        {/* Step 0: Details */}
        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }} className="animate-up">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>Complaint Details</h2>

            <div className="form-group">
              <label className="form-label">Title <span className="required">*</span></label>
              <input
                id="complaint-title"
                name="title"
                className={`form-input ${errors.title ? 'error' : ''}`}
                placeholder="Brief summary of the issue (min 10 chars)"
                value={form.title}
                onChange={handleChange}
                maxLength={200}
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
              <span className="form-hint">{form.title.length}/200 characters</span>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Category <span className="required">*</span></label>
                <select
                  id="complaint-category"
                  name="category"
                  className={`form-select ${errors.category ? 'error' : ''}`}
                  value={form.category}
                  onChange={handleChange}
                >
                  <option value="">Select category…</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>
                  ))}
                </select>
                {errors.category && <span className="form-error">{errors.category}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  id="complaint-priority"
                  name="priority"
                  className="form-select"
                  value={form.priority}
                  onChange={handleChange}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <span className="form-hint">
                  {form.priority === 'Critical' ? '⚡ Response in 24h' :
                    form.priority === 'High' ? '🔥 Response in 3 days' :
                    form.priority === 'Medium' ? '📋 Response in 7 days' : '📝 Response in 14 days'}
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Tags (optional)</label>
              <input
                id="complaint-tags"
                name="tags"
                className="form-input"
                placeholder="e.g. billing, refund, account (comma-separated)"
                value={form.tags}
                onChange={handleChange}
              />
            </div>
          </div>
        )}

        {/* Step 1: Description */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} className="animate-up">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>Describe Your Issue</h2>
            <div className="form-group">
              <label className="form-label">Description <span className="required">*</span></label>
              <textarea
                id="complaint-description"
                name="description"
                className={`form-textarea ${errors.description ? 'error' : ''}`}
                style={{ minHeight: 180 }}
                placeholder="Please provide as much detail as possible: what happened, when it started, any steps you've already tried, and any relevant reference numbers..."
                value={form.description}
                onChange={handleChange}
                maxLength={2000}
              />
              {errors.description && <span className="form-error">{errors.description}</span>}
              <span className="form-hint">{form.description.length}/2000 characters</span>
            </div>

            <div style={{
              padding: '0.875rem',
              background: 'rgba(99,102,241,0.06)',
              border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: 'var(--radius)',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
            }}>
              💡 <strong style={{ color: 'var(--text-secondary)' }}>Tips for faster resolution:</strong>{' '}
              Include error messages, order/account IDs, dates, and specific steps to reproduce the issue.
            </div>
          </div>
        )}

        {/* Step 2: Attachments */}
        {step === 2 && (
          <div className="animate-up">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Attachments (Optional)</h2>

            <div
              className={`drop-zone ${dragging ? 'dragging' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
              onClick={() => document.getElementById('file-input').click()}
            >
              <input
                id="file-input"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.txt"
                onChange={(e) => addFiles(e.target.files)}
              />
              <div className="drop-zone-icon"><Upload size={32} /></div>
              <p className="drop-zone-text">
                <strong>Click to upload</strong> or drag and drop files here
              </p>
              <p className="drop-zone-hint">
                JPG, PNG, PDF, DOC — max 10MB per file, up to 5 files
              </p>
            </div>

            {form.files.length > 0 && (
              <div className="file-list">
                {form.files.map((f, i) => (
                  <div key={i} className="file-item">
                    <Paperclip size={14} style={{ color: 'var(--accent-light)', flexShrink: 0 }} />
                    <span className="file-item-name">{f.name}</span>
                    <span className="file-item-size">{formatFileSize(f.size)}</span>
                    <button className="btn-icon" onClick={() => removeFile(i)} style={{ padding: 4 }}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {form.files.length}/5 files attached
            </p>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="animate-up">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Review & Submit</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'Title', value: form.title },
                { label: 'Category', value: `${CATEGORY_ICONS[form.category]} ${form.category}` },
                { label: 'Priority', value: form.priority },
                { label: 'Tags', value: form.tags || '—' },
                { label: 'Attachments', value: form.files.length ? `${form.files.length} file(s)` : 'None' },
              ].map(({ label, value }) => (
                <div key={label} style={{
                  display: 'flex', gap: '1rem',
                  padding: '0.75rem 1rem',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', minWidth: 100, flexShrink: 0 }}>{label}</span>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 500 }}>{value}</span>
                </div>
              ))}
              <div style={{
                padding: '0.875rem 1rem',
                background: 'var(--bg-input)',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
              }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Description</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                  {form.description}
                </p>
              </div>
            </div>

            <div style={{
              marginTop: '1rem',
              padding: '0.875rem',
              background: 'rgba(16,185,129,0.06)',
              border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: 'var(--radius)',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
            }}>
              ✅ By submitting, you confirm the information is accurate. Your complaint will be auto-assigned to the appropriate agent.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
          <button
            className="btn btn-secondary"
            onClick={step === 0 ? () => navigate(-1) : prevStep}
          >
            {step === 0 ? 'Cancel' : '← Back'}
          </button>

          {step < STEPS.length - 1 ? (
            <button className="btn btn-primary" onClick={nextStep}>
              Continue →
            </button>
          ) : (
            <button
              id="complaint-submit"
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? <><div className="spinner spinner-sm" /> Submitting…</> : '🚀 Submit Complaint'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubmitComplaint;

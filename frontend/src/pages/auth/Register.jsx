import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Field = ({ icon: Icon, name, type = 'text', placeholder, value, onChange, error, showToggle }) => {
  const [showLocalPass, setShowLocalPass] = useState(false);
  return (
    <div className="form-group">
      <label className="form-label" style={{ textTransform: 'capitalize' }}>
        {name === 'confirmPassword' ? 'Confirm Password' : name === 'phone' ? 'Phone (optional)' : name}
      </label>
      <div style={{ position: 'relative' }}>
        <Icon size={16} style={{
          position: 'absolute', left: 13, top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--text-muted)', pointerEvents: 'none',
        }} />
        <input
          id={`register-${name}`}
          type={showToggle ? (showLocalPass ? 'text' : 'password') : type}
          name={name}
          className={`form-input ${error ? 'error' : ''}`}
          style={{ paddingLeft: 38, paddingRight: showToggle ? 38 : 14 }}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={name === 'confirmPassword' ? 'new-password' : name}
        />
        {showToggle && (
          <button type="button" onClick={() => setShowLocalPass((v) => !v)}
            style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0 }}>
            {showLocalPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
};

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    else if (form.name.trim().length < 2) errs.name = 'Name too short';
    if (!form.email) errs.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((e2) => ({ ...e2, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const user = await register({ name: form.name.trim(), email: form.email, password: form.password, phone: form.phone });
      toast.success(`Welcome to ComplaintPro, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-panel">
        <div className="auth-panel-content">
          <div className="auth-panel-logo">
            <div className="logo-mark">C</div>
            <span>ComplaintPro</span>
          </div>
          <h2>Your Voice Deserves to Be Heard</h2>
          <p>
            Join thousands of users who trust ComplaintPro to resolve
            their complaints quickly, transparently, and efficiently.
          </p>
          <div style={{
            padding: '1.5rem', background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-md)',
            marginTop: '2rem',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>⚡</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              After signing up, your complaints are automatically routed
              to the right specialist based on category and priority. Most issues
              resolved within 24 hours.
            </p>
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="auth-form-side">
        <div className="auth-form-container animate-up">
          <div className="auth-form-header">
            <h1>Create account</h1>
            <p>Fill in the details below to get started.</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <Field icon={User} name="name" placeholder="John Doe" value={form.name} onChange={handleChange} error={errors.name} />
            <Field icon={Mail} name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} error={errors.email} />
            <Field icon={Phone} name="phone" placeholder="+1 555-0000 (optional)" value={form.phone} onChange={handleChange} error={errors.phone} />
            <Field icon={Lock} name="password" placeholder="Min. 6 characters" showToggle value={form.password} onChange={handleChange} error={errors.password} />
            <Field icon={Lock} name="confirmPassword" placeholder="Repeat your password" showToggle value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />

            <button
              id="register-submit"
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
            >
              {loading ? <><div className="spinner spinner-sm" /> Creating account…</> : 'Create Account'}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-light)', fontWeight: 600 }}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Register;

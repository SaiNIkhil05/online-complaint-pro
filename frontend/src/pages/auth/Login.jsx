import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Shield, Zap, Clock, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const features = [
  { icon: Shield, text: 'Secure JWT-based authentication & role-based access' },
  { icon: Zap, text: 'Real-time complaint tracking and status updates' },
  { icon: Clock, text: 'Priority-based intelligent auto-routing to agents' },
  { icon: Users, text: 'Seamless communication between users and agents' },
];

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      const dest =
        user.role === 'admin'
          ? '/admin'
          : user.role === 'agent'
          ? '/agent'
          : '/dashboard';
      navigate(from || dest, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const creds = {
      admin: { email: 'admin@complaintpro.com', password: 'Admin@123' },
      agent: { email: 'sarah@complaintpro.com', password: 'Agent@123' },
      user:  { email: 'alice@example.com',       password: 'User@123' },
    };
    setForm(creds[role]);
    toast(`Demo ${role} credentials filled!`, { icon: '🔑' });
  };

  return (
    <div className="auth-page auth-page-single">
      {/* Centered form side */}
      <div className="auth-form-side">
        <div className="auth-form-container animate-up">
          {/* Logo */}
          <div className="auth-panel-logo" style={{ marginBottom: '2rem', justifyContent: 'center' }}>
            <div className="logo-mark">C</div>
            <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>ComplaintPro</span>
          </div>

          <div className="auth-form-header" style={{ textAlign: 'center' }}>
            <h1>Sign in</h1>
            <p>Welcome back! Please enter your credentials.</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}
                />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}
                />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  className="form-input"
                  style={{ paddingLeft: 38, paddingRight: 38 }}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{
                    position: 'absolute', right: 12, top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-muted)', padding: 0,
                  }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
            >
              {loading ? <><div className="spinner spinner-sm" /> Signing in…</> : 'Sign In'}
            </button>
          </form>

          {/* Quick-fill Demo accounts */}
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10
          }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>
              🔑 Quick Fill Demo Credentials
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['admin', 'agent', 'user'].map((role) => (
                <button
                  key={role}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fillDemo(role)}
                  style={{ textTransform: 'capitalize', fontSize: '0.72rem', flex: 1, justifyContent: 'center', padding: '6px' }}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="auth-switch" style={{ marginTop: '1.5rem' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-light)', fontWeight: 600 }}>
              Create one
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

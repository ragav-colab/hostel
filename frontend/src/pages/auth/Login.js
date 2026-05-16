import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { FiLock, FiUser, FiEye, FiEyeOff } from 'react-icons/fi';
import logo from '../../assets/bharathiar_logo.png';
import ilango from '../../assets/ilango_adigal.png';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error('Please enter username and password');
      return;
    }
    setLoading(true);
    try {
      const role = await login(form.username, form.password);
      toast.success('Login successful!');
      if (role === 'warden') navigate('/warden');
      else if (role === 'supervisor') navigate('/supervisor');
      else navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f2338 0%, #1a3a5c 50%, #0f2338 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background pattern */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `radial-gradient(circle at 20% 80%, rgba(200,152,42,0.08) 0%, transparent 50%),
                          radial-gradient(circle at 80% 20%, rgba(200,152,42,0.06) 0%, transparent 50%)`,
      }} />

      <div style={{
        display: 'flex', gap: '3rem', alignItems: 'center',
        width: '100%', maxWidth: 900,
        position: 'relative', zIndex: 1,
      }}>
        {/* Left – Branding */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <img src={logo} alt="Bharathiar University" style={{
            width: 100, height: 100, objectFit: 'contain',
            filter: 'drop-shadow(0 4px 20px rgba(200,152,42,0.4))',
            marginBottom: '1.25rem',
          }} />
          <div style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)', fontSize: '0.85rem', letterSpacing: '0.15em', marginBottom: 4 }}>
            BHARATHIAR UNIVERSITY
          </div>
          <div style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: '2rem', fontWeight: 700, lineHeight: 1.2, marginBottom: '0.5rem' }}>
            Elango Hostel
          </div>
          <div style={{ fontFamily: 'var(--font-tamil)', color: 'rgba(255,255,255,0.5)', fontSize: '1rem', marginBottom: '2rem' }}>
            இளங்கோ விடுதி மேலாண்மை அமைப்பு
          </div>

          <div style={{
            width: 140, height: 180, borderRadius: 12,
            overflow: 'hidden',
            border: '3px solid rgba(200,152,42,0.4)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
          }}>
            <img src={ilango} alt="Ilango Adigal" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
          </div>
          <div style={{ color: 'var(--accent)', fontFamily: 'var(--font-tamil)', fontSize: '0.85rem', marginTop: '0.75rem' }}>
            இளங்கோ அடிகள்
          </div>
          <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem', marginTop: '0.25rem', fontStyle: 'italic' }}>
            Patron of Elango Hostel
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 400, background: 'rgba(200,152,42,0.2)' }} />

        {/* Right – Login Form */}
        <div style={{
          flex: 1, background: 'rgba(255,253,247,0.04)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(200,152,42,0.2)',
          borderRadius: 20, padding: '2.5rem',
        }}>
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: '1.5rem', marginBottom: 4 }}>
              Welcome Back
            </div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.875rem' }}>
              Sign in to your hostel portal
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Username */}
            <div className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)' }}>Username</label>
              <div style={{ position: 'relative' }}>
                <FiUser style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(200,152,42,0.3)',
                    color: '#fff', paddingLeft: 38,
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
                <input
                  type={showPw ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(200,152,42,0.3)',
                    color: '#fff', paddingLeft: 38, paddingRight: 40,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '0.85rem',
                background: 'linear-gradient(135deg, var(--accent-dark), var(--accent))',
                color: '#fff', border: 'none', borderRadius: 'var(--radius)',
                fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: '1rem',
                opacity: loading ? 0.7 : 1,
                transition: 'all 0.2s',
                letterSpacing: '0.05em',
              }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Demo credentials */}
          <div style={{
            marginTop: '2rem', padding: '1rem',
            background: 'rgba(200,152,42,0.08)',
            border: '1px solid rgba(200,152,42,0.2)',
            borderRadius: 'var(--radius)',
          }}>
            <div style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              DEMO CREDENTIALS
            </div>
            {[
              { role: 'Warden', user: 'warden', pw: 'warden123' },
              { role: 'Supervisor', user: 'supervisor', pw: 'super123' },
              { role: 'Student', user: 'student001', pw: 'student123' },
            ].map(c => (
              <div key={c.role} style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', marginBottom: 2 }}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>{c.role}:</span> {c.user} / {c.pw}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

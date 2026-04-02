import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AuthService, type Signup as SignupCredentials } from '../services/auth';
import { Mail, Lock, User, ArrowRight, Workflow } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '', displayName: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const credentials: SignupCredentials = {
      email: formData.email,
      password: formData.password,
      displayName: formData.displayName,
    };
    const response = await AuthService.signUp(credentials);
    setLoading(false);
    if (!response.success) {
      setError(response.error ?? 'Sign up failed. Please try again.');
      return;
    }
    navigate('/login');
  };

  return (
    <div className="auth-bg">
      <div className="auth-card animate-scale-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <div style={{
            width: 38, height: 38,
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            borderRadius: 'var(--radius-sm)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'
          }}>
            <Workflow size={20} />
          </div>
          <span style={{
            fontSize: '1.3rem', fontWeight: 800,
            background: 'linear-gradient(135deg, var(--text-primary), var(--accent-primary-hover))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>TaskFlow</span>
        </div>

        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Get started with TaskFlow today</p>

        <form onSubmit={submit}>
          {error && (
            <div style={{
              padding: '10px 14px', marginBottom: 16,
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: 'var(--radius-sm)',
              color: '#f87171', fontSize: '0.8rem', fontWeight: 500
            }}>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="input-label">Display Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)'
              }} />
              <input
                type="text"
                className="input-field"
                style={{ paddingLeft: 38 }}
                placeholder="John Doe"
                value={formData.displayName}
                onChange={(e) => handleChange('displayName', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="input-label">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)'
              }} />
              <input
                type="email"
                className="input-field"
                style={{ paddingLeft: 38 }}
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="input-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)'
              }} />
              <input
                type="password"
                className="input-field"
                style={{ paddingLeft: 38 }}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={!formData.email || !formData.password || loading}
            style={{ width: '100%', marginTop: 8, padding: '12px 20px', fontSize: '0.95rem' }}
          >
            {loading ? (
              <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
            ) : (
              <>Create Account <ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <p style={{
          textAlign: 'center', marginTop: 20,
          fontSize: '0.85rem', color: 'var(--text-secondary)'
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{
            color: 'var(--accent-primary-hover)', fontWeight: 600, textDecoration: 'none'
          }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

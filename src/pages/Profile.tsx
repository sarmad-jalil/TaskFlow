import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ProfileService, type Profile, type ProfileUpdate } from '../services/profiles';
import { User, Mail, Calendar, Save, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProfileUpdate>({ display_name: '', avatar_url: '' });

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    const res = await ProfileService.getProfile();
    if (res.success) {
      setProfile(res.data);
      setForm({
        display_name: res.data.display_name || '',
        avatar_url: res.data.avatar_url || '',
      });
    }
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await ProfileService.updateProfile(form);
    setSaving(false);
    if (res.success) {
      setProfile(res.data);
      toast.success('Profile updated successfully!');
    } else {
      toast.error(res.error);
    }
  };

  if (loading) {
    return <div className="loading-screen" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  const avatarUrl = form.avatar_url;
  const initials = (form.display_name || user?.email || '?').charAt(0).toUpperCase();

  return (
    <div className="animate-fade-in" style={{ maxWidth: 600 }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 28 }}>Profile</h1>

      {/* Avatar & Name Card */}
      <div className="glass-card" style={{
        padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20,
      }}>
        <div style={{
          width: 90, height: 90, borderRadius: '50%',
          background: avatarUrl ? `url(${avatarUrl}) center/cover` :
            'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2rem', fontWeight: 800, color: 'white',
          marginBottom: 16, border: '3px solid var(--glass-border)',
        }}>
          {!avatarUrl && initials}
        </div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
          {form.display_name || 'No display name'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>
          {user?.email}
        </p>
      </div>

      {/* Edit Form */}
      <div className="glass-card" style={{ padding: 28 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Edit Profile</h3>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="input-label">Display Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)',
              }} />
              <input
                className="input-field"
                style={{ paddingLeft: 38 }}
                placeholder="Your display name"
                value={form.display_name}
                onChange={(e) => setForm({ ...form, display_name: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="input-label">Avatar URL</label>
            <input
              className="input-field"
              placeholder="https://example.com/avatar.jpg"
              value={form.avatar_url}
              onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
            />
            <p style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: 6 }}>
              Paste a URL to an image for your avatar
            </p>
          </div>

          <div className="form-group">
            <label className="input-label">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)',
              }} />
              <input
                className="input-field"
                style={{ paddingLeft: 38, opacity: 0.6 }}
                value={user?.email || ''}
                disabled
              />
            </div>
          </div>

          <div className="form-group">
            <label className="input-label">Member Since</label>
            <div style={{ position: 'relative' }}>
              <Calendar size={16} style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)',
              }} />
              <input
                className="input-field"
                style={{ paddingLeft: 38, opacity: 0.6 }}
                value={profile?.created_at
                  ? new Date(profile.created_at).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric',
                    })
                  : '—'}
                disabled
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={saving}
            style={{ width: '100%', marginTop: 8, padding: '12px 20px' }}>
            {saving ? <Loader size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}

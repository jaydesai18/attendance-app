import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', department: user?.department || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const setPw = (k) => (e) => setPwForm(f => ({ ...f, [k]: e.target.value }));

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setLoading(true);
    try {
      const res = await usersAPI.update(user._id, form);
      updateUser(res.data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!pwForm.password) { toast.error('New password is required'); return; }
    if (pwForm.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (pwForm.password !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setPwLoading(true);
    try {
      await usersAPI.update(user._id, { password: pwForm.password });
      setPwForm({ password: '', confirmPassword: '' });
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed');
    } finally {
      setPwLoading(false);
    }
  };

  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      {/* Profile Header */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: 26, fontWeight: 800, flexShrink: 0,
          }}>{initials}</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--gray-900)' }}>{user?.name}</div>
            <div style={{ color: 'var(--gray-500)', fontSize: 13 }}>{user?.email}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <span className={`badge badge-${user?.role}`}>{user?.role}</span>
              {user?.department && <span className="badge badge-gray">{user.department}</span>}
              <span className="badge badge-success">● Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'white', padding: 4, borderRadius: 10, border: '1px solid var(--gray-200)' }}>
        {[
          { key: 'profile', label: '👤 Profile Info' },
          { key: 'password', label: '🔐 Change Password' },
        ].map(tab => (
          <button
            key={tab.key}
            className={`btn ${activeTab === tab.key ? 'btn-primary' : 'btn-ghost'}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Info Tab */}
      {activeTab === 'profile' && (
        <div className="card">
          <div className="card-header"><div className="card-title">Edit Profile</div></div>
          <form onSubmit={handleProfileUpdate}>
            <div className="form-group">
              <label className="form-label">Full Name <span className="required">*</span></label>
              <input type="text" className="form-control" value={form.name} onChange={set('name')} placeholder="John Doe" />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" value={user?.email} disabled style={{ background: 'var(--gray-50)', color: 'var(--gray-400)' }} />
              <div style={{ fontSize: 11, color: 'var(--gray-400)', marginTop: 4 }}>Email cannot be changed from this page.</div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Department</label>
                <input type="text" className="form-control" value={form.department} onChange={set('department')} placeholder="Engineering, HR, Sales..." />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-control" value={form.phone} onChange={set('phone')} placeholder="+1 234 567 890" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <input type="text" className="form-control" value={user?.role} disabled style={{ background: 'var(--gray-50)', color: 'var(--gray-400)', textTransform: 'capitalize' }} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Saving...' : '💾 Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <div className="card">
          <div className="card-header"><div className="card-title">Change Password</div></div>
          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label">New Password <span className="required">*</span></label>
              <input type="password" className="form-control" value={pwForm.password} onChange={setPw('password')} placeholder="Min. 6 characters" />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password <span className="required">*</span></label>
              <input type="password" className="form-control" value={pwForm.confirmPassword} onChange={setPw('confirmPassword')} placeholder="Re-enter new password" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={pwLoading}>
              {pwLoading ? '⏳ Updating...' : '🔐 Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI, authAPI } from '../utils/api';
import toast from 'react-hot-toast';

const ROLES = ['admin', 'manager', 'staff'];

function UserModal({ user: editUser, onClose, onSave, currentUserRole }) {
  const isEdit = !!editUser;
  const [form, setForm] = useState(
    isEdit
      ? { name: editUser.name, email: editUser.email, department: editUser.department || '', phone: editUser.phone || '', role: editUser.role, isActive: editUser.isActive }
      : { name: '', email: '', password: '', department: '', phone: '', role: 'staff' }
  );
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) { toast.error('Name and email are required'); return; }
    if (!isEdit && !form.password) { toast.error('Password is required'); return; }
    setLoading(true);
    try {
      if (isEdit) {
        await usersAPI.update(editUser._id, form);
        toast.success('User updated');
      } else {
        await authAPI.createUser(form);
        toast.success('User created');
      }
      onSave();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving user');
    } finally {
      setLoading(false);
    }
  };

  const availableRoles = currentUserRole === 'admin' ? ROLES : ['staff'];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{isEdit ? '✏️ Edit User' : '➕ Add New User'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name <span className="required">*</span></label>
                <input type="text" className="form-control" value={form.name} onChange={set('name')} placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label className="form-label">Email <span className="required">*</span></label>
                <input type="email" className="form-control" value={form.email} onChange={set('email')} placeholder="john@example.com" disabled={isEdit && currentUserRole !== 'admin'} />
              </div>
            </div>
            {!isEdit && (
              <div className="form-group">
                <label className="form-label">Password <span className="required">*</span></label>
                <input type="password" className="form-control" value={form.password} onChange={set('password')} placeholder="Min. 6 characters" />
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Department</label>
                <input type="text" className="form-control" value={form.department} onChange={set('department')} placeholder="Engineering, HR..." />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input type="text" className="form-control" value={form.phone} onChange={set('phone')} placeholder="+1 234 567 890" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-control" value={form.role} onChange={set('role')} disabled={isEdit && currentUserRole !== 'admin'}>
                  {availableRoles.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                </select>
              </div>
              {isEdit && currentUserRole === 'admin' && (
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 24 }}>
                  <input type="checkbox" id="isActive" checked={form.isActive} onChange={set('isActive')} />
                  <label htmlFor="isActive" style={{ cursor: 'pointer', fontSize: 14 }}>Account Active</label>
                </div>
              )}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? '💾 Save Changes' : '➕ Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ user, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);
  const handleDelete = async () => {
    setLoading(true);
    await onConfirm();
    setLoading(false);
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">🗑️ Delete User</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--gray-600)' }}>Are you sure you want to delete <strong>{user?.name}</strong>? This action cannot be undone.</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={loading}>{loading ? 'Deleting...' : '🗑️ Delete'}</button>
        </div>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await usersAPI.getAll();
      setUsers(res.data.users || []);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  useEffect(() => {
    let list = [...users];
    if (search) list = list.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
    if (roleFilter) list = list.filter(u => u.role === roleFilter);
    setFiltered(list);
  }, [users, search, roleFilter]);

  const handleDelete = async () => {
    try {
      await usersAPI.delete(deleteUser._id);
      toast.success('User deleted');
      setDeleteUser(null);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const initials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">👥 User Management</div><div className="card-subtitle">{filtered.length} users found</div></div>
          <button className="btn btn-primary" onClick={() => { setEditUser(null); setShowModal(true); }}>
            ➕ Add User
          </button>
        </div>

        <div className="filter-bar">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input type="text" className="form-control search-input" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {currentUser.role === 'admin' && (
            <select className="form-control" style={{ width: 'auto' }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          )}
        </div>

        {loading ? (
          <div className="loading-screen" style={{ minHeight: 200 }}><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">👤</div><p>No users found</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                          {initials(u.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{u.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td>{u.department || '—'}</td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {u.isActive ? '● Active' : '● Inactive'}
                      </span>
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => { setEditUser(u); setShowModal(true); }}>✏️ Edit</button>
                        {currentUser.role === 'admin' && u._id !== currentUser._id && (
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteUser(u)}>🗑️</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <UserModal
          user={editUser}
          onClose={() => { setShowModal(false); setEditUser(null); }}
          onSave={loadUsers}
          currentUserRole={currentUser.role}
        />
      )}
      {deleteUser && (
        <DeleteConfirmModal user={deleteUser} onClose={() => setDeleteUser(null)} onConfirm={handleDelete} />
      )}
    </div>
  );
}

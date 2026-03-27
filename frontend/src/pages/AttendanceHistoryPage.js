import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { attendanceAPI, usersAPI } from '../utils/api';
import { format } from 'date-fns';

export default function AttendanceHistoryPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ startDate: '', endDate: '', userId: '' });
  const [staffList, setStaffList] = useState([]);

  const canViewAll = user.role === 'admin' || user.role === 'manager';

  const loadStaff = useCallback(async () => {
    if (!canViewAll) return;
    try {
      const res = await usersAPI.getAll();
      setStaffList(res.data.users?.filter(u => u.role === 'staff') || []);
    } catch (err) {}
  }, [canViewAll]);

  useEffect(() => { loadStaff(); }, [loadStaff]);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.userId && canViewAll) params.userId = filters.userId;
      const res = await attendanceAPI.getHistory(params);
      setRecords(res.data.attendance || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, filters, canViewAll]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  const setFilter = (key) => (e) => {
    setFilters(f => ({ ...f, [key]: e.target.value }));
    setPage(1);
  };

  const calcDuration = (r) => {
    if (!r.checkIn || !r.checkOut) return '—';
    const ms = new Date(r.checkOut) - new Date(r.checkIn);
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}h ${m}m`;
  };

  return (
    <div>
      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><div className="card-title">🔍 Filter Records</div></div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          {canViewAll && (
            <div className="form-group" style={{ marginBottom: 0, minWidth: 180 }}>
              <label className="form-label">Staff Member</label>
              <select className="form-control" value={filters.userId} onChange={setFilter('userId')}>
                <option value="">All Staff</option>
                {staffList.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">From Date</label>
            <input type="date" className="form-control" value={filters.startDate} onChange={setFilter('startDate')} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">To Date</label>
            <input type="date" className="form-control" value={filters.endDate} onChange={setFilter('endDate')} />
          </div>
          <button className="btn btn-outline" onClick={() => { setFilters({ startDate: '', endDate: '', userId: '' }); setPage(1); }}>
            ✕ Clear
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">📋 Attendance Records</div>
            <div className="card-subtitle">Page {page} of {totalPages}</div>
          </div>
        </div>

        {loading ? (
          <div className="loading-screen" style={{ minHeight: 200 }}><div className="spinner" /></div>
        ) : records.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📭</div><p>No attendance records found</p></div>
        ) : (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {canViewAll && <th>Staff Name</th>}
                    {canViewAll && <th>Department</th>}
                    <th>Date</th>
                    <th>Check-In</th>
                    <th>Check-Out</th>
                    <th>Duration</th>
                    <th>Total Hours</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r._id}>
                      {canViewAll && <td><strong>{r.user?.name || '—'}</strong></td>}
                      {canViewAll && <td>{r.user?.department || '—'}</td>}
                      <td>{r.date}</td>
                      <td>{r.checkIn ? format(new Date(r.checkIn), 'hh:mm a') : '—'}</td>
                      <td>{r.checkOut ? format(new Date(r.checkOut), 'hh:mm a') : '—'}</td>
                      <td>{calcDuration(r)}</td>
                      <td>{r.totalHours ? `${r.totalHours}h` : '—'}</td>
                      <td>
                        <span className={`badge ${r.status === 'checked-in' ? 'badge-warning' : 'badge-success'}`}>
                          {r.status === 'checked-in' ? '🟡 Active' : '✅ Done'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const p = i + 1;
                  return <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>;
                })}
                <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

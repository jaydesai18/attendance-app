import React, { useState, useEffect, useCallback } from 'react';
import { attendanceAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ startDate: '', endDate: '' });
  const [search, setSearch] = useState('');

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const res = await attendanceAPI.getReport(params);
      setReport(res.data.report || []);
    } catch (err) {
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { loadReport(); }, [loadReport]);

  const filtered = report.filter(r =>
    !search || r.user?.name?.toLowerCase().includes(search.toLowerCase()) || r.user?.department?.toLowerCase().includes(search.toLowerCase())
  );

  const totals = filtered.reduce((acc, r) => ({
    totalDays: acc.totalDays + r.totalDays,
    completedDays: acc.completedDays + r.completedDays,
    totalHours: acc.totalHours + r.totalHours,
  }), { totalDays: 0, completedDays: 0, totalHours: 0 });

  return (
    <div>
      {/* Summary Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { icon: '👥', label: 'Staff Tracked', value: filtered.length, bg: '#ede9fe', color: '#6d28d9' },
          { icon: '📅', label: 'Total Attendance Days', value: totals.totalDays, bg: '#dbeafe', color: '#1d4ed8' },
          { icon: '✅', label: 'Completed Days', value: totals.completedDays, bg: '#d1fae5', color: '#065f46' },
          { icon: '⏱️', label: 'Total Hours Logged', value: totals.totalHours.toFixed(1) + 'h', bg: '#fef3c7', color: '#92400e' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div><div className="card-title">📊 Staff Attendance Report</div><div className="card-subtitle">Summary per staff member</div></div>
        </div>

        {/* Filters */}
        <div className="filter-bar" style={{ marginBottom: 16 }}>
          <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
            <span className="search-icon">🔍</span>
            <input type="text" className="form-control search-input" placeholder="Search staff..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div>
            <label className="form-label" style={{ marginBottom: 4 }}>From</label>
            <input type="date" className="form-control" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} />
          </div>
          <div>
            <label className="form-label" style={{ marginBottom: 4 }}>To</label>
            <input type="date" className="form-control" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} />
          </div>
          <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => setFilters({ startDate: '', endDate: '' })}>✕ Clear</button>
        </div>

        {loading ? (
          <div className="loading-screen" style={{ minHeight: 200 }}><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📭</div><p>No report data found</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Department</th>
                  <th>Total Days</th>
                  <th>Completed Days</th>
                  <th>Total Hours</th>
                  <th>Avg Hours/Day</th>
                  <th>Completion Rate</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => {
                  const rate = r.totalDays > 0 ? Math.round((r.completedDays / r.totalDays) * 100) : 0;
                  const avgHours = r.completedDays > 0 ? (r.totalHours / r.completedDays).toFixed(1) : 0;
                  return (
                    <tr key={r.user?._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{r.user?.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{r.user?.email}</div>
                      </td>
                      <td>{r.user?.department || '—'}</td>
                      <td>{r.totalDays}</td>
                      <td>{r.completedDays}</td>
                      <td>{r.totalHours}h</td>
                      <td>{avgHours}h</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, background: 'var(--gray-200)', borderRadius: 99, height: 6, overflow: 'hidden' }}>
                            <div style={{ width: `${rate}%`, background: rate >= 80 ? 'var(--success)' : rate >= 60 ? 'var(--warning)' : 'var(--danger)', height: '100%', borderRadius: 99 }} />
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 700, minWidth: 36 }}>{rate}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

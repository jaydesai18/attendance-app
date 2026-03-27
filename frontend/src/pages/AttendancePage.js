import React, { useState, useEffect, useCallback } from 'react';
import { attendanceAPI } from '../utils/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AttendancePage() {
  const [attendance, setAttendance] = useState(null);
  const [status, setStatus] = useState('not-checked-in');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadStatus = useCallback(async () => {
    try {
      const res = await attendanceAPI.getToday();
      setAttendance(res.data.attendance);
      setStatus(res.data.status);
    } catch (err) {
      toast.error('Failed to load attendance status');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceAPI.checkIn();
      setAttendance(res.data.attendance);
      setStatus('checked-in');
      toast.success('✅ Checked in successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceAPI.checkOut();
      setAttendance(res.data.attendance);
      setStatus('checked-out');
      toast.success('👋 Checked out successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  const getDuration = () => {
    if (!attendance?.checkIn) return null;
    const end = attendance.checkOut ? new Date(attendance.checkOut) : new Date();
    const ms = end - new Date(attendance.checkIn);
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) return <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div>;

  const statusLabel = { 'not-checked-in': 'Not Checked In', 'checked-in': 'Currently Working', 'checked-out': 'Shift Completed' };
  const statusColor = { 'not-checked-in': '⚫', 'checked-in': '🟢', 'checked-out': '✅' };

  return (
    <div>
      {/* Check-in Card */}
      <div className="checkin-card">
        <div style={{ fontSize: 13, opacity: 0.8 }}>Today — {format(new Date(), 'EEEE, MMMM do yyyy')}</div>
        <div className="checkin-time">{format(time, 'hh:mm:ss')}</div>
        <div className="checkin-date">{format(time, 'a')}</div>

        <div className="checkin-status-badge">
          {statusColor[status]} {statusLabel[status]}
        </div>

        <div className="checkin-actions">
          <button
            className="checkin-btn check-in"
            onClick={handleCheckIn}
            disabled={actionLoading || status === 'checked-in' || status === 'checked-out'}
          >
            {actionLoading && status === 'not-checked-in' ? '⏳ Checking in...' : '🟢 Check In'}
          </button>
          <button
            className="checkin-btn check-out"
            onClick={handleCheckOut}
            disabled={actionLoading || status !== 'checked-in'}
          >
            {actionLoading && status === 'checked-in' ? '⏳ Checking out...' : '🔴 Check Out'}
          </button>
        </div>
      </div>

      {/* Today's Summary */}
      {attendance && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><div className="card-title">📊 Today's Summary</div></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
            {[
              { label: 'Check-In Time', value: attendance.checkIn ? format(new Date(attendance.checkIn), 'hh:mm:ss a') : '—', icon: '🟢' },
              { label: 'Check-Out Time', value: attendance.checkOut ? format(new Date(attendance.checkOut), 'hh:mm:ss a') : '—', icon: '🔴' },
              { label: 'Duration', value: getDuration() || '—', icon: '⏱️' },
              { label: 'Total Hours', value: attendance.totalHours ? `${attendance.totalHours}h` : 'In Progress', icon: '📈' },
            ].map(item => (
              <div key={item.label} style={{ background: 'var(--gray-50)', borderRadius: 8, padding: '14px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{item.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--gray-900)' }}>{item.value}</div>
                <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rules */}
      <div className="card">
        <div className="card-header"><div className="card-title">ℹ️ Attendance Rules</div></div>
        <ul style={{ paddingLeft: 20, color: 'var(--gray-600)', fontSize: 13.5, lineHeight: 2 }}>
          <li>You can only check in once per day.</li>
          <li>You must check out before the end of the day.</li>
          <li>You cannot check in again after checking out.</li>
          <li>Contact your manager if you missed your check-in.</li>
        </ul>
      </div>
    </div>
  );
}

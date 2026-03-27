import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI, attendanceAPI } from '../utils/api';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    try {
      if (user.role === 'staff') {
        const [todayRes, historyRes] = await Promise.all([
          attendanceAPI.getToday(),
          attendanceAPI.getHistory({ limit: 5 }),
        ]);
        setTodayAttendance(todayRes.data.attendance);
        setRecentActivity(historyRes.data.attendance || []);
        const thisMonth = historyRes.data.attendance?.filter(a => {
          const d = new Date(a.date);
          const now = new Date();
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        setStats({
          totalDays: historyRes.data.total || 0,
          thisMonth: thisMonth?.length || 0,
          totalHours: historyRes.data.attendance?.reduce((s, a) => s + (a.totalHours || 0), 0).toFixed(1) || 0,
          status: todayRes.data.status,
        });
      } else {
        const [usersRes, attendanceRes] = await Promise.all([
          usersAPI.getAll(),
          attendanceAPI.getHistory({ limit: 10 }),
        ]);
        const today = new Date().toISOString().split('T')[0];
        const todayRecords = attendanceRes.data.attendance?.filter(a => a.date === today) || [];
        setStats({
          totalUsers: usersRes.data.count || 0,
          staffCount: usersRes.data.users?.filter(u => u.role === 'staff').length || 0,
          checkedInToday: todayRecords.filter(a => a.status === 'checked-in').length,
          completedToday: todayRecords.filter(a => a.status === 'checked-out').length,
        });
        setRecentActivity(attendanceRes.data.attendance || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        borderRadius: 12, padding: '24px 28px', color: 'white', marginBottom: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
      }}>
        <div>
          <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 4 }}>
            {format(new Date(), 'EEEE, MMMM do yyyy')}
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>
            {greeting()}, {user.name?.split(' ')[0]}! 👋
          </h2>
          <p style={{ opacity: 0.8, marginTop: 4, fontSize: 13 }}>
            {user.role === 'staff' ? "Here's your attendance overview." : "Here's what's happening with your team today."}
          </p>
        </div>
        {user.role === 'staff' && (
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '12px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 4 }}>Today's Status</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 700 }}>
              <span className={`status-dot ${todayAttendance ? 'online' : 'offline'}`} />
              {todayAttendance?.status === 'checked-in' ? 'Checked In' : todayAttendance?.status === 'checked-out' ? 'Checked Out' : 'Not Checked In'}
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      {user.role === 'staff' ? (
        <div className="stats-grid">
          {[
            { icon: '📅', label: 'Total Days', value: stats.totalDays, bg: '#ede9fe', color: '#6d28d9' },
            { icon: '📆', label: 'This Month', value: stats.thisMonth, bg: '#dbeafe', color: '#1d4ed8' },
            { icon: '⏱️', label: 'Total Hours (recent)', value: stats.totalHours + 'h', bg: '#d1fae5', color: '#065f46' },
            { icon: '✅', label: "Today's Status", value: stats.status === 'checked-in' ? 'Active' : stats.status === 'checked-out' ? 'Done' : 'Absent', bg: '#fef3c7', color: '#92400e' },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
              <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="stats-grid">
          {[
            { icon: '👥', label: 'Total Users', value: stats.totalUsers, bg: '#ede9fe', color: '#6d28d9' },
            { icon: '👤', label: 'Staff Members', value: stats.staffCount, bg: '#dbeafe', color: '#1d4ed8' },
            { icon: '🟢', label: 'Checked In Today', value: stats.checkedInToday, bg: '#d1fae5', color: '#065f46' },
            { icon: '✅', label: 'Completed Today', value: stats.completedToday, bg: '#fef3c7', color: '#92400e' },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
              <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions + Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
        {/* Quick Actions */}
        <div className="card">
          <div className="card-header"><div className="card-title">Quick Actions</div></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {user.role === 'staff' && (
              <>
                <Link to="/attendance" className="btn btn-primary">⏰ Check-In / Check-Out</Link>
                <Link to="/attendance-history" className="btn btn-outline">📋 View History</Link>
                <Link to="/profile" className="btn btn-outline">👤 My Profile</Link>
              </>
            )}
            {user.role === 'manager' && (
              <>
                <Link to="/staff" className="btn btn-primary">👥 View Staff</Link>
                <Link to="/attendance-history" className="btn btn-outline">📋 Attendance Log</Link>
                <Link to="/reports" className="btn btn-outline">📊 Reports</Link>
              </>
            )}
            {user.role === 'admin' && (
              <>
                <Link to="/users" className="btn btn-primary">👥 Manage Users</Link>
                <Link to="/attendance-history" className="btn btn-outline">📋 Attendance Log</Link>
                <Link to="/reports" className="btn btn-outline">📊 Reports</Link>
              </>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Recent Activity</div><div className="card-subtitle">Latest attendance records</div></div>
          </div>
          {recentActivity.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📭</div><p>No recent activity</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {user.role !== 'staff' && <th>Staff</th>}
                    <th>Date</th>
                    <th>Check-In</th>
                    <th>Check-Out</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.slice(0, 7).map(a => (
                    <tr key={a._id}>
                      {user.role !== 'staff' && <td><strong>{a.user?.name}</strong></td>}
                      <td>{a.date}</td>
                      <td>{a.checkIn ? format(new Date(a.checkIn), 'hh:mm a') : '—'}</td>
                      <td>{a.checkOut ? format(new Date(a.checkOut), 'hh:mm a') : '—'}</td>
                      <td>
                        <span className={`badge ${a.status === 'checked-in' ? 'badge-warning' : 'badge-success'}`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gray-50)', textAlign: 'center', padding: 20 }}>
      <div>
        <div style={{ fontSize: 72, marginBottom: 16 }}>🔍</div>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: 'var(--gray-900)', marginBottom: 8 }}>404 — Page Not Found</h1>
        <p style={{ color: 'var(--gray-500)', marginBottom: 24 }}>The page you're looking for doesn't exist.</p>
        <Link to="/dashboard" className="btn btn-primary btn-lg">🏠 Go to Dashboard</Link>
      </div>
    </div>
  );
}

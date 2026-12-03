import React from 'react';

export default function StatCard({ label, value, sub, icon: Icon, color = '#0284c7', bg = '#e0f2fe' }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
      {Icon && (
        <div className="stat-icon" style={{ background: bg, color }}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}

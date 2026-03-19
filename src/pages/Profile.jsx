import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Profile.css';

export default function Profile() {
  const { user } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: 'Real estate investor focused on plotted developments across South India.',
    city: 'Mumbai',
    state: 'Maharashtra',
  });

  const handleSave = (e) => {
    e.preventDefault();
    setEditMode(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const activityStats = [
    { label: 'Plots Viewed', value: 47, icon: '👁️' },
    { label: 'Saved Plots', value: 12, icon: '❤️' },
    { label: 'Comparisons', value: 8, icon: '📊' },
    { label: 'Enquiries', value: 3, icon: '📩' },
  ];

  const recentActivity = [
    { text: 'Viewed Plot A1 — Green Acres', time: '2 hours ago', icon: '👁️' },
    { text: 'Compared 3 plots in Silver Ridge', time: 'Yesterday', icon: '📊' },
    { text: 'Saved Plot B2 — Silver Ridge', time: '2 days ago', icon: '❤️' },
    { text: 'Enquired about Golden Heights', time: '5 days ago', icon: '📩' },
    { text: 'Account created successfully', time: '2 weeks ago', icon: '✅' },
  ];

  return (
    <div className="profile-page">
      {saved && <div className="toast toast-success">✓ Profile updated successfully</div>}

      <div className="profile-header">
        <h1>My Profile</h1>
        <p className="subtitle">View and manage your personal information</p>
      </div>

      <div className="profile-layout">
        {/* Left — Avatar + Stats */}
        <aside className="profile-sidebar">
          <div className="profile-card glass">
            <div className="profile-avatar-wrap">
              <div className="profile-avatar-xl">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="avatar-ring" />
            </div>
            <h2 className="profile-name">{user?.name}</h2>
            <span className="profile-role-badge">{user?.role}</span>
            <p className="profile-email">✉️ {user?.email}</p>
            {user?.phone && <p className="profile-phone">📱 {user?.phone}</p>}

            <div className="profile-divider" />

            <div className="activity-stats">
              {activityStats.map((stat) => (
                <div key={stat.label} className="stat-chip">
                  <span className="stat-icon">{stat.icon}</span>
                  <span className="stat-value">{stat.value}</span>
                  <span className="stat-label">{stat.label}</span>
                </div>
              ))}
            </div>

            <div className="profile-divider" />

            <div className="profile-quick-links">
              <Link to="/settings" className="quick-link-btn">⚙️ Account Settings</Link>
              <Link to="/support" className="quick-link-btn">💬 Get Support</Link>
            </div>
          </div>
        </aside>

        {/* Right — Edit form + Activity */}
        <div className="profile-main">
          {/* Personal Info Card */}
          <div className="profile-section-card glass">
            <div className="profile-section-header">
              <h2>Personal Information</h2>
              {!editMode ? (
                <button className="btn-edit-profile" onClick={() => setEditMode(true)}>✏️ Edit</button>
              ) : (
                <button className="btn-cancel-edit" onClick={() => setEditMode(false)}>✕ Cancel</button>
              )}
            </div>

            {!editMode ? (
              <div className="info-grid">
                {[
                  { label: 'Full Name', value: form.name },
                  { label: 'Email', value: form.email },
                  { label: 'Phone', value: form.phone || 'Not set' },
                  { label: 'City', value: form.city },
                  { label: 'State', value: form.state },
                  { label: 'Role', value: user?.role },
                ].map(({ label, value }) => (
                  <div key={label} className="info-item">
                    <span className="info-label">{label}</span>
                    <span className="info-value">{value}</span>
                  </div>
                ))}
                <div className="info-item full-width">
                  <span className="info-label">Bio</span>
                  <span className="info-value">{form.bio}</span>
                </div>
              </div>
            ) : (
              <form className="profile-edit-form" onSubmit={handleSave}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>City</label>
                    <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Bio</label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn-save-profile">Save Profile</button>
              </form>
            )}
          </div>

          {/* Recent Activity Card */}
          <div className="profile-section-card glass">
            <div className="profile-section-header">
              <h2>Recent Activity</h2>
            </div>
            <div className="activity-feed">
              {recentActivity.map((item, idx) => (
                <div key={idx} className="activity-item">
                  <span className="activity-icon">{item.icon}</span>
                  <div className="activity-body">
                    <p className="activity-text">{item.text}</p>
                    <span className="activity-time">{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './Settings.css';

const tabs = [
  { id: 'account', label: 'Account', icon: '👤' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'security', label: 'Security', icon: '🔒' },
  { id: 'appearance', label: 'Appearance', icon: '🎨' },
];

const Toggle = ({ checked, onChange, label }) => (
  <label className="settings-toggle-row">
    <div className="settings-toggle-info">
      <span className="toggle-label">{label}</span>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`toggle-switch ${checked ? 'on' : ''}`}
      onClick={() => onChange(!checked)}
    />
  </label>
);

export default function Settings() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('account');
  const [saved, setSaved] = useState(false);

  // Account form state
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  // Notifications
  const [notif, setNotif] = useState({
    plotUpdates: true,
    priceAlerts: true,
    bookingStatus: true,
    newsletter: false,
    sms: true,
    pushNotifications: false,
  });

  // Security
  const [secForm, setSecForm] = useState({ current: '', newPass: '', confirm: '' });
  const [twofa, setTwofa] = useState(false);

  // Appearance
  const [language, setLanguage] = useState('en');

  const showToast = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleAccountSave = (e) => {
    e.preventDefault();
    showToast();
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (secForm.newPass !== secForm.confirm) return;
    setSecForm({ current: '', newPass: '', confirm: '' });
    showToast();
  };

  return (
    <div className="settings-page">
      {saved && <div className="toast toast-success">✓ Changes saved successfully</div>}

      <div className="settings-header">
        <h1>Settings</h1>
        <p className="subtitle">Manage your account preferences and security</p>
      </div>

      <div className="settings-layout">
        {/* Sidebar */}
        <aside className="settings-sidebar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`settings-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* Content */}
        <div className="settings-content">
          {/* ── Account ── */}
          {activeTab === 'account' && (
            <div className="settings-section">
              <h2>Account Details</h2>
              <p className="section-desc">Update your personal information</p>

              <div className="avatar-block">
                <div className="big-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
                <div>
                  <p className="avatar-name">{user?.name}</p>
                  <span className="role-chip">{user?.role}</span>
                </div>
              </div>

              <form className="settings-form" onSubmit={handleAccountSave}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>
                  <div className="form-group">
                    <label>Account Role</label>
                    <input type="text" value={user?.role || ''} disabled className="disabled-input" />
                  </div>
                </div>
                <button type="submit" className="btn-settings-save">Save Changes</button>
              </form>

              <div className="danger-zone">
                <h3>Danger Zone</h3>
                <p>Once you delete your account, there is no going back.</p>
                <button className="btn-danger">Delete Account</button>
              </div>
            </div>
          )}

          {/* ── Notifications ── */}
          {activeTab === 'notifications' && (
            <div className="settings-section">
              <h2>Notification Preferences</h2>
              <p className="section-desc">Choose what updates you want to receive</p>

              <div className="notif-group">
                <h3 className="notif-group-title">Email Notifications</h3>
                <Toggle label="Plot availability updates" checked={notif.plotUpdates} onChange={(v) => setNotif({ ...notif, plotUpdates: v })} />
                <Toggle label="Price change alerts" checked={notif.priceAlerts} onChange={(v) => setNotif({ ...notif, priceAlerts: v })} />
                <Toggle label="Booking status changes" checked={notif.bookingStatus} onChange={(v) => setNotif({ ...notif, bookingStatus: v })} />
                <Toggle label="Newsletter & market insights" checked={notif.newsletter} onChange={(v) => setNotif({ ...notif, newsletter: v })} />
              </div>

              <div className="notif-group">
                <h3 className="notif-group-title">Other Channels</h3>
                <Toggle label="SMS notifications" checked={notif.sms} onChange={(v) => setNotif({ ...notif, sms: v })} />
                <Toggle label="Push notifications" checked={notif.pushNotifications} onChange={(v) => setNotif({ ...notif, pushNotifications: v })} />
              </div>

              <button className="btn-settings-save" onClick={showToast}>Save Preferences</button>
            </div>
          )}

          {/* ── Security ── */}
          {activeTab === 'security' && (
            <div className="settings-section">
              <h2>Security Settings</h2>
              <p className="section-desc">Manage your password and authentication options</p>

              <form className="settings-form" onSubmit={handlePasswordSave}>
                <h3 className="sub-heading">Change Password</h3>
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={secForm.current}
                    onChange={(e) => setSecForm({ ...secForm, current: e.target.value })}
                    placeholder="Enter current password"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      value={secForm.newPass}
                      onChange={(e) => setSecForm({ ...secForm, newPass: e.target.value })}
                      placeholder="Min. 8 characters"
                    />
                  </div>
                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      value={secForm.confirm}
                      onChange={(e) => setSecForm({ ...secForm, confirm: e.target.value })}
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>
                {secForm.newPass && secForm.confirm && secForm.newPass !== secForm.confirm && (
                  <p className="field-error">Passwords do not match</p>
                )}
                <button type="submit" className="btn-settings-save">Update Password</button>
              </form>

              <div className="security-card">
                <div className="security-card-info">
                  <h3>Two-Factor Authentication</h3>
                  <p>Add an extra layer of security to your account using OTP on login.</p>
                </div>
                <Toggle label={twofa ? 'Enabled' : 'Disabled'} checked={twofa} onChange={setTwofa} />
              </div>

              <div className="sessions-section">
                <h3 className="sub-heading">Active Sessions</h3>
                {[
                  { device: 'Windows PC — Chrome', location: 'Mumbai, IN', current: true },
                  { device: 'iPhone 14 — Safari', location: 'Mumbai, IN', current: false },
                ].map((s, i) => (
                  <div key={i} className="session-item">
                    <div className="session-info">
                      <span className="session-device">{s.device}</span>
                      <span className="session-loc">{s.location}</span>
                    </div>
                    {s.current ? (
                      <span className="session-current">Current</span>
                    ) : (
                      <button className="btn-revoke">Revoke</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Appearance ── */}
          {activeTab === 'appearance' && (
            <div className="settings-section">
              <h2>Appearance</h2>
              <p className="section-desc">Customize your SPIP experience</p>

              <div className="appearance-group">
                <h3 className="sub-heading">Theme</h3>
                <div className="theme-options">
                  {['Dark (Default)', 'Light', 'System'].map((t) => (
                    <div key={t} className={`theme-card ${t === 'Dark (Default)' ? 'active' : ''}`}>
                      <div className="theme-preview" data-theme={t.split(' ')[0].toLowerCase()} />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="appearance-group">
                <h3 className="sub-heading">Language</h3>
                <select
                  className="settings-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="kn">ಕನ್ನಡ (Kannada)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </select>
              </div>

              <div className="appearance-group">
                <h3 className="sub-heading">Currency Display</h3>
                <div className="currency-options">
                  {['Indian Rupee (₹)', 'USD ($)', 'EUR (€)'].map((c) => (
                    <button key={c} className={`currency-btn ${c.includes('₹') ? 'active' : ''}`}>{c}</button>
                  ))}
                </div>
              </div>

              <button className="btn-settings-save" onClick={showToast}>Save Appearance</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

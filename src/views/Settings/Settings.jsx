import { useState } from 'react';
import { getActiveUser } from '../../utils/permissions';
import ChangePasswordForm from '../../components/ChangePasswordForm/ChangePasswordForm';
import './Settings.css';

function Settings({ currentUser, setCurrentUser, users, setUsers, API_URL }) {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [compactView, setCompactView] = useState(false);

  const activeUser = getActiveUser(currentUser);
  const userLabel =
    activeUser?.email ||
    activeUser?.userid ||
    activeUser?.name ||
    'user@example.com';

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1 className="settings-title">
          <span>⚙️</span> App Settings
        </h1>
        <p className="settings-subtitle">Manage preferences and workspace configuration</p>
      </div>

      <div className="settings-card">
        <h3>User Profile</h3>
        <p className="settings-user-email">
          Logged in as: <strong>{userLabel}</strong>
          {activeUser?.role ? ` (${activeUser.role})` : ''}
        </p>
      </div>

      <ChangePasswordForm
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        users={users}
        setUsers={setUsers}
        API_URL={API_URL}
      />

      <div className="settings-card">
        <h3>Preferences</h3>
        <div className="settings-options">
          <label className="settings-toggle-row">
            <span>Email notifications on lead updates</span>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
            />
          </label>
          <label className="settings-toggle-row">
            <span>Send weekly performance digest</span>
            <input
              type="checkbox"
              checked={weeklyDigest}
              onChange={(e) => setWeeklyDigest(e.target.checked)}
            />
          </label>
          <label className="settings-toggle-row">
            <span>Enable compact table view</span>
            <input
              type="checkbox"
              checked={compactView}
              onChange={(e) => setCompactView(e.target.checked)}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

export default Settings;

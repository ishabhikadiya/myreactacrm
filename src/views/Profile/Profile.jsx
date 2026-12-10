import { useState } from 'react';
import { getActiveUser } from '../../utils/permissions';
import ChangePasswordForm from '../../components/ChangePasswordForm/ChangePasswordForm';
import './Profile.css';

function Profile({
  currentUser,
  setCurrentUser,
  users = [],
  setUsers,
  onLogout,
  API_URL = 'http://localhost:7000',
}) {
  const activeUser = getActiveUser(currentUser);
  const displayName =
    activeUser?.name ||
    activeUser?.userid ||
    (activeUser?.email ? activeUser.email.split('@')[0] : 'User');
  const initial = displayName.charAt(0).toUpperCase();

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <h1 className="profile-title">
            <span>👤</span> User Profile
          </h1>
          <p className="profile-subtitle">View your account details and manage your password</p>
        </div>

        <div className="profile-header-actions">
          <button
            type="button"
            className="profile-btn-primary"
            onClick={() => {
              setSuccessMessage('');
              setShowPasswordForm(!showPasswordForm);
            }}
          >
            {showPasswordForm ? 'Cancel' : 'Change Password'}
          </button>
          <button
            type="button"
            className="profile-btn-logout"
            onClick={() => {
              if (onLogout) onLogout();
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="profile-success-msg">{successMessage}</div>
      )}

      <div className="profile-card">
        <div className="profile-banner">
          <div className="profile-avatar">{initial}</div>
          <div className="profile-banner-info">
            <h3 className="profile-name">{displayName}</h3>
            <span className="profile-role-badge">{activeUser?.role || 'User'}</span>
          </div>
        </div>

        <div className="profile-info-grid">
          <div className="profile-info-box">
            <span className="profile-info-label">Name / User ID</span>
            <span className="profile-info-value">
              {activeUser?.name || activeUser?.userid || '—'}
            </span>
          </div>
          <div className="profile-info-box">
            <span className="profile-info-label">Email</span>
            <span className="profile-info-value">{activeUser?.email || '—'}</span>
          </div>
          <div className="profile-info-box">
            <span className="profile-info-label">Role</span>
            <span className="profile-info-value profile-role-text">
              {activeUser?.role || '—'}
            </span>
          </div>
        </div>
      </div>

      {showPasswordForm && (
        <ChangePasswordForm
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          users={users}
          setUsers={setUsers}
          API_URL={API_URL}
          onCancel={() => setShowPasswordForm(false)}
          onSuccess={(msg) => {
            setShowPasswordForm(false);
            setSuccessMessage(msg);
          }}
        />
      )}
    </div>
  );
}

export default Profile;

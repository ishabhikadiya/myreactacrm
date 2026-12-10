import { useState } from 'react';
import { getActiveUser } from '../../utils/permissions';
import './ChangePasswordForm.css';

function ChangePasswordForm({
  currentUser,
  setCurrentUser,
  users = [],
  setUsers,
  API_URL = 'http://localhost:7000',
  onSuccess,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setErrorMsg('');
    setSuccessMsg('');
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const activeUser = getActiveUser(currentUser);
    if (!activeUser) return;

    if (activeUser.password && formData.currentPassword !== activeUser.password) {
      setErrorMsg('Current password is incorrect.');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setErrorMsg('New password and confirm password do not match.');
      return;
    }

    const updatedUser = { ...activeUser, password: formData.newPassword };

    try {
      if (activeUser.id) {
        const res = await fetch(`${API_URL}/users/${activeUser.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: formData.newPassword }),
        });
        if (!res.ok) {
          throw new Error('Failed to update password');
        }
      }
    } catch (error) {
      console.warn('Backend server not reachable, updated in localStorage only:', error);
    }

    if (setCurrentUser) {
      setCurrentUser(updatedUser);
    }
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    if (setUsers && Array.isArray(users)) {
      const updatedUsers = users.map((u) =>
        u.id === updatedUser.id ? updatedUser : u
      );
      setUsers(updatedUsers);
      localStorage.setItem('users', JSON.stringify(updatedUsers));
    }

    setFormData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setErrorMsg('');
    setSuccessMsg('Password changed successfully!');
    if (onSuccess) {
      onSuccess('Password changed successfully!');
    }
  }

  return (
    <div className="change-pwd-card">
      <div className="change-pwd-header">
        <div>
          <h3 className="change-pwd-title">
            <span>🔒</span> Change Password
          </h3>
          <p className="change-pwd-subtitle">
            Enter your current password and choose a new password.
          </p>
        </div>
      </div>

      {errorMsg && <div className="change-pwd-alert change-pwd-error">{errorMsg}</div>}
      {successMsg && <div className="change-pwd-alert change-pwd-success">{successMsg}</div>}

      <form className="change-pwd-form" onSubmit={handleSubmit}>
        <div className="change-pwd-grid">
          <div className="change-pwd-group">
            <label htmlFor="currentPassword">Current Password</label>
            <input
              type="password"
              id="currentPassword"
              name="currentPassword"
              placeholder="Enter current password"
              value={formData.currentPassword}
              onChange={handleChange}
              required
            />
          </div>

          <div className="change-pwd-group">
            <label htmlFor="newPassword">New Password</label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              placeholder="Enter new password"
              value={formData.newPassword}
              onChange={handleChange}
              required
            />
          </div>

          <div className="change-pwd-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Re-enter new password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="change-pwd-actions">
          <button type="submit" className="change-pwd-submit-btn">
            Update Password
          </button>
          {onCancel && (
            <button
              type="button"
              className="change-pwd-cancel-btn"
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default ChangePasswordForm;

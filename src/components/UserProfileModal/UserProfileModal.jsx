import { useNavigate } from 'react-router-dom';
import { getActiveUser } from '../../utils/permissions';
import './UserProfileModal.css';

function UserProfileModal({ isOpen, anchor = 'navbar', onClose, currentUser, onLogout }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const activeUser = getActiveUser(currentUser);
  const name =
    activeUser?.name ||
    activeUser?.userid ||
    (activeUser?.email ? activeUser.email.split('@')[0] : 'Guest');

  const modalClass =
    anchor === 'sidebar'
      ? 'modal-card user-profile-modal user-profile-modal-sidebar'
      : 'modal-card user-profile-modal';

  function handleViewProfile() {
    if (onClose) onClose();
    navigate('/profile');
  }

  function handleLogoutClick() {
    if (onClose) onClose();
    if (onLogout) onLogout();
  }

  return (
    <div className="user-profile-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className={modalClass} onClick={(e) => e.stopPropagation()}>
        <div className="user-profile-card-body">
          <div className="user-profile-top">
            <div className="user-profile-avatar" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div className="user-profile-heading">
              <div className="user-profile-name">{name}</div>
              <div className="user-profile-role">{activeUser?.role || 'User'}</div>
            </div>
          </div>

          <button
            type="button"
            className="user-profile-view-btn"
            onClick={handleViewProfile}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span>View profile</span>
          </button>

          <button
            type="button"
            className="user-profile-logout-btn"
            onClick={handleLogoutClick}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserProfileModal;

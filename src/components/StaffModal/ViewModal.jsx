import { getAvatarGradient, getStatusClass, formatSalary } from '../../utils/helpers';
import './ViewModal.css';

function ViewModal({ isOpen, onClose, selectedStaff }) {
  if (!isOpen || !selectedStaff) return null;

  const name = selectedStaff.staffName || 'Staff Details';
  const status = selectedStaff.status || 'Active';

  return (
    <div
      className="staff-view-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="staff-view-modal" onClick={(e) => e.stopPropagation()}>
        <div className="staff-view-header">
          <div className="staff-view-profile">
            <div
              className="staff-view-avatar"
              style={{ background: getAvatarGradient(name) }}
            >
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="staff-view-title-row">
                <h3 className="staff-view-title">{name}</h3>
                <span className="staff-id-badge">{selectedStaff.staffId || '—'}</span>
                <span className={`stage-pill ${getStatusClass(status)}`}>
                  <span className="stage-dot"></span>
                  <span>{status}</span>
                </span>
              </div>
              <p className="staff-view-subtitle">
                {selectedStaff.designation || '—'} • {selectedStaff.staffCategory || '—'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="staff-view-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="staff-view-body">
          <div className="staff-view-grid">
            <div className="staff-view-field">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 2 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Mobile Number
              </span>
              <span className="staff-view-value">{selectedStaff.mobileNumber || '—'}</span>
            </div>

            <div className="staff-view-field">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                Email
              </span>
              <span className="staff-view-value">{selectedStaff.email || '—'}</span>
            </div>

            <div className="staff-view-field">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
                Created By
              </span>
              <span className="staff-view-value">{selectedStaff.createdBy || '—'}</span>
            </div>

            <div className="staff-view-field">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Joining Date
              </span>
              <span className="staff-view-value">{selectedStaff.joiningDate || '—'}</span>
            </div>

            <div className="staff-view-field">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
                Staff Category
              </span>
              <span className="staff-view-value">{selectedStaff.staffCategory || '—'}</span>
            </div>

            <div className="staff-view-field">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
                Designation
              </span>
              <span className="staff-view-value">{selectedStaff.designation || '—'}</span>
            </div>

            <div className="staff-view-field">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                Salary Type
              </span>
              <span className="staff-view-value">{selectedStaff.salaryType || '—'}</span>
            </div>

            <div className="staff-view-field salary-highlight">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                Salary Amount
              </span>
              <span className="staff-view-value">{formatSalary(selectedStaff.salaryAmount)}</span>
            </div>

            <div className="staff-view-field full-width">
              <span className="staff-view-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                Address
              </span>
              <span className="staff-view-value">{selectedStaff.address || '—'}</span>
            </div>
          </div>
        </div>

        <div className="staff-view-footer">
          <button
            type="button"
            className="staff-view-dismiss-btn"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ViewModal;

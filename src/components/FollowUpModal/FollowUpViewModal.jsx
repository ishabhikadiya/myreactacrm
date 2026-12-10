import { useEffect } from 'react';
import './FollowUpViewModal.css';

/**
 * Extract role in parentheses e.g. "Isha Bhikadiya (System Admin)" -> "System Admin"
 */
function getEmployeeRole(assignedTo = '') {
  if (!assignedTo || assignedTo === 'Unassigned') return '';
  const match = assignedTo.match(/\(([^)]+)\)/);
  return match ? match[1].trim() : '';
}

/**
 * Extract pure name without role parentheses
 */
function getEmployeeDisplayName(assignedTo = '') {
  if (!assignedTo || assignedTo === 'Unassigned') return 'Unassigned';
  return assignedTo.replace(/\s*\([^)]*\)/, '').trim();
}

/**
 * Helper to determine if a follow-up is overdue
 */
function getOverdueStatus(item) {
  if (!item || !item.dueDate) return null;
  if (item.overdueTime) return { isOverdue: true, text: item.overdueTime };
  if (item.status && (item.status.toLowerCase() === 'complete' || item.status.toLowerCase() === 'completed')) return null;

  try {
    const dateStr = String(item.dueDate).trim();
    const timeStr = item.dueTime ? String(item.dueTime).trim() : '';
    let target = null;

    const ymd = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (ymd) {
      let h = 23, m = 59;
      if (timeStr) {
        const tMatch = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
        if (tMatch) {
          h = parseInt(tMatch[1], 10);
          m = parseInt(tMatch[2], 10);
          const mer = tMatch[3]?.toUpperCase();
          if (mer === 'PM' && h < 12) h += 12;
          if (mer === 'AM' && h === 12) h = 0;
        }
      }
      target = new Date(parseInt(ymd[1], 10), parseInt(ymd[2], 10) - 1, parseInt(ymd[3], 10), h, m, 0);
    } else {
      target = new Date(timeStr ? `${dateStr} ${timeStr}` : dateStr);
    }

    if (!target || isNaN(target.getTime())) return null;

    const diffMs = Date.now() - target.getTime();
    if (diffMs > 0) {
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffHours / 24);
      const text = diffDays >= 1
        ? `Overdue by ${diffDays} day${diffDays > 1 ? 's' : ''}`
        : `Overdue by ${diffHours} hr${diffHours > 1 ? 's' : ''}`;
      return { isOverdue: true, text };
    }
    return null;
  } catch {
    return null;
  }
}

function FollowUpViewModal({
  isOpen = false,
  followUp = null,
  onClose,
  onEdit,
  onDelete,
  leads = [],
}) {
  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose && onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !followUp) return null;

  const title = followUp.title || followUp.followUp || 'Follow Up Details';
  const type = followUp.type || 'General';
  const status = followUp.status || 'Not Started';
  const assignee = followUp.assignTo || followUp.assignedTo || 'Unassigned';
  const assigneeName = getEmployeeDisplayName(assignee);
  const assigneeRole = getEmployeeRole(assignee);
  const overdueInfo = getOverdueStatus(followUp);
  const initial = (title.charAt(0) || 'F').toUpperCase();

  // Cross-reference with lead list for phone & email
  const matchedLead = (leads || []).find(
    (l) =>
      (followUp.leadId && String(l.id) === String(followUp.leadId)) ||
      (followUp.leadName && l.name && l.name.trim().toLowerCase() === followUp.leadName.trim().toLowerCase())
  );

  const leadName = followUp.leadName || matchedLead?.name || '—';
  const leadEmail = matchedLead?.email || '';
  const leadPhone = matchedLead?.phone || '';
  const dueDate = followUp.dueDate || '—';
  const dueTime = followUp.dueTime || '—';

  function handleEditClick() {
    if (onEdit) {
      onEdit(followUp.id);
    }
  }

  function handleDeleteClick() {
    if (onDelete) {
      if (window.confirm(`Are you sure you want to delete follow-up "${title}"?`)) {
        onDelete(followUp.id);
        onClose && onClose();
      }
    }
  }

  return (
    <div className="vm-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="vm-container vm-followup-container" onClick={(e) => e.stopPropagation()}>
        {/* Main Content Area */}
        <div className="vm-main-area">
          {/* Top Header (Viewmodal Style) */}
          <div className="vm-header">
            <div className="vm-header-left">
              <div className="vm-avatar-score">
                <span>{initial}</span>
              </div>
              <div className="vm-header-info">
                <h2 className="vm-lead-name">{title}</h2>
                <span className="vm-lead-meta">
                  {type} Follow Up • Status: {status}
                  {dueDate !== '—' ? ` • Due ${dueDate}` : ''}
                </span>
              </div>
            </div>

            <div className="vm-header-actions">
              <button
                type="button"
                className="vm-header-btn"
                title={`Status: ${status}`}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="16" y2="12" />
                  <line x1="3" y1="18" x2="10" y2="18" />
                </svg>
                <span>Status: {status}</span>
              </button>

              <button
                type="button"
                className="vm-header-btn vm-btn-followup"
                onClick={handleEditClick}
                title="Edit Follow Up"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                <span>Edit Follow Up</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar (Lead View Modal Style) */}
          <div className="vm-metrics-bar">
            {/* 1. Due Date */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-amber">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{dueDate}</strong>
                <span className="vm-metric-lbl">Due Date</span>
              </div>
            </div>

            <div className="vm-metric-divider" />

            {/* 2. Due Time */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-purple">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{dueTime}</strong>
                <span className="vm-metric-lbl">Time</span>
              </div>
            </div>

            <div className="vm-metric-divider" />

            {/* 3. Status */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-orange">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{status}</strong>
                <span className="vm-metric-lbl">Status</span>
              </div>
            </div>

            <div className="vm-metric-divider" />

            {/* 4. Type */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-blue">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{type}</strong>
                <span className="vm-metric-lbl">Type</span>
              </div>
            </div>

            <div className="vm-metric-divider" />

            {/* 5. Assigned To */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-indigo">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{assigneeName}</strong>
                <span className="vm-metric-lbl">Assigned To</span>
              </div>
            </div>

            <div className="vm-metric-divider" />

            {/* 6. Lead */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-green">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{leadName}</strong>
                <span className="vm-metric-lbl">Lead</span>
              </div>
            </div>
          </div>

          {/* Overdue Notification Banner (if overdue) */}
          {overdueInfo?.isOverdue && (
            <div className="vm-alert-overdue">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span><strong>Attention:</strong> This follow-up is {overdueInfo.text.toLowerCase()}.</span>
            </div>
          )}

          {/* Body Cards Grid */}
          <div className="vm-followup-cards-grid">
            {/* Card 1: Associated Lead Information */}
            <div className="vm-card">
              <div className="vm-card-header">
                <span className="vm-card-title">👤 Associated Lead</span>
              </div>
              <div className="vm-card-body vm-lead-details-grid">
                {/* Lead Name */}
                <div className="vm-detail-field">
                  <div className="vm-field-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <div className="vm-field-info">
                    <span className="vm-field-val font-semibold">{leadName}</span>
                    <span className="vm-field-lbl">Lead Name</span>
                  </div>
                </div>

                {/* Phone */}
                <div className="vm-detail-field">
                  <div className="vm-field-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <div className="vm-field-info">
                    {leadPhone ? (
                      <a href={`tel:${leadPhone}`} className="vm-field-val vm-link-blue">
                        {leadPhone}
                      </a>
                    ) : (
                      <span className="vm-field-val">—</span>
                    )}
                    <span className="vm-field-lbl">Mobile</span>
                  </div>
                </div>

                {/* Email */}
                <div className="vm-detail-field full-row">
                  <div className="vm-field-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <div className="vm-field-info">
                    {leadEmail ? (
                      <a href={`mailto:${leadEmail}`} className="vm-field-val vm-link-blue">
                        {leadEmail}
                      </a>
                    ) : (
                      <span className="vm-field-val">—</span>
                    )}
                    <span className="vm-field-lbl">Email Address</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Assignment & Schedule Details */}
            <div className="vm-card">
              <div className="vm-card-header">
                <span className="vm-card-title">📅 Assignment &amp; Details</span>
              </div>
              <div className="vm-card-body vm-lead-details-grid">
                {/* Assignee */}
                <div className="vm-detail-field">
                  <div className="vm-field-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="8.5" cy="7" r="4" />
                      <polyline points="17 11 19 13 23 9" />
                    </svg>
                  </div>
                  <div className="vm-field-info">
                    <span className="vm-field-val font-semibold">{assigneeName}</span>
                    <span className="vm-field-lbl">
                      {assigneeRole ? `Role: ${assigneeRole}` : 'Representative'}
                    </span>
                  </div>
                </div>

                {/* Type */}
                <div className="vm-detail-field">
                  <div className="vm-field-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </div>
                  <div className="vm-field-info">
                    <span className="vm-field-val font-semibold">{type}</span>
                    <span className="vm-field-lbl">Follow Up Type</span>
                  </div>
                </div>

                {/* Schedule */}
                <div className="vm-detail-field full-row">
                  <div className="vm-field-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <div className="vm-field-info">
                    <span className="vm-field-val">
                      {dueDate} {dueTime !== '—' ? `at ${dueTime}` : ''}
                    </span>
                    <span className="vm-field-lbl">Scheduled Timing</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Next Action Required (if provided) */}
            {followUp.actions && (
              <div className="vm-card full-span">
                <div className="vm-card-header">
                  <span className="vm-card-title">✅ Next Action Required</span>
                </div>
                <div className="vm-card-body">
                  <div className="vm-action-box">
                    <span className="vm-action-check">✓</span>
                    <span className="vm-action-text">{followUp.actions}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Card 4: Discussion Notes (if provided) */}
            {followUp.notes && (
              <div className="vm-card full-span">
                <div className="vm-card-header">
                  <span className="vm-card-title">📝 Discussion Notes</span>
                </div>
                <div className="vm-card-body">
                  <div className="vm-notes-box">
                    <p>{followUp.notes}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Action Footer */}
          <div className="vm-followup-footer">
            <button
              type="button"
              className="vm-btn-danger"
              onClick={handleDeleteClick}
              title="Delete Follow Up"
            >
              Delete Follow Up
            </button>
            <div className="vm-footer-right">
              <button
                type="button"
                className="vm-header-btn"
                onClick={onClose}
              >
                Close
              </button>
              <button
                type="button"
                className="vm-header-btn vm-btn-followup"
                onClick={handleEditClick}
              >
                Edit Follow Up
              </button>
            </div>
          </div>
        </div>

        {/* Far-Right Vertical ACTIONS Sidebar (Matching Viewmodal) */}
        <div className="vm-actions-sidebar">
          <span className="vm-actions-header">ACTIONS</span>

          <div className="vm-actions-list">
            {/* 1. CLOSE */}
            <button
              type="button"
              className="vm-action-item vm-item-close"
              onClick={onClose}
              title="Close Modal"
            >
              <span className="vm-action-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </span>
              <span className="vm-action-label">Close</span>
            </button>

            {/* 2. CALL (Lead) */}
            {leadPhone ? (
              <a
                href={`tel:${leadPhone}`}
                className="vm-action-item"
                title={`Call ${leadPhone}`}
              >
                <span className="vm-action-icon text-blue">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
                <span className="vm-action-label">Call</span>
              </a>
            ) : (
              <button
                type="button"
                className="vm-action-item vm-item-disabled"
                title="No phone number"
                disabled
              >
                <span className="vm-action-icon text-blue">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
                <span className="vm-action-label">Call</span>
              </button>
            )}

            {/* 3. EMAIL (Lead) */}
            {leadEmail ? (
              <a
                href={`mailto:${leadEmail}`}
                className="vm-action-item"
                title={`Send Email to ${leadEmail}`}
              >
                <span className="vm-action-icon text-red">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <span className="vm-action-label">Email</span>
              </a>
            ) : (
              <button
                type="button"
                className="vm-action-item vm-item-disabled"
                title="No email address"
                disabled
              >
                <span className="vm-action-icon text-red">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <span className="vm-action-label">Email</span>
              </button>
            )}

            {/* 4. EDIT */}
            <button
              type="button"
              className="vm-action-item"
              onClick={handleEditClick}
              title="Edit Follow Up"
            >
              <span className="vm-action-icon text-purple">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </span>
              <span className="vm-action-label">Edit</span>
            </button>

            {/* 5. DELETE (at bottom) */}
            <button
              type="button"
              className="vm-action-item vm-item-delete"
              onClick={handleDeleteClick}
              title="Delete Follow Up"
            >
              <span className="vm-action-icon text-danger">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <line x1="10" y1="11" x2="10" y2="17" />
                  <line x1="14" y1="11" x2="14" y2="17" />
                </svg>
              </span>
              <span className="vm-action-label text-danger">Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FollowUpViewModal;

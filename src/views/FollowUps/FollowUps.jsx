import { useState, useMemo } from 'react';
import FollowUpModal from '../../components/FollowUpModal/FollowUpsModal';
import FollowUpViewModal from '../../components/FollowUpModal/FollowUpViewModal';
import './FollowUps.css';

/**
 * Helper to determine if a follow-up is overdue and calculate the elapsed overdue time.
 */
export function getOverdueInfo(item) {
  if (!item || !item.dueDate) return null;
  if (item.overdueTime) return { isOverdue: true, text: item.overdueTime };
  if (item.status && item.status.toLowerCase() === 'completed') return null;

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

/**
 * Pure Follow Ups Table component (without outer page header/wrapper)
 */
export function FollowUpsTable({ filteredFollowUps = [], handleDelete, handleEdit, handleView }) {

  return (
    <div className="followups-table-card">
      <div className="followups-table-scroll">
        <table className="followups-table">
          <thead>
            <tr>
              <th className="th-sr">Sr No</th>
              <th className="th-followup">Follow Up</th>
              <th className="th-lead">Lead Name</th>
              <th className="th-due">Due Date &amp; Time</th>
              <th className="th-assigned">Assign To</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredFollowUps.length === 0 ? (
              <tr className="empty-table-row">
                <td colSpan="6" className="empty-table-cell">
                  <div className="empty-table-state">
                    <div className="empty-icon-wrapper">
                      <svg
                        width="36"
                        height="36"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                        <circle cx="12" cy="15" r="2" />
                      </svg>
                    </div>
                    <h3 className="empty-title">No Follow Ups Scheduled</h3>
                    <p className="empty-description">
                      There are currently no follow-up activities in the table. Scheduled follow-ups will appear here.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredFollowUps.map((item, index) => {
                const overdue = getOverdueInfo(item);
                return (
                  <tr
                    key={item.id || index}
                    className={`followups-table-row ${overdue?.isOverdue ? 'is-overdue' : ''}`}
                  >
                    <td className="td-sr">
                      <span className="sr-number">{index + 1}</span>
                    </td>
                    <td className="td-followup">
                      <div className="followup-cell">
                        <span
                          className="followup-title clickable-title"
                          onClick={() => handleView && handleView(item)}
                          title="Click to view details"
                        >
                          {item.title || item.followUp || '—'}
                        </span>
                        {item.type && <span className="followup-type-badge">{item.type}</span>}
                      </div>
                    </td>
                    <td className="td-lead">
                      <span className="lead-name-text">{item.leadName || '—'}</span>
                    </td>
                    <td className="td-due">
                      <div className="due-datetime-cell">
                        <div className="due-datetime-line">
                          <span className="due-date-text">{item.dueDate || '—'}</span>
                          {item.dueTime && <span className="due-time-separator">•</span>}
                          {item.dueTime && <span className="due-time-text">{item.dueTime}</span>}
                        </div>
                        <div className="due-status-tags">
                          <span className={`followup-status-badge status-${(item.status || 'pending').toLowerCase().replace(/\s+/g, '-')}`}>
                            {item.status || 'Pending'}
                          </span>
                          {overdue?.isOverdue && (
                            <span className="overdue-badge" title={overdue.text}>
                              <svg
                                className="overdue-icon"
                                width="11"
                                height="11"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                              </svg>
                              <span>{overdue.text}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="td-assigned">
                      <div className="assignee-cell">
                        <span className="assignee-avatar">
                          {(item.assignTo || 'U').charAt(0).toUpperCase()}
                        </span>
                        <span className="assignee-name">{item.assignTo || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td className="td-actions">
                      <div className="actions-group">
                        <button
                          type="button"
                          className="action-btn view-btn"
                          title="View Follow Up Details"
                          onClick={() => handleView && handleView(item)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                        <button type="button" className="action-btn edit-btn" title="Edit Follow Up" onClick={(e) => handleEdit(item.id)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                          </svg>
                        </button>
                        <button type="button" className="action-btn delete-btn" title="Delete Follow Up" onClick={(e) => handleDelete(item.id)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Full Follow Ups Page Component with Toolbar, Header, and Table
 */
function FollowUps({ followUps = [], setFollowUps, handleEditFollowUpSuccess, handleDeleteFollowUp, leads }) {

  const [searchQuery, setSearchQuery] = useState('');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingFollowUp, setViewingFollowUp] = useState(null);

  // Follow-up pipeline statistics
  const stats = useMemo(() => {
    const list = Array.isArray(followUps) ? followUps : [];
    const totalCount = list.length;
    let completedCount = 0;
    let overdueCount = 0;
    let scheduledCount = 0;

    list.forEach((item) => {
      const s = (item.status || '').toLowerCase();
      if (s === 'complete' || s === 'completed') {
        completedCount++;
      } else {
        const od = getOverdueInfo(item);
        if (od?.isOverdue) {
          overdueCount++;
        } else {
          scheduledCount++;
        }
      }
    });

    return { totalCount, completedCount, overdueCount, scheduledCount };
  }, [followUps]);

  const filteredFollowUps = followUps.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.followUp?.toLowerCase().includes(q) ||
      item.title?.toLowerCase().includes(q) ||
      item.leadName?.toLowerCase().includes(q) ||
      item.assignTo?.toLowerCase().includes(q) ||
      item.type?.toLowerCase().includes(q)
    );
  });

  function handleView(item) {
    setViewingFollowUp(item);
  }

  function handleCloseView() {
    setViewingFollowUp(null);
  }

  function handleEdit(id) {
    setViewingFollowUp(null);
    setEditingId(id);
    setIsEditOpen(true);
    console.log("EDIT Id", id);
  }

  function handleDelete(id) {
    handleDeleteFollowUp(id);
    if (viewingFollowUp && String(viewingFollowUp.id) === String(id)) {
      setViewingFollowUp(null);
    }
  }

  function handleEditFollowUp(updatedFollowUp) {
    handleEditFollowUpSuccess(updatedFollowUp);
    if (viewingFollowUp && String(viewingFollowUp.id) === String(updatedFollowUp.id)) {
      setViewingFollowUp(updatedFollowUp);
    }
  }

  return (
    <div className="followups-page-wrapper">
      <div className="followups-container">
        {/* Header Toolbar */}
        <div className="followups-header">
          <div className="followups-header-info">
            <div className="followups-title-row">
              <h2 className="followups-heading">
                <span>📅</span> Follow Ups
              </h2>
              <span className="followups-count-badge">
                {filteredFollowUps.length} Records
              </span>
            </div>
            <p className="followups-subheading">
              Manage scheduled calls, meetings, reminders, and lead follow-up interactions
            </p>
          </div>

          <div className="followups-toolbar">
            {/* Search Box on the Left Side of the Screen */}
            <div className="followups-toolbar-left">
              <div className="followups-search-box">
                <svg
                  className="search-icon"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  placeholder="Search follow-ups..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="followups-search-input"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => setSearchQuery('')}
                    title="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Actions on the Right Side of the Screen */}
            <div className="followups-toolbar-right" />
          </div>
        </div>

        {/* Quick KPI Stats Bar */}
        <div className="followups-stats-grid">
          <div className="followups-stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Total Follow Ups</span>
              <div className="stat-icon-wrapper icon-blue">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
            </div>
            <div className="stat-value">{stats.totalCount}</div>
            <span className="stat-hint">Scheduled customer interactions</span>
          </div>

          <div className="followups-stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Upcoming &amp; Scheduled</span>
              <div className="stat-icon-wrapper icon-purple">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
            </div>
            <div className="stat-value">{stats.scheduledCount}</div>
            <span className="stat-hint">On track for timely outreach</span>
          </div>

          <div className="followups-stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Completed</span>
              <div className="stat-icon-wrapper icon-emerald">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
            </div>
            <div className="stat-value">{stats.completedCount}</div>
            <span className="stat-hint">Accomplished interactions</span>
          </div>

          <div className="followups-stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Overdue</span>
              <div className="stat-icon-wrapper icon-rose">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
            </div>
            <div className="stat-value">{stats.overdueCount}</div>
            <span className="stat-hint">Requires immediate action</span>
          </div>
        </div>

        {/* The Follow Ups Table */}
        <FollowUpsTable
          filteredFollowUps={filteredFollowUps}
          handleView={handleView}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
        />

        {/* Dedicated Follow Up View Modal */}
        {viewingFollowUp && (
          <FollowUpViewModal
            isOpen={Boolean(viewingFollowUp)}
            followUp={viewingFollowUp}
            onClose={handleCloseView}
            onEdit={handleEdit}
            onDelete={handleDelete}
            leads={leads}
          />
        )}

        {/* Edit Form Modal */}
        {isEditOpen && (
          <FollowUpModal
            isFormOpen={isEditOpen}
            onClose={() => {
              setIsEditOpen(false);
              setEditingId(null);
            }}
            onEdit={handleEditFollowUp}
            editingId={editingId}
            isEditOpen={isEditOpen}
            leads={leads}
            followUps={followUps}
            setFollowUps={setFollowUps}
          />
        )}
      </div>
    </div>
  );
}

export default FollowUps;

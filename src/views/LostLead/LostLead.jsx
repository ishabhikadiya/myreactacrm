import { useState } from 'react';
import '../Lead/Lead.css';
import './LostLead.css';

const STATE_OPTIONS = [
  'Not Interested',
  'No Answer',
  'Lost',
  'Busy',
  'Follow Up',
  'Wrong Number',
];

function LostLead({ leads = [], handleEditLead }) {

  const [editingLead, setEditingLead] = useState(null);
  const [selectedState, setSelectedState] = useState('');
  const [commentText, setCommentText] = useState('');

  // Filter lost leads
  const LostLeads = leads.filter((lead) => lead.pipelineStage === 'Lost' || lead.status === 'Lost');

  function handleOpenModal(lead) {
    setEditingLead(lead);
    setSelectedState(lead.leadStage || lead.status || 'Lost');
    setCommentText(lead.comment || '');
  }

  function handleCloseModal() {
    setEditingLead(null);
  }

  function handleSaveState() {
    if (editingLead && handleEditLead) {
      handleEditLead({
        ...editingLead,
        leadStage: selectedState,
        status: selectedState,
        comment: commentText,
      });
    }
    setEditingLead(null);
  }

  return (
    <div className="lead-page-wrapper">
      <div className="lead-container">
        {/* Header */}
        <div className="lead-header">
          <div className="lead-header-info">
            <div className="lead-title-badge-row">
              <h2 className="lead-heading">
                <span>📉</span> Lost Leads
              </h2>
              <span className="lead-count-badge">{LostLeads.length} Records</span>
            </div>
            <p className="lead-subheading">
              Overview of leads marked as lost, not interested, or busy
            </p>
          </div>
        </div>

        {/* Lead Table */}
        <div className="lead-table-wrapper">
          <div className="lead-table-scroll">
            <table className="lead-table">
              <thead>
                <tr>
                  <th className="th-sr">Sr No</th>
                  <th className="th-name">Name</th>
                  <th className="th-contact">Contact</th>
                  <th className="th-status">Status</th>
                  <th className="th-stage">Lead State</th>
                  <th className="th-assigned">Assign To</th>
                </tr>
              </thead>
              <tbody>
                {LostLeads.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No lost leads found.
                    </td>
                  </tr>
                ) : (
                  LostLeads.map((l, index) => {
                    const currentStage = l.leadStage || l.status || 'Lost';
                    return (
                      <tr
                        key={l.id || index}
                        className="lead-table-row lost-lead-row"
                        onDoubleClick={() => handleOpenModal(l)}
                      >
                        <td className="td-sr">
                          <span className="sr-number">{index + 1}</span>
                        </td>
                        <td className="td-name">
                          <div className="lead-name-cell">
                            <span className="lead-name">{l.name || 'Unnamed Lead'}</span>
                          </div>
                        </td>
                        <td className="td-contact">
                          <div className="contact-cell-stacked">
                            {l.email && <span>{l.email}</span>}
                            {l.phone && <span>{l.phone}</span>}
                            {!l.email && !l.phone && <span>—</span>}
                          </div>
                        </td>
                        <td className="td-status">
                          <div className="status-cell-wrapper">
                            <span className="status-pill status-lost">{l.status || 'Lost'}</span>
                            <button
                              type="button"
                              className="action-btn edit-btn"
                              title="Edit Lead State"
                              onClick={() => handleOpenModal(l)}
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                              </svg>
                            </button>
                          </div>
                        </td>
                        <td className="td-stage">
                          <span
                            className="stage-pill stage-lost"
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleOpenModal(l)}
                            title="Click to edit state"
                          >
                            <span className="stage-dot"></span>
                            <span>{currentStage}</span>
                          </span>
                          {l.comment && (
                            <span className="lost-table-comment" title={l.comment}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                              </svg>
                              <span>{l.comment}</span>
                            </span>
                          )}
                        </td>
                        <td className="td-assigned">
                          <span>{l.assignedTo || 'Unassigned'}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Simple Modal to Edit Lead State */}
      {editingLead && (
        <div className="lost-modal-overlay" onClick={handleCloseModal}>
          <div className="lost-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="lost-modal-header">
              <div>
                <h3 className="lost-modal-title">Update Lead State</h3>
                <p className="lost-modal-subtitle">
                  Lead: <strong>{editingLead.name || 'Unnamed Lead'}</strong>
                </p>
              </div>
              <button
                type="button"
                className="lost-modal-close-btn"
                onClick={handleCloseModal}
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <div className="lost-modal-body">
              <label className="lost-field-label">Choose Lead State:</label>
              <div className="lost-options-list">
                {STATE_OPTIONS.map((option) => (
                  <label
                    key={option}
                    className={`lost-option-card ${selectedState === option ? 'selected' : ''}`}
                    onClick={() => setSelectedState(option)}
                  >
                    <input
                      type="radio"
                      name="leadState"
                      value={option}
                      checked={selectedState === option}
                      onChange={() => setSelectedState(option)}
                      className="lost-option-radio"
                    />
                    <span className="lost-option-name">{option}</span>
                  </label>
                ))}
              </div>

              <div className="lost-comment-group">
                <label className="lost-field-label">Comment / Notes:</label>
                <textarea
                  className="lost-textarea"
                  rows={3}
                  placeholder="e.g. Price too high, unreachable, requested callback next month..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
              </div>
            </div>

            <div className="lost-modal-footer">
              <button
                type="button"
                className="lost-btn lost-btn-cancel"
                onClick={handleCloseModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="lost-btn lost-btn-save"
                onClick={handleSaveState}
              >
                Save State
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LostLead;

import { useState, useMemo, useEffect } from 'react';
import FollowUpModal from '../FollowUpModal/FollowUpsModal';
import './Viewmodal.css';

function Viewmodal({
  isOpen,
  vieableLead,
  onClose,
  onDelete,
  onEdit,
  leads = [],
  followUps = [],
  onAddFollowUp,
}) {
  const [activeTab, setActiveTab] = useState('activities');
  const [leadDetailsOpen, setLeadDetailsOpen] = useState(true);
  const [serviceDetailsOpen, setServiceDetailsOpen] = useState(true);
  const [duplicateLeadsOpen, setDuplicateLeadsOpen] = useState(false);
  const [isAddFollowUpOpen, setIsAddFollowUpOpen] = useState(false);

  // Sync and manage follow-ups list from props or localStorage
  const [followUpsList, setFollowUpsList] = useState(() => {
    if (Array.isArray(followUps) && followUps.length > 0) {
      return followUps;
    }
    try {
      const stored = JSON.parse(localStorage.getItem('followUps') || '[]');
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (Array.isArray(followUps) && followUps.length > 0) {
      setFollowUpsList(followUps);
    } else {
      try {
        const stored = JSON.parse(localStorage.getItem('followUps') || '[]');
        if (Array.isArray(stored)) {
          setFollowUpsList(stored);
        }
      } catch {
        // ignore
      }
    }
  }, [vieableLead, isOpen, followUps]);

  // Retrieve any real follow-ups for this specific lead
  const leadFollowUps = useMemo(() => {
    if (!vieableLead) return [];
    const directFollowUps = Array.isArray(vieableLead.followUps) ? vieableLead.followUps : [];
    const fromList = followUpsList.filter(
      (f) =>
        (f.leadId && String(f.leadId) === String(vieableLead.id)) ||
        (f.leadName &&
          vieableLead.name &&
          f.leadName.trim().toLowerCase() === vieableLead.name.trim().toLowerCase())
    );

    const combined = [...fromList];
    directFollowUps.forEach((df) => {
      if (!combined.some((c) => String(c.id) === String(df.id))) {
        combined.push(df);
      }
    });
    return combined;
  }, [followUpsList, vieableLead]);

  if (!isOpen || !vieableLead) return null;

  // Realistic data extraction from the actual lead object
  const displayName = vieableLead.name?.trim() || vieableLead.email?.trim() || 'Unnamed Lead';
  const initial = displayName.charAt(0).toUpperCase();
  const phone = vieableLead.phone?.trim() || '-';
  const email = vieableLead.email?.trim() || '-';
  const status = vieableLead.status?.trim() || 'Active';
  const stage = (vieableLead.leadStage || vieableLead.pipelineStage)?.trim() || 'New Lead';
  const source = (vieableLead.acquisitionSource || vieableLead.source)?.trim() || 'Direct';
  const assignedTo = vieableLead.assignedTo
    ? vieableLead.assignedTo.replace(/\s*\([^)]*\)/, '').trim()
    : 'Unassigned';

  const fullAddress = [
    vieableLead.address,
    vieableLead.city,
    vieableLead.state,
    vieableLead.pincode,
    vieableLead.country,
  ]
    .filter(Boolean)
    .join(', ');

  const dealValueStr = vieableLead.dealValue
    ? `$${Number(vieableLead.dealValue).toLocaleString()}`
    : '$0';

  const createdDateStr =
    vieableLead.createdAt || vieableLead.createdDate
      ? new Date(vieableLead.createdAt || vieableLead.createdDate).toLocaleDateString(
          undefined,
          { year: 'numeric', month: 'short', day: 'numeric' }
        )
      : '';

  function handleDelete() {
    if (onDelete) {
      onDelete(vieableLead);
      onClose();
    }
  }

  function handleEdit() {
    if (onEdit) {
      onEdit(vieableLead);
      onClose();
    }
  }

  async function handleCreateFollowUp(newFollowUp) {
    const selectedLead =
      (leads || []).find((l) => String(l.id) === String(newFollowUp.leadId)) ||
      vieableLead;

    const finalFollowUp = {
      ...newFollowUp,
      id: newFollowUp.id || Date.now().toString(),
      title: newFollowUp.title || newFollowUp.followUp || 'Follow Up',
      followUp: newFollowUp.followUp || newFollowUp.title || 'Follow Up',
      leadId: newFollowUp.leadId || vieableLead?.id || '',
      leadName: newFollowUp.leadName || selectedLead?.name || displayName,
      assignTo: newFollowUp.assignTo || selectedLead?.assignedTo || 'Unassigned',
      assignedTo: newFollowUp.assignedTo || newFollowUp.assignTo || selectedLead?.assignedTo || 'Unassigned',
      status: newFollowUp.status || 'Pending',
      type: newFollowUp.type || 'Call',
      dueDate: newFollowUp.dueDate || '',
      dueTime: newFollowUp.dueTime || '',
      notes: newFollowUp.notes || '',
    };

    setFollowUpsList((prev) => [...prev, finalFollowUp]);

    if (onAddFollowUp) {
      await onAddFollowUp(finalFollowUp);
    } else {
      const targetId = finalFollowUp.leadId || vieableLead?.id;
      if (targetId) {
        try {
          const existing = Array.isArray(vieableLead?.followUps) ? vieableLead.followUps : [];
          const updated = [...existing, finalFollowUp];
          await fetch(`http://localhost:8000/leads/${targetId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ followUps: updated }),
          });
        } catch (err) {
          console.error('Failed to update lead followUps:', err);
        }
      }
    }

    setIsAddFollowUpOpen(false);
  }

  return (
    <div className="vm-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="vm-container" onClick={(e) => e.stopPropagation()}>
        {/* Main Content Area */}
        <div className="vm-main-area">
          {/* Top Header */}
          <div className="vm-header">
            <div className="vm-header-left">
              <div className="vm-avatar-score">
                <span>{initial}</span>
              </div>
              <div className="vm-header-info">
                <h2 className="vm-lead-name">{displayName}</h2>
                <span className="vm-lead-meta">
                  {source} Lead {createdDateStr ? `• Created ${createdDateStr}` : ''}
                </span>
              </div>
            </div>

            <div className="vm-header-actions">
              <button
                type="button"
                className="vm-header-btn"
                onClick={handleEdit}
                title="Edit Stage / Status"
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
                onClick={() => setIsAddFollowUpOpen(true)}
                title="Add Follow Up"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>+ Follow Up</span>
              </button>

              <button
                type="button"
                className="vm-header-btn"
                onClick={handleEdit}
                title="Edit Lead"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                <span>Edit Lead</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar (6 Real Metrics) */}
          <div className="vm-metrics-bar">
            {/* 1. Mobile */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-blue">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{phone}</strong>
                <span className="vm-metric-lbl">Mobile</span>
              </div>
            </div>

            <div className="vm-metric-divider" />

            {/* 2. Status */}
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

            {/* 3. Stage */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-amber">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{stage}</strong>
                <span className="vm-metric-lbl">Stage</span>
              </div>
            </div>

            <div className="vm-metric-divider" />

            {/* 4. Source */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-purple">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val">{source}</strong>
                <span className="vm-metric-lbl">Source</span>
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
                <strong className="vm-metric-val">{assignedTo}</strong>
                <span className="vm-metric-lbl">Assigned To</span>
              </div>
            </div>

            <div className="vm-metric-divider" />

            {/* 6. Deal Value */}
            <div className="vm-metric-item">
              <div className="vm-metric-icon vm-icon-green">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <div className="vm-metric-text">
                <strong className="vm-metric-val vm-text-green">{dealValueStr}</strong>
                <span className="vm-metric-lbl">Deal Value</span>
              </div>
            </div>
          </div>

          {/* Body Columns Grid (3 Columns) */}
          <div className="vm-body-columns">
            {/* Left Column (Accordion Cards) */}
            <div className="vm-col-left">
              {/* Lead Details Accordion */}
              <div className="vm-card">
                <div
                  className="vm-card-header vm-clickable"
                  onClick={() => setLeadDetailsOpen(!leadDetailsOpen)}
                >
                  <span className="vm-card-title">
                    Lead Details <span className="vm-arrow">{leadDetailsOpen ? '⌃' : '⌄'}</span>
                  </span>
                </div>

                {leadDetailsOpen && (
                  <div className="vm-card-body vm-lead-details-grid">
                    {/* Email */}
                    <div className="vm-detail-field">
                      <div className="vm-field-icon">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                          <polyline points="22,6 12,13 2,6" />
                        </svg>
                      </div>
                      <div className="vm-field-info">
                        <span className="vm-field-val">{email}</span>
                        <span className="vm-field-lbl">Email</span>
                      </div>
                    </div>

                    {/* DOB */}
                    <div className="vm-detail-field">
                      <div className="vm-field-icon">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </div>
                      <div className="vm-field-info">
                        <span className="vm-field-val">{vieableLead.dob || '-'}</span>
                        <span className="vm-field-lbl">DOB</span>
                      </div>
                    </div>

                    {/* Gender */}
                    <div className="vm-detail-field">
                      <div className="vm-field-icon">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="7" r="4" />
                          <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
                        </svg>
                      </div>
                      <div className="vm-field-info">
                        <span className="vm-field-val">{vieableLead.gender || '-'}</span>
                        <span className="vm-field-lbl">Gender</span>
                      </div>
                    </div>

                    {/* Pincode */}
                    <div className="vm-detail-field">
                      <div className="vm-field-icon">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </div>
                      <div className="vm-field-info">
                        <span className="vm-field-val">{vieableLead.pincode || '-'}</span>
                        <span className="vm-field-lbl">Pincode</span>
                      </div>
                    </div>

                    {/* Address (Full Row) */}
                    <div className="vm-detail-field full-row">
                      <div className="vm-field-icon">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                      </div>
                      <div className="vm-field-info">
                        <span className="vm-field-val">{fullAddress || '-'}</span>
                        <span className="vm-field-lbl">Address</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Service Details Accordion */}
              <div className="vm-card">
                <div
                  className="vm-card-header vm-clickable"
                  onClick={() => setServiceDetailsOpen(!serviceDetailsOpen)}
                >
                  <span className="vm-card-title">
                    Service Details <span className="vm-arrow">{serviceDetailsOpen ? '⌃' : '⌄'}</span>
                  </span>
                </div>
                {serviceDetailsOpen && (
                  <div className="vm-card-body">
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Interested Service:</span>
                      <strong className="vm-sub-val">
                        {vieableLead.serviceInterestedIn || 'General Inquiry'}
                      </strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Deal Value:</span>
                      <strong className="vm-sub-val vm-text-green">{dealValueStr}</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Duplicate Leads Accordion */}
              <div className="vm-card">
                <div
                  className="vm-card-header vm-clickable"
                  onClick={() => setDuplicateLeadsOpen(!duplicateLeadsOpen)}
                >
                  <span className="vm-card-title">
                    Duplicate Leads <span className="vm-arrow">{duplicateLeadsOpen ? '⌃' : '⌄'}</span>
                  </span>
                </div>
                {duplicateLeadsOpen && (
                  <div className="vm-card-body">
                    <span className="vm-empty-hint">No duplicate leads found</span>
                  </div>
                )}
              </div>
            </div>

            {/* Middle Column (Activities / History / Info) */}
            <div className="vm-col-mid">
              <div className="vm-card vm-card-full-height">
                {/* Tabs Bar */}
                <div className="vm-tabs-bar">
                  <button
                    type="button"
                    className={`vm-tab ${activeTab === 'activities' ? 'active' : ''}`}
                    onClick={() => setActiveTab('activities')}
                  >
                    Activities
                  </button>
                  <button
                    type="button"
                    className={`vm-tab ${activeTab === 'history' ? 'active' : ''}`}
                    onClick={() => setActiveTab('history')}
                  >
                    History
                  </button>
                  <button
                    type="button"
                    className={`vm-tab ${activeTab === 'callLogs' ? 'active' : ''}`}
                    onClick={() => setActiveTab('callLogs')}
                  >
                    Call Logs
                  </button>
                  <button
                    type="button"
                    className={`vm-tab ${activeTab === 'leadInfo' ? 'active' : ''}`}
                    onClick={() => setActiveTab('leadInfo')}
                  >
                    Lead Info
                  </button>
                </div>

                {/* Tab: Activities */}
                {activeTab === 'activities' && (
                  <div className="vm-timeline">
                    {vieableLead.description && (
                      <div className="vm-timeline-item">
                        <div className="vm-timeline-icon-wrap">
                          <div className="vm-timeline-circle">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                              <line x1="16" y1="13" x2="8" y2="13" />
                              <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                          </div>
                          <div className="vm-timeline-line" />
                        </div>
                        <div className="vm-timeline-content">
                          <div className="vm-timeline-top">
                            <strong className="vm-timeline-title">Notes / Requirements</strong>
                            <span className="vm-timeline-time">{createdDateStr || 'Recorded'}</span>
                          </div>
                          <p className="vm-timeline-desc">{vieableLead.description}</p>
                          <span className="vm-timeline-author">By {assignedTo}</span>
                        </div>
                      </div>
                    )}

                    <div className="vm-timeline-item">
                      <div className="vm-timeline-icon-wrap">
                        <div className="vm-timeline-circle">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                        </div>
                      </div>
                      <div className="vm-timeline-content">
                        <div className="vm-timeline-top">
                          <strong className="vm-timeline-title">
                            {stage} ({status})
                          </strong>
                          <span className="vm-timeline-time">{createdDateStr || 'Initial Status'}</span>
                        </div>
                        <p className="vm-timeline-desc">
                          Acquired via {source}. Assigned to {assignedTo}.
                        </p>
                        <span className="vm-timeline-author">System Record</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab: History */}
                {activeTab === 'history' && (
                  <div className="vm-timeline">
                    <div className="vm-timeline-item">
                      <div className="vm-timeline-icon-wrap">
                        <div className="vm-timeline-circle">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                        </div>
                        <div className="vm-timeline-line" />
                      </div>
                      <div className="vm-timeline-content">
                        <div className="vm-timeline-top">
                          <strong className="vm-timeline-title">Pipeline Stage: {stage}</strong>
                        </div>
                        <p className="vm-timeline-desc">Current stage updated to {stage}.</p>
                      </div>
                    </div>

                    <div className="vm-timeline-item">
                      <div className="vm-timeline-icon-wrap">
                        <div className="vm-timeline-circle">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                          </svg>
                        </div>
                      </div>
                      <div className="vm-timeline-content">
                        <div className="vm-timeline-top">
                          <strong className="vm-timeline-title">Assigned Representative</strong>
                        </div>
                        <p className="vm-timeline-desc">{assignedTo}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab: Call Logs */}
                {activeTab === 'callLogs' && (
                  <div className="vm-empty-center" style={{ padding: '40px 16px' }}>
                    <div className="vm-empty-clock">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.8">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </div>
                    <span className="vm-empty-msg">No calls logged yet for {phone}</span>
                  </div>
                )}

                {/* Tab: Lead Info */}
                {activeTab === 'leadInfo' && (
                  <div className="vm-info-tab-content">
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Full Name:</span>
                      <strong className="vm-sub-val">{displayName}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Email:</span>
                      <strong className="vm-sub-val">{email}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Phone:</span>
                      <strong className="vm-sub-val">{phone}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Status:</span>
                      <strong className="vm-sub-val">{status}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Stage:</span>
                      <strong className="vm-sub-val">{stage}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Deal Value:</span>
                      <strong className="vm-sub-val vm-text-green">{dealValueStr}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Service:</span>
                      <strong className="vm-sub-val">{vieableLead.serviceInterestedIn || '-'}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Source:</span>
                      <strong className="vm-sub-val">{source}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Assigned To:</span>
                      <strong className="vm-sub-val">{assignedTo}</strong>
                    </div>
                    <div className="vm-sub-row">
                      <span className="vm-sub-lbl">Address:</span>
                      <strong className="vm-sub-val">{fullAddress || '-'}</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column (Follow Ups & Meetings) */}
            <div className="vm-col-right">
              {/* Follow Ups Card */}
              <div className="vm-card">
                <div className="vm-card-header">
                  <span className="vm-card-title">Follow Ups ({leadFollowUps.length})</span>
                  <button
                    type="button"
                    className="vm-action-pill-btn"
                    onClick={() => setIsAddFollowUpOpen(true)}
                    title="Schedule New Follow Up"
                  >
                    + New Follow Up
                  </button>
                </div>
                <div className="vm-card-body vm-card-stack">
                  {leadFollowUps.length > 0 ? (
                    leadFollowUps.map((fu) => (
                      <div key={fu.id} className="vm-followup-card">
                        <div className={`vm-fu-bar ${fu.status === 'Overdue' ? 'bar-red' : 'bar-blue'}`} />
                        <div className="vm-fu-main">
                          <div className="vm-fu-top">
                            <span
                              className={`vm-badge-status ${
                                fu.status === 'Overdue' ? 'vm-badge-overdue' : 'vm-badge-pending'
                              }`}
                            >
                              {fu.status || 'Pending'}
                            </span>
                          </div>
                          <h4 className="vm-fu-title">{fu.title || fu.type || 'Follow up'}</h4>
                          {fu.notes && <span className="vm-fu-subtext">{fu.notes}</span>}
                          <div className="vm-fu-assignee">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, color: '#6b7280' }}>
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                            <span className="vm-fu-assignee-lbl">Assign To:</span>
                            <span className="vm-fu-assignee-val">
                              { fu.assignedTo || vieableLead?.assignedTo || 'Unassigned'}
                            </span>
                          </div>
                          <div className="vm-fu-footer">
                            <span className="vm-fu-time">
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', marginRight: '3px' }}>
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                              </svg>
                              {fu.dueDate} {fu.dueTime || ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="vm-empty-center" style={{ padding: '24px 12px' }}>
                      <div className="vm-empty-clock">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.8">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </div>
                      <span className="vm-empty-msg">No follow-ups scheduled</span>
                      <button
                        type="button"
                        className="vm-empty-followup-btn"
                        onClick={() => setIsAddFollowUpOpen(true)}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="12" y1="5" x2="12" y2="19" />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        <span>Add Follow Up</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Meetings Card */}
              <div className="vm-card">
                <div className="vm-card-header">
                  <span className="vm-card-title">Meetings (0)</span>
                </div>
                <div className="vm-card-body vm-empty-center" style={{ padding: '24px 12px' }}>
                  <div className="vm-empty-clock">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <span className="vm-empty-msg">No meetings scheduled</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Far-Right Vertical ACTIONS Sidebar (Close, Call, Email, Edit, Delete ONLY) */}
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

            {/* 2. CALL */}
            {phone && phone !== '-' ? (
              <a
                href={`tel:${phone}`}
                className="vm-action-item"
                title={`Call ${phone}`}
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

            {/* 3. EMAIL */}
            {email && email !== '-' ? (
              <a
                href={`mailto:${email}`}
                className="vm-action-item"
                title={`Send Email to ${email}`}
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
              onClick={handleEdit}
              title="Edit Lead"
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
              onClick={handleDelete}
              title="Delete Lead"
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

      {/* Modal for adding a follow-up directly from view modal */}
      {isAddFollowUpOpen && (
        <FollowUpModal
          isFormOpen={isAddFollowUpOpen}
          isAddOpen={isAddFollowUpOpen}
          defaultLeadId={vieableLead?.id}
          leads={leads}
          followUps={followUpsList}
          onClose={() => setIsAddFollowUpOpen(false)}
          onSubmit={handleCreateFollowUp}
        />
      )}
    </div>
  );
}

export default Viewmodal;

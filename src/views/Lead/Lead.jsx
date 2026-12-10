import { useState, useMemo } from 'react';
import Leadmodal from '../../components/Leadmodal/Leadmodal';
import Viewmodal from '../../components/Leadmodal/Viewmodal';
import './Lead.css';
import MeetingModal from '../../components/MeetindModal/MeetingModal';
import { getAvatarGradient, buildAssigneeSections } from '../../utils/helpers';

function getEmployeeDisplayName(assignedTo = '') {
  if (!assignedTo || assignedTo === 'Unassigned') return 'Unassigned';
  return assignedTo.replace(/\s*\([^)]*\)/, '').trim();
}

function getEmployeeRole(assignedTo = '') {
  if (!assignedTo || assignedTo === 'Unassigned') return '';
  const match = assignedTo.match(/\(([^)]+)\)/);
  return match ? match[1].trim() : '';
}

// Stage badge CSS class helper
function getStageClass(stage = '') {
  const s = stage.toLowerCase();
  if (s.includes('new')) return 'stage-new';
  if (s.includes('contact')) return 'stage-contacted';
  if (s.includes('qualif')) return 'stage-qualified';
  if (s.includes('proposal')) return 'stage-proposal';
  if (s.includes('negotiat')) return 'stage-negotiation';
  if (s.includes('won')) return 'stage-won';
  if (s.includes('lost')) return 'stage-lost';
  return 'stage-default';
}

// Status badge CSS class helper
function getStatusClass(status = '') {
  const s = status.toLowerCase();
  if (s.includes('active')) return 'status-active';
  if (s.includes('pending')) return 'status-pending';
  if (s.includes('hold')) return 'status-on-hold';
  if (s.includes('inact')) return 'status-inactive';
  if (s.includes('convert')) return 'status-converted';
  if (s.includes('lost')) return 'status-lost';
  if (s.includes('hot')) return 'status-active';
  if (s.includes('warm')) return 'status-pending';
  if (s.includes('cold')) return 'status-inactive';
  return 'status-active';
}

function Lead({
  leads = [],
  setLeads,
  handleAddLead,
  handleDeleteLead,
  handleEditLead,
  loading = false,
  error = '',
  onRetry,
  followUps = [],
  onAddFollowUp,
  onAddMeeting,
  staff = []
}) {
  const assigneeSections = useMemo(() => buildAssigneeSections(staff), [staff]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);

  const [vieableLead, setvieableLead] = useState(null);
  const [viewModalLead, setViewModalLead] = useState(false);

  const[isMeetingOpen,setIsMeetingOpen]=useState(false);
  const[meetingLead,setMeetingLead]=useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState('ALL');
  const [selectedAssignee, setSelectedAssignee] = useState('ALL');
  //const [expandedLeadId, setExpandedLeadId] = useState(null);
  const [reassignToast, setReassignToast] = useState('');

  // Pipeline summary statistics
  const stats = useMemo(() => {
    const list = Array.isArray(leads) ? leads : [];
    const totalCount = list.length;
    const totalValue = list.reduce(
      (sum, l) => sum + (Number(l.dealValue) || 0),
      0
    );
    const avgValue = totalCount > 0 ? Math.round(totalValue / totalCount) : 0;
    const wonCount = list.filter((l) =>
      (l.leadStage || l.pipelineStage)?.toLowerCase().includes('won')
    ).length;
    const wonValue = list
      .filter((l) => (l.leadStage || l.pipelineStage)?.toLowerCase().includes('won'))
      .reduce((sum, l) => sum + (Number(l.dealValue) || 0), 0);

    return {
      totalCount,
      totalValue,
      avgValue,
      wonCount,
      wonValue,
    };
  }, [leads]);

  // Filter leads by search query and pipeline stage
  const filteredLeads = useMemo(() => {
    const list = Array.isArray(leads) ? leads : [];
    const query = searchQuery.trim().toLowerCase();

    return list.filter((lead) => {
      const stage = lead.leadStage || lead.pipelineStage || '';
      const matchesSearch =
        !query ||
        lead.name?.toLowerCase().includes(query) ||
        lead.email?.toLowerCase().includes(query) ||
        lead.phone?.toLowerCase().includes(query) ||
        lead.assignedTo?.toLowerCase().includes(query) ||
        lead.status?.toLowerCase().includes(query) ||
        lead.serviceInterestedIn?.toLowerCase().includes(query) ||
        lead.city?.toLowerCase().includes(query) ||
        lead.state?.toLowerCase().includes(query) ||
        lead.country?.toLowerCase().includes(query) ||
        lead.acquisitionSource?.toLowerCase().includes(query) ||
        lead.description?.toLowerCase().includes(query);

      const matchesStage =
        selectedStage === 'ALL' || stage === selectedStage;

      const matchesAssignee =
        selectedAssignee === 'ALL' ||
        (selectedAssignee === 'Unassigned'
          ? !lead.assignedTo || lead.assignedTo === 'Unassigned'
          : lead.assignedTo === selectedAssignee);

      return matchesSearch && matchesStage && matchesAssignee;
    });
  }, [leads, searchQuery, selectedStage, selectedAssignee]);

  function handleOpenAdd() {
    setIsAddOpen(true);
    setEditingLead(null);
  }

  function handleEdit(leadOrId) {
    setViewModalLead(false);
    const leadObj = (typeof leadOrId === 'object' && leadOrId !== null)
      ? leadOrId
      : leads.find((l) => String(l.id) === String(leadOrId));
    setEditingLead(leadObj);
    setIsEditOpen(true);
  }

  function handleView(lead) {
    setViewModalLead(true);
    setvieableLead(lead);
    setIsEditOpen(false);
    setIsAddOpen(false);
  }

  function handleSaveLead(leadData) {
    const newLead = { id: Date.now().toString(), ...leadData };
    if (handleAddLead) {
      handleAddLead(newLead);
    } else if (setLeads) {
      setLeads((prev) => [...prev, newLead]);
    }
  }

  function handleUpdateLead(updatedLead) {
    if (handleEditLead) {
      handleEditLead(updatedLead);
    } else if (setLeads) {
      setLeads((prev) =>
        prev.map((l) => (l.id === updatedLead.id ? updatedLead : l))
      );
    }
  }

  function handleQuickReassign(lead, newAssignee) {
    const updated = {
      ...lead,
      assignedTo: newAssignee,
    };
    
    handleUpdateLead(updated);
    const displayName = getEmployeeDisplayName(newAssignee);
    setReassignToast(
      newAssignee === 'Unassigned'
        ? `Lead unassigned`
        : `Assigned to ${displayName}`
    );
    setTimeout(() => {
      setReassignToast('');
    }, 2800);
  }

  function handleDelete(lead) {
    if (!lead) return;
    if (window.confirm(`Are you sure you want to delete "${lead.name || lead.email || 'this lead'}"?`)) {
      handleDeleteLead(lead.id);
      setViewModalLead(false);
    }
  }

  function handleMeeting(lead){
    setIsMeetingOpen(true);
    setMeetingLead(lead);
  }

  function handleMeetingSuccess(lead){
    onAddMeeting(lead);
  }

  //function toggleRowExpand(leadId) {
  //  setExpandedLeadId((prev) => (prev === leadId ? null : leadId));
  //}

  const STAGE_OPTIONS = [
    `All (${leads.length})`,
    'New Lead',
    'Contacted',
    'Qualified',
    'Proposal Sent',
    'Negotiation',
    'Closed Won',
    'Lost',
  ];

  return (
    <div className="lead-page-wrapper">
      <div className="lead-container">
        {/* Reassign notification toast */}
        {reassignToast && (
          <div className="lead-reassign-toast" role="status">
            <span className="toast-icon">✓</span>
            <span className="toast-text">{reassignToast}</span>
          </div>
        )}

        {/* Error banner if server sync failed but local leads exist */}
        {error && leads.length > 0 && (
          <div className="lead-warning-banner">
            <span className="banner-icon">⚠️</span>
            <span className="banner-text">Notice: {error}. Showing saved local records.</span>
            {onRetry && (
              <button type="button" className="lead-banner-retry-btn" onClick={onRetry}>
                Retry Sync
              </button>
            )}
          </div>
        )}

        {/* Header Toolbar */}
        <div className="lead-header">
          <div className="lead-header-info">
            <div className="lead-title-badge-row">
              <h2 className="lead-heading">
                <span>👥</span> Leads Directory
              </h2>
              <span className="lead-count-badge">
                {filteredLeads.length} of {leads.length} Records
              </span>
            </div>
            <p className="lead-subheading">
              Track fabric inquiries, bulk textile orders, dyeing & printing requests, and sales pipeline
            </p>
          </div>

          <div className="lead-toolbar">
            {/* Search Input on the Left Side of the Screen */}
            <div className="lead-toolbar-left">
              <div className="lead-search-box">
                <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  placeholder="Search Lead"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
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

            {/* Another Filter Options on the Right Side of the Screen */}
            <div className="lead-toolbar-right">
              {/* Stage Filter Dropdown */}
              <select
                className="lead-filter-select"
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                aria-label="Filter by stage"
              >
                {STAGE_OPTIONS.map((stg) => (
                  <option key={stg} value={stg}>{stg}</option>
                ))}
              </select>

              {/* Assignee Filter Dropdown */}
              <select
                className="lead-filter-select lead-assignee-filter"
                value={selectedAssignee}
                onChange={(e) => setSelectedAssignee(e.target.value)}
                aria-label="Filter by assigned role"
              >
                <option value="ALL">All Assignees (All Roles)</option>
                <option value="Unassigned">Unassigned Only</option>
                {assigneeSections.map((sec) => (
                  <optgroup key={sec.category} label={`${sec.icon} ${sec.category}`}>
                    {sec.members.map((member) => (
                      <option key={member} value={member}>
                        {member}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              {/* Add Lead Button */}
              <button className="add-lead-btn" onClick={handleOpenAdd}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Add Lead</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick KPI Stats Bar */}
        <div className="lead-stats-grid">
          <div className="lead-stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Total Leads</span>
              <div className="stat-icon-wrapper icon-blue">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
            </div>
            <div className="stat-value">{stats.totalCount}</div>
            <span className="stat-hint">Total pipeline contacts</span>
          </div>

          <div className="lead-stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Pipeline Value</span>
              <div className="stat-icon-wrapper icon-teal">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
            </div>
            <div className="stat-value">${stats.totalValue.toLocaleString()}</div>
            <span className="stat-hint">Total estimated pipeline</span>
          </div>

          <div className="lead-stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Avg. Deal Size</span>
              <div className="stat-icon-wrapper icon-purple">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3v18h18" />
                  <path d="m19 9-5 5-4-4-3 3" />
                </svg>
              </div>
            </div>
            <div className="stat-value">${stats.avgValue.toLocaleString()}</div>
            <span className="stat-hint">Average potential per lead</span>
          </div>

          <div className="lead-stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Closed Won</span>
              <div className="stat-icon-wrapper icon-emerald">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
            </div>
            <div className="stat-value">
              {stats.wonCount}{' '}
              <span className="stat-subval">(${stats.wonValue.toLocaleString()})</span>
            </div>
            <span className="stat-hint">Successfully converted</span>
          </div>
        </div>

        {/* Quick Stage Filter Pills */}
        <div className="lead-stage-filter-tabs">
          {STAGE_OPTIONS.map((stg) => {
            const count =
              stg === 'ALL'
                ? leads.length
                : leads.filter((l) => (l.leadStage || l.pipelineStage) === stg).length;
            const isActive = selectedStage === stg;

            return (
              <button
                key={stg}
                type="button"
                className={`lead-stage-tab ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedStage(stg)}
              >
                <span>{stg === 'ALL' ? 'All Leads' : stg}</span>
                <span className="stage-tab-badge">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Content Section: Loading, Error, Empty, or Table */}
        {loading && leads.length === 0 ? (
          <div className="lead-status-state">
            <div className="lead-spinner" aria-hidden="true"></div>
            <h3>Loading leads...</h3>
            <p>Connecting to database server</p>
          </div>
        ) : error && leads.length === 0 ? (
          <div className="lead-status-state error-variant">
            <div className="lead-error-icon">⚠️</div>
            <h3>Unable to load leads</h3>
            <p>{error}</p>
            {onRetry && (
              <button type="button" className="add-lead-btn primary-large" onClick={onRetry}>
                <span>🔄 Retry Connection</span>
              </button>
            )}
          </div>
        ) : leads.length === 0 ? (
          <div className="lead-empty-state">
            <div className="empty-icon-circle">👥</div>
            <h3>No leads in your directory yet</h3>
            <p>Start tracking prospects by adding your first lead to the pipeline.</p>
            <button className="add-lead-btn primary-large" onClick={handleOpenAdd}>
              <span className="plus-icon">+</span> Add First Lead
            </button>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="lead-no-results">
            <span className="no-results-icon">🔎</span>
            <h3>No matching leads found</h3>
            <p>No results found for "{searchQuery}".</p>
            <button
              type="button"
              className="reset-filter-btn"
              onClick={() => {
                setSearchQuery('');
                setSelectedStage('ALL');
              }}
            >
              Reset Search & Filters
            </button>
          </div>
        ) : (
          <div className="lead-table-wrapper">
            <div className="lead-table-scroll">
              <table className="lead-table">
                {/* User-specified 7 Columns: Sr No, Name, Contact, Status, Lead Stage, Assign To, Actions */}
                <thead>
                  <tr>
                    <th className="th-sr">Sr No</th>
                    <th className="th-name">Name</th>
                    <th className="th-contact">Contact</th>
                    <th className="th-status">Status</th>
                    <th className="th-stage">Lead Stage</th>
                    <th className="th-assigned">Assign To</th>
                    <th className="th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead, index) => {
                    const displayName = lead.name || lead.email || 'Unnamed Lead';
                    //const isExpanded = expandedLeadId === lead.id;
                    const stage = lead.leadStage || lead.pipelineStage || 'New Lead';
                    const status = lead.status || 'Active';
                    const assignedName = lead.assignedTo
                      ? lead.assignedTo.replace(/\s*\([^)]*\)/, '')
                      : '';
                    const dealNum = Number(lead.dealValue);
                    const formattedDeal =
                      !isNaN(dealNum) && dealNum > 0
                        ? `$${dealNum.toLocaleString()}`
                        : lead.dealValue || '—';

                    return (
                      <>
                        <tr
                          key={lead.id}
                          className="lead-table-row"
                        >
                          {/* 1. Sr No */}
                          <td className="td-sr">
                            <span className="sr-number">{index + 1}</span>
                          </td>

                          {/* 2. Name (Avatar + Name) */}
                          <td className="td-name">
                            <div className="lead-name-cell">
                              <div
                                className="lead-table-avatar"
                                style={{ background: getAvatarGradient(displayName) }}
                              >
                                {displayName.charAt(0).toUpperCase()}
                              </div>
                              <span className="lead-name" title={displayName}>
                                {displayName}
                              </span>
                            </div>
                          </td>

                          {/* 3. Contact (Phone & Email) */}
                          <td className="td-contact">
                            <div className="contact-cell-stacked">
                              {lead.phone ? (
                                <a
                                  href={`tel:${lead.phone}`}
                                  className="contact-phone-link"
                                  title={`Call ${lead.phone}`}
                                >
                                  <svg className="cell-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                  </svg>
                                  <span>{lead.phone}</span>
                                </a>
                              ) : null}

                              {lead.email ? (
                                <a
                                  href={`mailto:${lead.email}`}
                                  className="contact-email-link"
                                  title={`Email ${lead.email}`}
                                >
                                  <svg className="cell-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect width="20" height="16" x="2" y="4" rx="2" />
                                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                  </svg>
                                  <span>{lead.email}</span>
                                </a>
                              ) : null}

                              {!lead.phone && !lead.email && (
                                <span className="cell-muted-dash">—</span>
                              )}
                            </div>
                          </td>

                          {/* 4. Status (Distinct Column) */}
                          <td className="td-status">
                            <span className={`status-pill ${getStatusClass(status)}`}>
                              {status}
                            </span>
                          </td>

                          {/* 5. Lead Stage (Distinct Column) */}
                          <td className="td-stage">
                            <span className={`stage-pill ${getStageClass(stage)}`}>
                              <span className="stage-dot"></span>
                              <span>{stage}</span>
                            </span>
                          </td>

                          {/* 6. Assign To (Dropdown Box with Admins, Team Leader, Sales Manager, Sales Executive) */}
                          <td className="td-assigned">
                            <div className="table-assign-wrapper">
                              <select
                                className={`table-assign-dropdown ${!lead.assignedTo || lead.assignedTo === 'Unassigned'
                                  ? 'is-unassigned'
                                  : 'is-assigned'
                                  }`}
                                value={lead.assignedTo || 'Unassigned'}
                                onChange={(e) => handleQuickReassign(lead, e.target.value)}
                                title={`Assigned To: ${lead.assignedTo || 'Unassigned'} (Click to change)`}
                              >
                                <option value="Unassigned">⚪ Unassigned</option>
                                {assigneeSections.map((sec) => (
                                  <optgroup key={sec.category} label={`${sec.icon} ${sec.category}`}>
                                    {sec.members.map((member) => (
                                      <option key={member} value={member}>
                                        {member}
                                      </option>
                                    ))}
                                  </optgroup>
                                ))}
                                {lead.assignedTo &&
                                  lead.assignedTo !== 'Unassigned' &&
                                  !assigneeSections.some((sec) => sec.members.includes(lead.assignedTo)) && (
                                    <optgroup label="📌 Custom">
                                      <option value={lead.assignedTo}>{lead.assignedTo}</option>
                                    </optgroup>
                                  )}
                              </select>
                            </div>
                          </td>

                          {/* 7. Actions (View, Edit, Delete) */}
                          <td className="td-actions">
                            <div className="action-buttons-group actions-group">
                              <button
                                type="button"
                                className="action-btn view-btn"
                                onClick={() => handleView(lead)}
                                title="View lead details"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                              </button>

                              <button
                                type="button"
                                className="action-btn meeting-btn"
                                onClick={()=>handleMeeting(lead)}
                                title="Meeting"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11" />
                                  <rect x="2" y="6" width="14" height="12" rx="2" />
                                </svg>
                              </button>

                              <button
                                type="button"
                                className="action-btn edit-btn"
                                onClick={() => handleEdit(lead)}
                                title="Edit lead details"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                </svg>
                              </button>

                              <button
                                type="button"
                                className="action-btn delete-btn"
                                onClick={() => handleDelete(lead)}
                                title="Delete lead record"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Inline Expandable Details Row (All detailed info revealed here on View click) */}
                        {/*{isExpanded && (
                          <tr className="lead-expanded-row">
                            <td colSpan="7">
                              <div className="lead-details-card">
                                <div className="details-header">
                                  <div className="details-header-title">
                                    <span className="details-badge">Complete Lead Profile</span>
                                    <h4>{displayName}</h4>
                                    <span className="lead-id-tag">ID: {lead.id}</span>
                                  </div>
                                  <div className="details-header-actions">
                                     <button
                                      type="button"
                                      className="lead-action-btn modal-popup-btn"
                                      onClick={() => handleView(lead)}
                                      title="Open side bar details"
                                    >
                                      <span>Full Modal</span>
                                    </button> 
                                    <button
                                      type="button"
                                      className="lead-action-btn edit-btn"
                                      onClick={() => handleEdit(lead)}
                                    >
                                      ✏️ Edit Lead
                                    </button>
                                    <button
                                      type="button"
                                      className="details-close-btn"
                                      onClick={() => setExpandedLeadId(null)}
                                      title="Close details"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>

                                <div className="details-grid">
                                  
                                  <div className="details-section">
                                    <h5 className="section-title">
                                      <span>👤 Contact & Personal Info</span>
                                    </h5>
                                    <div className="detail-item-list">
                                      <div className="detail-item">
                                        <span className="detail-label">Full Name:</span>
                                        <span className="detail-value">{lead.name || '—'}</span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Email Address:</span>
                                        <span className="detail-value">
                                          {lead.email ? (
                                            <a href={`mailto:${lead.email}`}>{lead.email}</a>
                                          ) : (
                                            '—'
                                          )}
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Phone Number:</span>
                                        <span className="detail-value">
                                          {lead.phone ? (
                                            <a href={`tel:${lead.phone}`}>{lead.phone}</a>
                                          ) : (
                                            '—'
                                          )}
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Gender:</span>
                                        <span className="detail-value">{lead.gender || '—'}</span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Date of Birth:</span>
                                        <span className="detail-value">{lead.dob || '—'}</span>
                                      </div>
                                    </div>
                                  </div>

                                  
                                  <div className="details-section">
                                    <h5 className="section-title">
                                      <span>📍 Complete Address & Location</span>
                                    </h5>
                                    <div className="detail-item-list">
                                      <div className="detail-item">
                                        <span className="detail-label">Street Address:</span>
                                        <span className="detail-value">{lead.address || '—'}</span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">City:</span>
                                        <span className="detail-value">{lead.city || '—'}</span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">State / Province:</span>
                                        <span className="detail-value">{lead.state || '—'}</span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Postal / Pincode:</span>
                                        <span className="detail-value">{lead.pincode || '—'}</span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Country:</span>
                                        <span className="detail-value">{lead.country || '—'}</span>
                                      </div>
                                    </div>
                                  </div>

                                  
                                  <div className="details-section">
                                    <h5 className="section-title">
                                      <span>💼 Stage, Status, Assign & Service</span>
                                    </h5>
                                    <div className="detail-item-list">
                                      <div className="detail-item">
                                        <span className="detail-label">Service / Fabric Inquired:</span>
                                        <span className="detail-value service-highlight">
                                          🧵 {lead.serviceInterestedIn || 'Pure Cotton Bulk Wholesale'}
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Lead Stage:</span>
                                        <span className="detail-value">
                                          <span className={`stage-pill ${getStageClass(stage)}`}>
                                            <span className="stage-dot"></span>
                                            {stage}
                                          </span>
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Lead Status:</span>
                                        <span className="detail-value">
                                          <span className={`status-pill ${getStatusClass(status)}`}>
                                            {status}
                                          </span>
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Assigned To:</span>
                                        <span className="detail-value assigned-user-highlight">
                                          👤 {lead.assignedTo || 'Unassigned'}
                                          {getEmployeeRole(lead.assignedTo) && (
                                            <span className="assignee-role-tag">
                                              {getEmployeeRole(lead.assignedTo)}
                                            </span>
                                          )}
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Deal Value:</span>
                                        <span className="detail-value highlight-value">
                                          {formattedDeal}
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="detail-label">Acquisition Source:</span>
                                        <span className="detail-value">
                                          <span className="source-tag">{lead.acquisitionSource || 'Direct'}</span>
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  
                                  <div className="details-section full-width">
                                    <h5 className="section-title">
                                      <span>📝 Notes & Project Requirements</span>
                                    </h5>
                                    <div className="detail-description-block">
                                      {lead.description ? (
                                        <p>{lead.description}</p>
                                      ) : (
                                        <p className="no-desc-text">
                                          No notes or project description specified for this lead. Click "Edit Lead" to add notes.
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}*/}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="lead-table-footer">
              <div className="footer-left">
                <span>
                  Showing <strong>{filteredLeads.length}</strong> of <strong>{leads.length}</strong> leads
                </span>
                {selectedStage !== 'ALL' && (
                  <span className="filter-badge-active">
                    Stage: <strong>{selectedStage}</strong>
                  </span>
                )}
                {searchQuery && (
                  <span className="filter-badge-active">
                    Search: <strong>"{searchQuery}"</strong>
                  </span>
                )}
              </div>
              <div className="footer-right">
                <span className="pipeline-sum-text">
                  Filtered Pipeline: <strong>${filteredLeads.reduce((acc, l) => acc + (Number(l.dealValue) || 0), 0).toLocaleString()}</strong>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* adding/editing modal */}
        <Leadmodal
          isFormOpen={isAddOpen || isEditOpen}
          isAddOpen={isAddOpen}
          isEditOpen={isEditOpen}
          selectedLead={editingLead}
          onClose={() => {
            setIsAddOpen(false);
            setIsEditOpen(false);
            setEditingLead(null);
          }}
          onLeadSuccessAdd={handleSaveLead}
          onLeadSuccess={handleSaveLead}
          onLeadSuccessEdit={handleUpdateLead}
          staff={staff}
        />

        {/* View Modal */}
        <Viewmodal
          isOpen={viewModalLead}
          vieableLead={vieableLead}
          onClose={() => {
            setViewModalLead(false);
          }}
          onEdit={handleEdit}
          onDelete={handleDelete}
          leads={leads}
          followUps={followUps}
          onAddFollowUp={onAddFollowUp}
        />
    
        {/*meetindmodal*/}
        <MeetingModal
          isOpen={isMeetingOpen}
          selectedlead={meetingLead}
          onClose={()=>{
            setIsMeetingOpen(false)
          }}
          onSuccess={handleMeetingSuccess}
        />

      </div>
    </div>
  );
}

export default Lead;

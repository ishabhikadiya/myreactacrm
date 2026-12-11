import { useState } from 'react';
import StaffModal from '../../components/StaffModal/StaffModal';
import ViewModal from '../../components/StaffModal/ViewModal';
import { getAvatarGradient, getStatusClass } from '../../utils/helpers';
import '../Lead/Lead.css';

function FactorySupervisor({ staff = [], handleStaffSave, handleUpdateStaff, handleStaffDelete }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewingSupervisor, setViewingSupervisor] = useState(null);

  const allSupervisors = staff.filter(
    (item) => item.staffCategory === 'Factory Supervisor'
  );

  return (
    <div className="lead-page-wrapper">
      <div className="lead-container">
        {/* Header */}
        <div className="lead-header">
          <div className="staff-header-row">
            <div className="lead-header-info">
              <div className="lead-title-badge-row">
                <h2 className="lead-heading">
                  <span>🏭</span> Factory Supervisor
                </h2>
                <span className="lead-count-badge">
                  {allSupervisors.length} {allSupervisors.length === 1 ? 'Member' : 'Members'}
                </span>
              </div>
              <p className="lead-subheading">
                Manage factory supervisors, floor assignments, and status
              </p>
            </div>

            <button
              type="button"
              className="add-lead-btn"
              onClick={() => {
                setIsAddOpen(true);
                setEditingStaff(null);
                setIsEditOpen(false);
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Add Factory Supervisor</span>
            </button>
          </div>
        </div>

        {/* Factory Supervisor Table */}
        <div className="lead-table-wrapper">
          <div className="lead-table-scroll">
            <table className="lead-table">
              <thead>
                <tr>
                  <th className="th-sr">Sr No</th>
                  <th>Staff ID</th>
                  <th>Supervisor Name</th>
                  <th>Mobile Number</th>
                  <th>Designation</th>
                  <th>Status</th>
                  <th>Created By</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allSupervisors.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No factory supervisor records found.
                    </td>
                  </tr>
                ) : (
                  allSupervisors.map((item, index) => {
                    const name = item.staffName || 'Unnamed';
                    return (
                      <tr key={item.id || item.staffId || index} className="lead-table-row">
                        <td className="td-sr">
                          <span className="sr-number">{index + 1}</span>
                        </td>
                        <td>
                          <span className="staff-id-badge">{item.staffId || '—'}</span>
                        </td>
                        <td>
                          <div className="lead-name-cell">
                            <div
                              className="lead-table-avatar"
                              style={{ background: getAvatarGradient(name) }}
                            >
                              {name.charAt(0).toUpperCase()}
                            </div>
                            <span className="lead-name" title={name}>
                              {name}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="staff-phone-text">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 2 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                            <span>{item.mobileNumber || '—'}</span>
                          </span>
                        </td>
                        <td>
                          <span>{item.designation || '—'}</span>
                        </td>
                        <td>
                          <span className={`stage-pill ${getStatusClass(item.status || 'Active')}`}>
                            <span className="stage-dot"></span>
                            <span>{item.status || 'Active'}</span>
                          </span>
                        </td>
                        <td>{item.createdBy || '—'}</td>
                        <td className="td-actions">
                          <div className="action-buttons-group actions-group">
                            <button
                              type="button"
                              className="action-btn view-btn"
                              title="View supervisor details"
                              onClick={() => {
                                setViewingSupervisor(item);
                                setIsViewOpen(true);
                              }}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="action-btn edit-btn"
                              title="Edit supervisor details"
                              onClick={() => {
                                setIsAddOpen(false);
                                setIsEditOpen(true);
                                setEditingStaff(item);
                              }}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="action-btn delete-btn"
                              title="Delete supervisor record"
                              onClick={() => handleStaffDelete && handleStaffDelete(item.id)}
                            >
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
      </div>

      <StaffModal
        isOpen={isAddOpen || isEditOpen}
        isAddOpen={isAddOpen}
        isEditOpen={isEditOpen}
        selectedStaff={editingStaff}
        defaultCategory="Factory Supervisor"
        modalTitle="Factory Supervisor"
        onClose={() => {
          setIsAddOpen(false);
          setIsEditOpen(false);
          setEditingStaff(null);
        }}
        onStaffAdd={handleStaffSave}
        onStaffEdit={handleUpdateStaff}
      />

      <ViewModal
        isOpen={isViewOpen}
        onClose={() => {
          setIsViewOpen(false);
          setViewingSupervisor(null);
        }}
        selectedStaff={viewingSupervisor}
      />
    </div>
  );
}

export default FactorySupervisor;

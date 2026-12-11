import { useState, useMemo } from 'react';
import StaffModal from '../../components/StaffModal/StaffModal';
import ViewModal from '../../components/StaffModal/ViewModal';
import { getAvatarGradient, getStatusClass, formatSalary } from '../../utils/helpers';
import '../Lead/Lead.css';
import './Staff.css';

function Staff({ staff = [], setStaff, handleStaffSave, handleUpdateStaff, handleStaffDelete ,postUsers}) {

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState(null);
    const [viewingStaff, setViewingStaff] = useState(null);
    const [isViewOpen, setIsViewOpen] = useState(false);

    async function handleStaffAdd(newStaff) {
        handleStaffSave(newStaff);
    }

    function handleStaffEdit(updateedstaff){
        handleUpdateStaff(updateedstaff);
    }

    const stats = useMemo(() => {
        const totalCount = staff.length;
        const activeCount = staff.filter(
            (s) => String(s.status || 'Active').toLowerCase() === 'active'
        ).length;
        const categoriesCount = new Set(
            staff.map((s) => s.staffCategory).filter(Boolean)
        ).size;

        return { totalCount, activeCount, categoriesCount };
    }, [staff]);

    return (
        <div className="lead-page-wrapper">
            <div className="lead-container">
                {/* Header */}
                <div className="lead-header">
                    <div className="staff-header-row">
                        <div className="lead-header-info">
                            <div className="lead-title-badge-row">
                                <h2 className="lead-heading">
                                    <span>🧑‍💼</span> All Staff
                                </h2>
                                <span className="lead-count-badge">{stats.totalCount} Members</span>
                            </div>
                            <p className="lead-subheading">
                                View and manage all staff members, roles, and status
                            </p>
                        </div>

                        <button
                            type="button"
                            className="add-lead-btn"
                            onClick={() => {
                                setEditingStaff(null);
                                setIsEditOpen(false);
                                setIsAddOpen(true);
                            }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            <span>Add Staff</span>
                        </button>
                    </div>
                </div>

                {/* Summary KPI Cards */}
                <div className="staff-stats-grid">
                    <div className="staff-stat-card">
                        <div className="stat-card-header">
                            <span className="stat-label">Total Staff</span>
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
                        <span className="stat-hint">Registered team members</span>
                    </div>

                    <div className="staff-stat-card">
                        <div className="stat-card-header">
                            <span className="stat-label">Active Staff</span>
                            <div className="stat-icon-wrapper icon-emerald">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                            </div>
                        </div>
                        <div className="stat-value">{stats.activeCount}</div>
                        <span className="stat-hint">Currently working on duty</span>
                    </div>

                    <div className="staff-stat-card">
                        <div className="stat-card-header">
                            <span className="stat-label">Departments</span>
                            <div className="stat-icon-wrapper icon-purple">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                            </div>
                        </div>
                        <div className="stat-value">{stats.categoriesCount}</div>
                        <span className="stat-hint">Active staff categories</span>
                    </div>
                </div>

                {/* Staff Table (Essential Details) */}
                <div className="lead-table-wrapper">
                    <div className="lead-table-scroll">
                        <table className="lead-table">
                            <thead>
                                <tr>
                                    <th className="th-sr">Sr No</th>
                                    <th>Staff ID</th>
                                    <th>Staff Name</th>
                                    <th>Mobile Number</th>
                                    <th>Staff Category</th>
                                    <th>Status</th>
                                    <th>Created By</th>
                                    <th className="th-actions">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {staff.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                                            No staff records found.
                                        </td>
                                    </tr>
                                ) : (
                                    staff.map((item, index) => {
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
                                                    <span className="staff-category-tag">{item.staffCategory || '—'}</span>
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
                                                            title="View staff details"
                                                            onClick={() => {
                                                                setViewingStaff(item);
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
                                                            title="Edit staff details"
                                                            onClick={() => {
                                                                setIsAddOpen(false);
                                                                setEditingStaff(item);
                                                                setIsEditOpen(true);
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
                                                            title="Delete staff record"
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
                modalTitle="Staff"
                onClose={() => {
                    setIsAddOpen(false);
                    setIsEditOpen(false);
                    setEditingStaff(null);
                }}
                onStaffAdd={handleStaffAdd}
                onStaffEdit={handleStaffEdit}
                postUsers={postUsers}            
            />

            <ViewModal
                isOpen={isViewOpen}
                onClose={() => {
                    setIsViewOpen(false);
                    setViewingStaff(null);
                }}
                selectedStaff={viewingStaff}
            />
        </div>
    );
}

export default Staff;

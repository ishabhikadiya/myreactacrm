import './Dashboard.css';
import { useState } from 'react';
import Leadmodal from '../../components/Leadmodal/Leadmodal';

function Dashboard({
    currentUser,
    navigate,
    leads = [],
    setLeads,
    followUps = [],
    meetings = [],
    products = [],
    handleAddLead,

}) {
    // Simple KPI calculations
    const totalLeads = leads.length;

    const pendingFollowUps = followUps.filter((f) => f.status !== 'Complete' && f.status !== 'Completed').length;

    const wonDeals = leads.filter((l) => l.pipelineStage === 'Closed Won' || l.leadStage === 'Won').length;

    const totalProducts = products.length;

    // Today's date (YYYY-MM-DD in local time)
    const now = new Date();
    const todayDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    function formatMeetingTime(scheduleAt = '') {
        if (!scheduleAt.includes('T')) return '';
        const timePart = scheduleAt.split('T')[1] || '';
        const [hStr, mStr = '00'] = timePart.split(':');
        const h = parseInt(hStr, 10);
        if (isNaN(h)) return timePart;
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${String(h12).padStart(2, '0')}:${mStr.slice(0, 2)} ${ampm}`;
    }

    const todayFollowUps = followUps
        .filter((f) => f.dueDate === todayDate)
        .map((f) => ({
            id: `followup-${f.id}`,
            kind: f.type || 'Follow-Up',
            title: f.title || f.followUp || 'Follow Up',
            leadName: f.leadName || '—',
            time: f.dueTime || 'Today',
            status: f.status || 'Pending',
        }));

    const todayMeetings = meetings
        .filter((m) => (m.scheduleAt || '').startsWith(todayDate) || m.dueDate === todayDate)
        .map((m) => ({
            id: `meeting-${m.id}`,
            kind: 'Meeting',
            title: m.subject || 'Meeting',
            leadName: m.leadName || '—',
            time: formatMeetingTime(m.scheduleAt) || m.dueTime || 'Today',
            status: m.status || 'Scheduled',
        }));

    const todaySchedule = [...todayFollowUps, ...todayMeetings];
    const recentLeads = [...leads].reverse().slice(0, 5);

    const displayName = currentUser?.name || (currentUser?.email ? currentUser.email.split('@')[0] : 'User');

    const [isAddOpen, setIsAddOpen] = useState(false);

    function handleSaveLead(leadData) {
        const newLead = { id: Date.now().toString(), ...leadData };
        if (handleAddLead) {
            handleAddLead(newLead);
        } else if (setLeads) {
            setLeads((prev) => [...prev, newLead]);
        }
    }
    return (
        <div className="dashboard-page">
            {/* Top Header */}
            <div className="dashboard-header">
                <div className="dashboard-header-info">
                    <h1 className="dashboard-title">
                        <span>📊</span> Welcome back, {displayName}!
                    </h1>
                    <p className="dashboard-subtitle">
                        Here is your daily overview of leads, today&apos;s schedule, and sales activity.
                    </p>
                </div>
            </div>

            {/* 4 Summary KPI Cards */}
            <div className="dashboard-kpi-grid">
                <div className="dashboard-kpi-card">
                    <div className="kpi-card-header">
                        <span className="kpi-card-label">Total Leads</span>
                        <div className="kpi-icon icon-blue">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                        </div>
                    </div>
                    <div className="kpi-card-value">{totalLeads}</div>
                    <span className="kpi-card-hint">Total registered in CRM</span>
                </div>

                <div className="dashboard-kpi-card">
                    <div className="kpi-card-header">
                        <span className="kpi-card-label">Pending Follow-Ups</span>
                        <div className="kpi-icon icon-purple">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                            </svg>
                        </div>
                    </div>
                    <div className="kpi-card-value">{pendingFollowUps}</div>
                    <span className="kpi-card-hint">Scheduled calls &amp; meetings</span>
                </div>

                <div className="dashboard-kpi-card">
                    <div className="kpi-card-header">
                        <span className="kpi-card-label">Won / Closed Deals</span>
                        <div className="kpi-icon icon-emerald">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                        </div>
                    </div>
                    <div className="kpi-card-value">{wonDeals}</div>
                    <span className="kpi-card-hint">Successfully converted</span>
                </div>

                <div className="dashboard-kpi-card">
                    <div className="kpi-card-header">
                        <span className="kpi-card-label">Active Products</span>
                        <div className="kpi-icon icon-amber">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                        </div>
                    </div>
                    <div className="kpi-card-value">{totalProducts}</div>
                    <span className="kpi-card-hint">Available catalog items</span>
                </div>
            </div>

            {/* 2-Column Overview: Today's Schedule and Recent Leads */}
            <div className="dashboard-columns-grid">
                {/* Column 1: Today's Schedule */}
                <div className="dashboard-panel">
                    <div className="dashboard-panel-header">
                        <div className="panel-title-group">
                            <h3 className="dashboard-panel-title">📅 Today&apos;s Schedule</h3>
                            <span className="panel-count-badge">{todaySchedule.length}</span>
                        </div>
                        <button
                            type="button"
                            className="panel-link-btn"
                            onClick={() => navigate('/follow-ups')}
                        >
                            View All →
                        </button>
                    </div>

                    <div className="dashboard-panel-body">
                        {todaySchedule.length === 0 ? (
                            <div className="dashboard-empty-state">
                                <p>No schedule for today.</p>
                            </div>
                        ) : (
                            <div className="dashboard-list">
                                {todaySchedule.map((item) => (
                                    <div key={item.id} className="dashboard-list-item">
                                        <div className="item-main-info">
                                            <span className="item-primary-title">
                                                {item.title}
                                            </span>
                                            <span className="item-sub-title">
                                                {item.kind} • Lead: <strong>{item.leadName}</strong>
                                            </span>
                                        </div>
                                        <div className="item-side-info">
                                            <span className="item-date-text">
                                                {item.time}
                                            </span>
                                            <span className={`status-badge ${(item.status || 'Pending').toLowerCase().replace(/\s+/g, '-')}`}>
                                                {item.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Column 2: Recent Leads */}
                <div className="dashboard-panel">
                    <div className="dashboard-panel-header">
                        <div className="panel-title-group">
                            <h3 className="dashboard-panel-title">👥 Recent Leads</h3>
                            <span className="panel-count-badge">{recentLeads.length}</span>
                        </div>
                        <button
                            type="button"
                            className="panel-link-btn"
                            onClick={() => navigate('/leads')}
                        >
                            View All →
                        </button>
                    </div>

                    <div className="dashboard-panel-body">
                        {recentLeads.length === 0 ? (
                            <div className="dashboard-empty-state">
                                <p>No leads registered yet.</p>
                            </div>
                        ) : (
                            <div className="dashboard-list">
                                {recentLeads.map((lead) => (
                                    <div key={lead.id} className="dashboard-list-item">
                                        <div className="item-main-info">
                                            <span className="item-primary-title">{lead.name || 'Unnamed Lead'}</span>
                                            <span className="item-sub-title">{lead.email || lead.phone || 'No contact'}</span>
                                        </div>
                                        <div className="item-side-info">
                                            {lead.dealValue ? (
                                                <span className="item-deal-value">
                                                    ${Number(lead.dealValue).toLocaleString()}
                                                </span>
                                            ) : null}
                                            <span className={`status-badge ${(lead.leadStage || lead.status || 'New').toLowerCase().replace(/\s+/g, '-')}`}>
                                                {lead.leadStage || lead.status || 'New Lead'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal for adding/editing a lead */}
            {isAddOpen && (
                <Leadmodal
                    isFormOpen={true}
                    isAddOpen={isAddOpen}
                    onClose={() => setIsAddOpen(false)}
                    onLeadSuccessAdd={handleSaveLead}
                />
            )}

        </div>
    );
}

export default Dashboard;

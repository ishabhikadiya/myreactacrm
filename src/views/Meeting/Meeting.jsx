import '../Lead/Lead.css';

// Helper to determine status pill class
function getStatusClass(status = '') {
  const s = String(status).toLowerCase();
  if (s === 'completed' || s === 'complete') return 'stage-green';
  if (s === 'scheduled' || s === 'pending') return 'stage-yellow';
  return 'stage-red';
}

// Helper to format ISO datetime (e.g. 2026-11-26T18:35) into readable date and 12-hour time
function formatSchedule(scheduleAt) {
  if (!scheduleAt) return '—';
  if (typeof scheduleAt === 'string' && scheduleAt.includes('T')) {
    const [datePart, timePart] = scheduleAt.split('T');
    if (!timePart) return datePart;
    const [hStr, mStr = '00'] = timePart.split(':');
    const h = parseInt(hStr, 10);
    if (!isNaN(h)) {
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      return `${datePart} • ${String(h12).padStart(2, '0')}:${mStr.slice(0, 2)} ${ampm}`;
    }
    return `${datePart} • ${timePart}`;
  }
  return scheduleAt;
}

function getScheduleDisplay(m) {
  if (m.scheduleAt) {
    return formatSchedule(m.scheduleAt);
  }
  if (m.dueDate) {
    return `${m.dueDate}${m.dueTime ? ` • ${m.dueTime}` : ''}`;
  }
  return '—';
}

function Meeting({ meetings = [] }) {

  return (
    <div className="lead-page-wrapper">
      <div className="lead-container">
        {/* Header */}
        <div className="lead-header">
          <div className="lead-header-info">
            <div className="lead-title-badge-row">
              <h2 className="lead-heading">
                <span>🤝</span> Meetings
              </h2>
              <span className="lead-count-badge">{meetings.length} Scheduled</span>
            </div>
            <p className="lead-subheading">
              Manage client meetings, scheduled conferences, and team discussions
            </p>
          </div>
        </div>

        {/* Meetings Table */}
        <div className="lead-table-wrapper">
          <div className="lead-table-scroll">
            <table className="lead-table">
              <thead>
                <tr>
                  <th className="th-sr">Sr No</th>
                  <th className="th-name">Meeting Subject</th>
                  <th className="th-contact">Lead Name</th>
                  <th className="th-status">Schedule Date &amp; Time</th>
                  <th className="th-stage">Status</th>
                  <th className="th-assigned">Assign To</th>
                </tr>
              </thead>
              <tbody>
                {meetings.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No meetings scheduled yet.
                    </td>
                  </tr>
                ) : (
                  meetings.map((m, index) => (
                    <tr key={m.id || index} className="lead-table-row">
                      <td className="td-sr">
                        <span className="sr-number">{index + 1}</span>
                      </td>
                      <td className="td-name">
                        <span className="lead-name">{m.subject || m.title || m.followUp || "Meeting"}</span>
                      </td>
                      <td className="td-contact">
                        <span>{m.leadName || "—"}</span>
                      </td>
                      <td className="td-status">
                        <span>{getScheduleDisplay(m)}</span>
                      </td>
                      <td className="td-stage">
                        <span className={`stage-pill ${getStatusClass(m.status || 'Scheduled')}`}>
                          <span className="stage-dot"></span>
                          <span>{m.status || 'Scheduled'}</span>
                        </span>
                      </td>
                      <td className="td-assigned">
                        <span>{m.meetingHost || 'Unassigned'}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Meeting;

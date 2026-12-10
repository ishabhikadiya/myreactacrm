import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Leaderboard.css';

function Leaderboard({ leads = [] }) {
  
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('wonValue');

  // Group performance by representative
  const repMap = {};
  leads.forEach((l) => {
    const rep = l.assignedTo || 'Unassigned';
    const cleanName = rep.replace(/\s*\([^)]*\)/, '').trim() || 'Unassigned';
    const roleMatch = rep.match(/\(([^)]+)\)/);
    const role = roleMatch ? roleMatch[1].trim() : '';
    const stage = (l.leadStage || l.pipelineStage || '').toLowerCase();
    const dealVal = Number(l.dealValue) || 0;
    const isWon = stage.includes('won');
    const isLost = stage.includes('lost');

    if (!repMap[rep]) {
      repMap[rep] = {
        rep,
        name: cleanName,
        role,
        count: 0,
        wonCount: 0,
        lostCount: 0,
        pipelineValue: 0,
        wonValue: 0,
      };
    }

    repMap[rep].count += 1;
    repMap[rep].pipelineValue += dealVal;
    if (isWon) {
      repMap[rep].wonCount += 1;
      repMap[rep].wonValue += dealVal;
    } else if (isLost) {
      repMap[rep].lostCount += 1;
    }
  });

  const repsList = Object.values(repMap).map((r) => {
    const closed = r.wonCount + r.lostCount;
    const winRate = closed > 0
      ? Math.round((r.wonCount / closed) * 100)
      : r.count > 0
      ? Math.round((r.wonCount / r.count) * 100)
      : 0;
    return { ...r, winRate };
  });

  // Summary numbers
  const totalReps = repsList.length;
  const totalWonRevenue = repsList.reduce((sum, r) => sum + r.wonValue, 0);
  const totalWonDeals = repsList.reduce((sum, r) => sum + r.wonCount, 0);
  const totalClosedDeals = repsList.reduce((sum, r) => sum + r.wonCount + r.lostCount, 0);
  const avgTeamWinRate = totalClosedDeals > 0
    ? Math.round((totalWonDeals / totalClosedDeals) * 100)
    : 0;

  // Filter and sort representatives
  const filteredReps = repsList
    .filter((r) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return r.name.toLowerCase().includes(q) || r.role.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (sortBy === 'wonValue') return b.wonValue - a.wonValue;
      if (sortBy === 'wonCount') return b.wonCount - a.wonCount;
      if (sortBy === 'pipelineValue') return b.pipelineValue - a.pipelineValue;
      if (sortBy === 'leadsCount') return b.count - a.count;
      if (sortBy === 'winRate') return b.winRate - a.winRate;
      return 0;
    });

  return (
    <div className="leaderboard-page">
      {/* Simple Header */}
      <div className="leaderboard-header">
        <div className="leaderboard-header-info">
          <div className="leaderboard-title-row">
            <h1 className="leaderboard-title">
              <span>🏆</span> Sales Leaderboard
            </h1>
            <span className="leaderboard-badge">{totalReps} Representatives</span>
          </div>
          <p className="leaderboard-subtitle">
            Performance overview of sales representatives, closed deals, and revenue.
          </p>
        </div>
      </div>

      {leads.length === 0 ? (
        <div className="leaderboard-empty-card">
          <div className="empty-icon-wrap">📊</div>
          <h3>No Representative Data Found</h3>
          <p>Add leads assigned to sales representatives to view performance rankings.</p>
          <button type="button" className="empty-action-btn" onClick={() => navigate('/leads')}>
            + Go to Leads
          </button>
        </div>
      ) : (
        <>
          {/* 4 Simple Summary Cards */}
          <div className="leaderboard-kpi-grid">
            <div className="kpi-card">
              <span className="kpi-card-label">Sales Representatives</span>
              <span className="kpi-card-value">{totalReps}</span>
              <span className="kpi-card-hint">Total team members</span>
            </div>

            <div className="kpi-card">
              <span className="kpi-card-label">Total Won Revenue</span>
              <span className="kpi-card-value text-won">${totalWonRevenue.toLocaleString()}</span>
              <span className="kpi-card-hint">{totalWonDeals} closed deals</span>
            </div>

            <div className="kpi-card">
              <span className="kpi-card-label">Deals Won</span>
              <span className="kpi-card-value">{totalWonDeals}</span>
              <span className="kpi-card-hint">Successfully converted</span>
            </div>

            <div className="kpi-card">
              <span className="kpi-card-label">Team Win Rate</span>
              <span className="kpi-card-value">{avgTeamWinRate}%</span>
              <span className="kpi-card-hint">Closed conversion rate</span>
            </div>
          </div>

          {/* Simple Toolbar */}
          <div className="leaderboard-toolbar">
            <input
              type="text"
              className="toolbar-search-input"
              placeholder="Search representative by name or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="toolbar-sort-wrap">
              <label htmlFor="sort-select" className="sort-label">Sort by:</label>
              <select
                id="sort-select"
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="wonValue">Won Revenue ($)</option>
                <option value="wonCount">Deals Won</option>
                <option value="pipelineValue">Pipeline Value ($)</option>
                <option value="leadsCount">Assigned Leads</option>
                <option value="winRate">Win Rate (%)</option>
              </select>
            </div>
          </div>

          {/* Simple Performance Table */}
          {filteredReps.length === 0 ? (
            <div className="leaderboard-no-results">
              <p>No representatives match "{searchTerm}".</p>
              <button
                type="button"
                className="empty-action-btn"
                onClick={() => setSearchTerm('')}
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="leaderboard-table-card">
              <div className="leaderboard-table-wrapper">
                <table className="leaderboard-table">
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }}>Rank</th>
                      <th>Representative</th>
                      <th>Assigned Leads</th>
                      <th>Deals Won</th>
                      <th>Deals Lost</th>
                      <th>Win Rate</th>
                      <th>Won Revenue</th>
                      <th>Total Pipeline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReps.map((r, idx) => (
                      <tr key={r.rep}>
                        <td className="rank-cell">#{idx + 1}</td>
                        <td>
                          <div className="rep-info-cell">
                            <div className="rep-avatar-simple">
                              {r.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="rep-details">
                              <strong className="rep-name-text">{r.name}</strong>
                              {r.role && <span className="rep-role-text">{r.role}</span>}
                            </div>
                          </div>
                        </td>
                        <td>{r.count} leads</td>
                        <td className="text-won font-semibold">{r.wonCount}</td>
                        <td className="text-muted">{r.lostCount}</td>
                        <td>
                          <span className="win-rate-pill">{r.winRate}%</span>
                        </td>
                        <td className="font-semibold">${r.wonValue.toLocaleString()}</td>
                        <td>${r.pipelineValue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Leaderboard;

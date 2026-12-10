import { useNavigate } from 'react-router-dom';
import './Analytics.css';

// Helper to get stage badge styling class
function getStageClass(stage = '') {
  const s = stage.toLowerCase();
  if (s.includes('won')) return 'stage-won';
  if (s.includes('lost')) return 'stage-lost';
  if (s.includes('qualif')) return 'stage-qualified';
  if (s.includes('contact')) return 'stage-contacted';
  if (s.includes('negotiat')) return 'stage-negotiation';
  return 'stage-default';
}

function Analytics({ leads = [] }) {
  const navigate = useNavigate();

  // Essential summary numbers
  const totalLeads = leads.length;
  const totalValue = leads.reduce((sum, l) => sum + (Number(l.dealValue) || 0), 0);

  // Won deals
  const wonLeads = leads.filter((l) =>
    (l.leadStage || l.pipelineStage || '').toLowerCase().includes('won')
  );
  const wonCount = wonLeads.length;
  const wonValue = wonLeads.reduce((sum, l) => sum + (Number(l.dealValue) || 0), 0);

  // Active in-pipeline leads
  const activeLeads = leads.filter((l) => {
    const s = (l.leadStage || l.pipelineStage || '').toLowerCase();
    return !s.includes('won') && !s.includes('lost');
  });
  const activeCount = activeLeads.length;

  // Lost deals & Win rate
  const lostCount = leads.filter((l) =>
    (l.leadStage || l.pipelineStage || '').toLowerCase().includes('lost')
  ).length;
  const closedCount = wonCount + lostCount;
  const winRate = closedCount > 0 ? Math.round((wonCount / closedCount) * 100) : 0;
  const avgDealSize = totalLeads > 0 ? Math.round(totalValue / totalLeads) : 0;

  // Breakdown by Stage
  const stageMap = {};
  leads.forEach((l) => {
    const stage = l.leadStage || l.pipelineStage || 'New Lead';
    if (!stageMap[stage]) stageMap[stage] = { name: stage, count: 0, value: 0 };
    stageMap[stage].count += 1;
    stageMap[stage].value += Number(l.dealValue) || 0;
  });
  const stagesList = Object.values(stageMap).sort((a, b) => b.value - a.value);

  // Breakdown by Source
  const sourceMap = {};
  leads.forEach((l) => {
    const source = l.acquisitionSource || 'Direct / Other';
    if (!sourceMap[source]) sourceMap[source] = { source, count: 0 };
    sourceMap[source].count += 1;
  });
  const sourcesList = Object.values(sourceMap).sort((a, b) => b.count - a.count);

  // 4 Essential KPI Cards
  const kpiCards = [
    {
      label: 'Total Leads',
      value: totalLeads.toString(),
      badge: `${activeCount} Active`,
      badgeType: 'info',
      hint: 'Total registered leads',
      color: '#2563eb',
      icon: '👥',
    },
    {
      label: 'Pipeline Value',
      value: `$${totalValue.toLocaleString()}`,
      badge: `Avg: $${avgDealSize.toLocaleString()}`,
      badgeType: 'neutral',
      hint: 'Combined value of leads',
      color: '#8b5cf6',
      icon: '💼',
    },
    {
      label: 'Closed Won',
      value: `$${wonValue.toLocaleString()}`,
      badge: `${wonCount} Won`,
      badgeType: 'positive',
      hint: 'Successfully closed revenue',
      color: '#10b981',
      icon: '🏆',
    },
    {
      label: 'Win Rate',
      value: `${winRate}%`,
      badge: `${closedCount} Closed`,
      badgeType: 'warning',
      hint: 'Won vs closed ratio',
      color: '#f59e0b',
      icon: '🎯',
    },
  ];

  return (
    <div className="analytics-page">
      {/* Header */}
      <div className="analytics-header">
        <div className="analytics-header-info">
          <div className="analytics-title-row">
            <h1 className="analytics-title">
              <span>📈</span> Analytics &amp; Pipeline
            </h1>
            <span className="analytics-live-badge">
              <span className="live-dot"></span> {totalLeads} Total Leads
            </span>
          </div>
          <p className="analytics-subtitle">
            Essential overview of sales pipeline, revenue, and lead performance.
          </p>
        </div>
      </div>

      {/* When no leads exist */}
      {totalLeads === 0 ? (
        <div className="analytics-empty-card">
          <div className="empty-icon-wrap">📊</div>
          <h3>No Lead Records Found</h3>
          <p>Add leads to view revenue analytics and pipeline performance.</p>
          <button type="button" className="empty-action-btn" onClick={() => navigate('/leads')}>
            + Go to Leads
          </button>
        </div>
      ) : (
        <>
          {/* 4 Essential KPI Cards */}
          <div className="analytics-grid">
            {kpiCards.map((card, i) => (
              <div key={i} className="analytics-card" style={{ '--accent-c': card.color }}>
                <div className="analytics-card-top">
                  <span className="analytics-card-label">{card.label}</span>
                  <div className="analytics-card-icon" style={{ fontSize: '18px' }}>
                    {card.icon}
                  </div>
                </div>
                <div className="analytics-card-main">
                  <span className="analytics-card-value">{card.value}</span>
                  <span className={`analytics-card-badge badge-${card.badgeType}`}>
                    {card.badge}
                  </span>
                </div>
                <span className="analytics-card-hint">{card.hint}</span>
              </div>
            ))}
          </div>

          {/* 2 Essential Breakdowns (Stages & Sources) */}
          <div className="analytics-multi-col-grid">
            {/* Deals by Funnel Stage */}
            <div className="analytics-section-card">
              <div className="section-card-header">
                <div className="section-title-wrap">
                  <h3 className="section-title">📊 Deals by Stage</h3>
                  <span className="section-badge">{stagesList.length} Stages</span>
                </div>
                <span className="section-meta">Lead count and deal value per stage</span>
              </div>

              <div className="stages-list">
                {stagesList.map((st) => {
                  const pct = totalValue > 0 ? Math.round((st.value / totalValue) * 100) : 0;
                  return (
                    <div key={st.name} className="stage-row-item">
                      <div className="stage-row-top">
                        <div className="stage-row-left">
                          <span className={`stage-badge ${getStageClass(st.name)}`}>{st.name}</span>
                          <span className="stage-count-text">
                            <strong>{st.count}</strong> {st.count === 1 ? 'lead' : 'leads'}
                          </span>
                        </div>
                        <div className="stage-row-right">
                          <strong className="stage-value-text">${st.value.toLocaleString()}</strong>
                          <span className="stage-pct-text">{pct}%</span>
                        </div>
                      </div>
                      <div className="stage-progress-track">
                        <div
                          className="stage-progress-bar-fill"
                          style={{ width: `${Math.max(pct, 5)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Leads by Acquisition Source */}
            <div className="analytics-section-card">
              <div className="section-card-header">
                <div className="section-title-wrap">
                  <h3 className="section-title">🌐 Lead Sources</h3>
                  <span className="section-badge">{sourcesList.length} Sources</span>
                </div>
                <span className="section-meta">Where incoming leads originate from</span>
              </div>

              <div className="sources-list">
                {sourcesList.map((src) => {
                  const pct = totalLeads > 0 ? Math.round((src.count / totalLeads) * 100) : 0;
                  return (
                    <div key={src.source} className="source-row-item">
                      <div className="source-row-info">
                        <span className="source-name" title={src.source}>{src.source}</span>
                        <span className="source-pct-label">{src.count} ({pct}%)</span>
                      </div>
                      <div className="source-bar-wrapper">
                        <div className="source-bar-track">
                          <div
                            className="source-bar-fill"
                            style={{ width: `${Math.max(pct, 6)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;

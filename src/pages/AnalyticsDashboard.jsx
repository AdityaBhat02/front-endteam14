import React, { useState, useEffect } from 'react';
import '../styles/AnalyticsDashboard.css';
import { getAnalyticsSummary, getProjectAnalytics, getTransactionLogs } from '../services/analyticsService';

const AnalyticsDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [projectData, setProjectData] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('market');

  // ROI Calculator state
  const [investmentAmount, setInvestmentAmount] = useState(5000000);
  const [yearsToHold, setYearsToHold] = useState(5);
  const [selectedRoi, setSelectedRoi] = useState(12.5);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [sum, proj, txns] = await Promise.all([
        getAnalyticsSummary(),
        getProjectAnalytics(),
        getTransactionLogs(null, 30)
      ]);
      setSummary(sum);
      setProjectData(proj);
      setTransactions(txns);
    } catch {
      setError('⚠️ Cannot connect to backend. Start: cd server && node index.js');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const calcROI = (base, rate, years) => {
    const final = base * Math.pow(1 + rate / 100, years);
    return { final, profit: final - base, totalROI: ((final - base) / base) * 100 };
  };
  const roi = calcROI(investmentAmount, selectedRoi, yearsToHold);

  if (loading) return (
    <div className="analytics-dashboard">
      <div className="analytics-header"><h1>Analytics Dashboard</h1><p className="subtitle">Loading live data...</p></div>
    </div>
  );

  if (error) return (
    <div className="analytics-dashboard">
      <div className="analytics-header"><h1>Analytics Dashboard</h1></div>
      <div className="analytics-content">
        <div style={{ padding: '2rem', textAlign: 'center', opacity: 0.7 }}>
          <p>{error}</p>
          <button onClick={fetchAll} style={{ marginTop: '1rem', padding: '0.5rem 1.5rem', cursor: 'pointer' }}>Retry</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="analytics-dashboard">
      <div className="analytics-header">
        <h1>Investment Analytics Dashboard</h1>
        <p className="subtitle">Real-time market insights from live database</p>
      </div>

      <div className="analytics-content">
        {/* ── Market Overview (Platform Stats) ── */}
        <section className="section market-overview">
          <h2>Platform Overview</h2>
          <div className="metrics-row">
            <div className="metric-box">
              <p className="metric-label">Total Users</p>
              <p className="metric-value">{Number(summary?.users?.total_users) || 0}</p>
              <p className="metric-sub">{Number(summary?.users?.customers) || 0} Customers · {Number(summary?.users?.builders) || 0} Builders</p>
            </div>
            <div className="metric-box">
              <p className="metric-label">Total Plots</p>
              <p className="metric-value">{Number(summary?.plots?.total_plots) || 0}</p>
              <p className="metric-sub">{Number(summary?.plots?.available_plots) || 0} Available · {Number(summary?.plots?.sold_plots) || 0} Sold</p>
            </div>
            <div className="metric-box">
              <p className="metric-label">Total Bookings</p>
              <p className="metric-value">{Number(summary?.bookings?.total_bookings) || 0}</p>
              <p className="metric-sub">{Number(summary?.bookings?.confirmed_bookings) || 0} Confirmed · {Number(summary?.bookings?.pending_bookings) || 0} Pending</p>
            </div>
            <div className="metric-box">
              <p className="metric-label">Revenue (Confirmed)</p>
              <p className="metric-value">₹{(Number(summary?.payments?.total_revenue)/10000000).toFixed(2)}Cr</p>
              <p className="metric-sub">{Number(summary?.payments?.completed_payments) || 0} payments completed</p>
            </div>
            <div className="metric-box">
              <p className="metric-label">Avg Plot Price</p>
              <p className="metric-value">₹{(Number(summary?.plots?.avg_plot_price)/100000).toFixed(1)}L</p>
              <p className="metric-sub">Range: ₹{(Number(summary?.plots?.min_price)/100000).toFixed(1)}L – ₹{(Number(summary?.plots?.max_price)/100000).toFixed(1)}L</p>
            </div>
          </div>
        </section>

        {/* ── View Toggle ── */}
        <div className="analytics-controls">
          <div className="view-toggle">
            {['market','roi','comparison','activity'].map(v => (
              <button key={v} className={`toggle-btn ${viewMode === v ? 'active' : ''}`} onClick={() => setViewMode(v)}>
                {v === 'market' ? 'Market Analysis' : v === 'roi' ? 'ROI Calculator' : v === 'comparison' ? 'Project Comparison' : '🕒 Activity Log'}
              </button>
            ))}
          </div>
        </div>

        {/* ── MARKET ANALYSIS ── */}
        {viewMode === 'market' && (
          <section className="section market-analysis">
            <h2>Project Market Analysis</h2>
            <div className="projects-grid">
              {projectData.map(p => (
                <div key={p.project_id} className="project-analysis-card" onClick={() => { setSelectedRoi(Number(p.avg_price) > 0 ? 12.5 : 10); setViewMode('roi'); }}>
                  <div className="card-header">
                    <h3>{p.project_name}</h3>
                    <span className="location">{p.location}</span>
                  </div>
                  <div className="card-metrics">
                    <div className="metric"><span className="label">Builder</span><span className="value">{p.builder_name}</span></div>
                    <div className="metric"><span className="label">Avg Price</span><span className="value">₹{(Number(p.avg_price)/100000).toFixed(2)}L</span></div>
                    <div className="metric"><span className="label">Available</span><span className="value roi">{p.available}</span></div>
                    <div className="metric"><span className="label">Sold</span><span className="value">{p.sold}</span></div>
                    <div className="metric"><span className="label">Revenue</span><span className="value">₹{(Number(p.confirmed_revenue)/10000000).toFixed(2)}Cr</span></div>
                  </div>
                  <div className="market-trend">
                    <p className="trend-label">Inventory Utilization</p>
                    <div className="trend-bar">
                      <div className="trend-fill" style={{ width: `${p.actual_plots > 0 ? ((Number(p.sold)+Number(p.blocked))/Number(p.actual_plots))*100 : 0}%` }} />
                    </div>
                    <p className="trend-value">{p.actual_plots > 0 ? (((Number(p.sold)+Number(p.blocked))/Number(p.actual_plots))*100).toFixed(0) : 0}% Utilized</p>
                  </div>
                  <button className="btn-select">Analyze →</button>
                </div>
              ))}
              {projectData.length === 0 && <p style={{ opacity: 0.6 }}>No projects in database yet.</p>}
            </div>
          </section>
        )}

        {/* ── ROI CALCULATOR ── */}
        {viewMode === 'roi' && (
          <section className="section roi-calculator">
            <h2>ROI Estimation Calculator</h2>
            <div className="calculator-container">
              <div className="calculator-panel">
                <div className="input-group">
                  <label>Investment Amount</label>
                  <div className="input-with-slider">
                    <input type="number" value={investmentAmount} onChange={e => setInvestmentAmount(Number(e.target.value))} step="100000" />
                    <span className="currency">₹</span>
                  </div>
                  <input type="range" min="1000000" max="50000000" step="100000" value={investmentAmount} onChange={e => setInvestmentAmount(Number(e.target.value))} className="slider" />
                  <div className="slider-labels"><span>₹10L</span><span>₹5Cr</span></div>
                </div>
                <div className="input-group">
                  <label>Years to Hold</label>
                  <div className="input-with-number">
                    <input type="number" value={yearsToHold} onChange={e => setYearsToHold(Number(e.target.value))} min="1" max="30" />
                  </div>
                  <input type="range" min="1" max="30" value={yearsToHold} onChange={e => setYearsToHold(Number(e.target.value))} className="slider" />
                  <div className="slider-labels"><span>1 Yr</span><span>30 Yrs</span></div>
                </div>
                <div className="input-group">
                  <label>Expected Annual ROI (%)</label>
                  <input type="number" value={selectedRoi} onChange={e => setSelectedRoi(Number(e.target.value))} step="0.5" min="1" max="50" />
                </div>
                <div className="roi-info"><p className="roi-label">Avg DB Plot Price: ₹{(Number(summary?.plots?.avg_plot_price)/100000).toFixed(1)}L</p></div>
              </div>
              <div className="results-panel">
                <div className="result-card">
                  <h3>Investment Summary</h3>
                  <div className="result-metric"><span>Initial Investment</span><strong>₹{(investmentAmount/100000).toFixed(2)}L</strong></div>
                  <div className="result-metric"><span>Years to Hold</span><strong>{yearsToHold} Years</strong></div>
                  <div className="result-metric"><span>Annual ROI Rate</span><strong>{selectedRoi}%</strong></div>
                </div>
                <div className="result-card highlight">
                  <h3>Projected Returns</h3>
                  <div className="result-metric"><span>Final Value</span><strong className="value-large">₹{(roi.final/100000).toFixed(2)}L</strong></div>
                  <div className="result-metric"><span>Total Profit</span><strong className="profit">₹{(roi.profit/100000).toFixed(2)}L</strong></div>
                  <div className="result-metric"><span>Total ROI</span><strong className="roi-percentage">{roi.totalROI.toFixed(1)}%</strong></div>
                </div>
                <div className="investment-recommendation">
                  <h4>Recommendation</h4>
                  {roi.totalROI > 60
                    ? <div className="recommendation excellent"><p>✅ Excellent Investment</p><p className="desc">High ROI with strong growth potential</p></div>
                    : roi.totalROI > 40
                    ? <div className="recommendation good"><p>✓ Good Investment</p><p className="desc">Solid returns over the holding period</p></div>
                    : <div className="recommendation moderate"><p>↔ Moderate Investment</p><p className="desc">Stable returns with market dynamics</p></div>
                  }
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── PROJECT COMPARISON ── */}
        {viewMode === 'comparison' && (
          <section className="section comparison">
            <h2>Project Comparison</h2>
            <div className="comparison-table-wrapper">
              <table className="comparison-table">
                <thead>
                  <tr><th>Project</th><th>Location</th><th>Builder</th><th>Total</th><th>Available</th><th>Sold</th><th>Avg Price</th><th>Revenue</th></tr>
                </thead>
                <tbody>
                  {projectData.map(p => (
                    <tr key={p.project_id}>
                      <td><strong>{p.project_name}</strong></td>
                      <td>{p.location}</td>
                      <td>{p.builder_name}</td>
                      <td>{p.actual_plots}</td>
                      <td className="roi-value">{p.available}</td>
                      <td>{p.sold}</td>
                      <td>₹{(Number(p.avg_price)/100000).toFixed(2)}L</td>
                      <td className="trend-value">₹{(Number(p.confirmed_revenue)/10000000).toFixed(2)}Cr</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {projectData.length > 0 && (
              <div className="insights">
                <div className="insight-card">
                  <h4>⭐ Most Plots</h4>
                  <p>{projectData.reduce((a,b) => Number(b.actual_plots) > Number(a.actual_plots) ? b : a).project_name} — {projectData.reduce((a,b) => Number(b.actual_plots) > Number(a.actual_plots) ? b : a).actual_plots} plots</p>
                </div>
                <div className="insight-card">
                  <h4>💰 Highest Revenue</h4>
                  <p>{projectData.reduce((a,b) => Number(b.confirmed_revenue) > Number(a.confirmed_revenue) ? b : a).project_name}</p>
                </div>
                <div className="insight-card">
                  <h4>🏆 Most Available</h4>
                  <p>{projectData.reduce((a,b) => Number(b.available) > Number(a.available) ? b : a).project_name} — {projectData.reduce((a,b) => Number(b.available) > Number(a.available) ? b : a).available} plots</p>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── ACTIVITY LOG ── */}
        {viewMode === 'activity' && (
          <section className="section activity-log">
            <h2>Transaction Activity Log</h2>
            <div className="comparison-table-wrapper">
              <table className="comparison-table">
                <thead>
                  <tr><th>#</th><th>User</th><th>Role</th><th>Action</th><th>Time</th></tr>
                </thead>
                <tbody>
                  {transactions.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', opacity: 0.6, padding: '1rem' }}>No activity logged yet.</td></tr>}
                  {transactions.map(t => (
                    <tr key={t.log_id}>
                      <td>#{t.log_id}</td>
                      <td>{t.user_name}<br/><small>{t.user_email}</small></td>
                      <td><span className={`status-badge status-${t.user_role?.toLowerCase()}`}>{t.user_role}</span></td>
                      <td>{t.action}</td>
                      <td>{new Date(t.created_at).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;

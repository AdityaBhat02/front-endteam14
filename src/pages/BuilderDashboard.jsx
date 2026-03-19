import React, { useState, useEffect, useMemo } from 'react';
import '../styles/BuilderDashboard.css';
import { useAuth } from '../contexts/AuthContext';
import { getProjects, createProject, updateProject } from '../services/projectService';
import { getPlots, updatePlotStatus, createPlot, saveLegalInfo } from '../services/plotService';
import { getBuilderBookings } from '../services/bookingService';

const BuilderDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [viewMode, setViewMode] = useState('overview');
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Modals
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectFormData, setProjectFormData] = useState({ project_name: '', location: '', total_plots: '' });
  const [editingProject, setEditingProject] = useState(null);

  // Plot modal
  const [showPlotModal, setShowPlotModal] = useState(false);
  const [plotFormData, setPlotFormData] = useState({ plot_number: '', area_sqft: '', facing: 'East', price: '' });

  // Legal modal
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [legalTarget, setLegalTarget] = useState(null);
  const [legalForm, setLegalForm] = useState({ katha_type: '', rera_status: '', dc_conversion: '', document_url: '' });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const all = await getProjects();
      setProjects(all);
      if (all.length > 0 && !selectedProject) setSelectedProject(all[0]);
    } catch {
      showToast('⚠️ Cannot reach backend server', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchInventory = async (projectId) => {
    if (!projectId) return;
    try {
      const data = await getPlots({ project_id: projectId });
      setInventory(data);
    } catch { /* silent */ }
  };

  const fetchBookings = async (projectId) => {
    if (!projectId) return;
    try {
      const data = await getBuilderBookings(projectId);
      setBookings(data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchProjects(); }, []);
  useEffect(() => {
    if (selectedProject) {
      fetchInventory(selectedProject.project_id);
      fetchBookings(selectedProject.project_id);
    }
  }, [selectedProject]);

  const projectInventory = useMemo(() => {
    if (filterStatus === 'All') return inventory;
    return inventory.filter(p => p.status === filterStatus.toUpperCase());
  }, [inventory, filterStatus]);

  const metrics = useMemo(() => {
    const available = inventory.filter(p => p.status === 'AVAILABLE').length;
    const blocked   = inventory.filter(p => p.status === 'BLOCKED').length;
    const sold      = inventory.filter(p => p.status === 'SOLD').length;
    const revenue   = inventory.filter(p => p.status === 'SOLD').reduce((s, p) => s + Number(p.price), 0);
    const avgPrice  = inventory.length > 0 ? inventory.reduce((s, p) => s + Number(p.price), 0) / inventory.length : 0;
    return { available, blocked, sold, revenue, avgPrice };
  }, [inventory]);

  // ── Project Modal ──
  const handleSaveProject = async () => {
    try {
      if (editingProject) {
        await updateProject(editingProject.project_id, projectFormData);
        showToast(`✓ Project updated`);
      } else {
        await createProject({ ...projectFormData, builder_id: user?.builder_id || 1 });
        showToast(`✓ Project created`);
      }
      setShowProjectModal(false);
      setEditingProject(null);
      fetchProjects();
    } catch (err) { showToast(`❌ ${err.message}`, 'error'); }
  };

  // ── Plot Modal ──
  const handleSavePlot = async () => {
    try {
      await createPlot({ ...plotFormData, project_id: selectedProject.project_id });
      showToast('✓ Plot added');
      setShowPlotModal(false);
      setPlotFormData({ plot_number: '', area_sqft: '', facing: 'East', price: '' });
      fetchInventory(selectedProject.project_id);
    } catch (err) { showToast(`❌ ${err.message}`, 'error'); }
  };

  // ── Status change ──
  const handleStatusChange = async (plotId, newStatus) => {
    try {
      await updatePlotStatus(plotId, newStatus);
      showToast(`✓ Plot status → ${newStatus}`);
      fetchInventory(selectedProject.project_id);
    } catch (err) { showToast(`❌ ${err.message}`, 'error'); }
  };

  // ── Legal Modal ──
  const openLegalModal = (plot) => {
    setLegalTarget(plot);
    setLegalForm({
      katha_type: plot.katha_type || '',
      rera_status: plot.rera_status || '',
      dc_conversion: plot.dc_conversion || '',
      document_url: plot.document_url || ''
    });
    setShowLegalModal(true);
  };
  const handleSaveLegal = async () => {
    try {
      await saveLegalInfo(legalTarget.plot_id, legalForm, legalTarget.legal_id || null);
      showToast('✓ Legal info saved');
      setShowLegalModal(false);
      fetchInventory(selectedProject.project_id);
    } catch (err) { showToast(`❌ ${err.message}`, 'error'); }
  };

  // ── Export ──
  const handleExport = () => {
    const headers = ['Plot#', 'Area(sq.ft)', 'Facing', 'Price', 'Status', 'RERA', 'Katha'];
    const rows = inventory.map(p => [p.plot_number, p.area_sqft, p.facing, p.price, p.status, p.rera_status || '-', p.katha_type || '-']);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `inventory-${selectedProject?.project_name || 'export'}-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  if (loading) return <div className="builder-dashboard"><div className="builder-header"><h1>Loading...</h1></div></div>;

  return (
    <div className="builder-dashboard">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <div className="builder-header">
        <h1>Builder Dashboard</h1>
        <p className="subtitle">Manage your projects, inventory, bookings, and legal docs</p>
      </div>

      <div className="builder-content">
        {/* ── Projects Sidebar ── */}
        <aside className="projects-sidebar">
          <div className="sidebar-header">
            <h2>My Projects</h2>
            <button className="btn-new-project" onClick={() => { setEditingProject(null); setProjectFormData({ project_name: '', location: '', total_plots: '' }); setShowProjectModal(true); }}>
              + New
            </button>
          </div>
          <div className="projects-list">
            {projects.length === 0 && <p style={{ padding: '1rem', opacity: 0.6 }}>No projects yet.</p>}
            {projects.map(p => (
              <button
                key={p.project_id}
                className={`project-item ${selectedProject?.project_id === p.project_id ? 'active' : ''}`}
                onClick={() => setSelectedProject(p)}
              >
                <div className="project-item-header">
                  <h3>{p.project_name}</h3>
                  <span className="status-badge status-active">Active</span>
                </div>
                <p className="project-location">📍 {p.location}</p>
                <div className="project-stats">
                  <span>{p.available_plots || 0}/{p.actual_plot_count || 0} Available</span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* ── Main Content ── */}
        {selectedProject && (
          <main className="builder-main">
            {/* View Toggle */}
            <div className="view-controls">
              <div className="view-toggle">
                {['overview', 'inventory', 'bookings', 'analytics'].map(v => (
                  <button key={v} className={`toggle-btn ${viewMode === v ? 'active' : ''}`} onClick={() => setViewMode(v)}>
                    {v === 'overview' ? '📊' : v === 'inventory' ? '📋' : v === 'bookings' ? '📆' : '📈'} {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
              <button className="btn-edit-project" onClick={() => { setEditingProject(selectedProject); setProjectFormData({ project_name: selectedProject.project_name, location: selectedProject.location, total_plots: selectedProject.total_plots }); setShowProjectModal(true); }}>
                Edit Project
              </button>
            </div>

            {/* ── OVERVIEW ── */}
            {viewMode === 'overview' && (
              <div className="overview-section">
                <div className="project-hero">
                  <div className="project-info">
                    <h2>{selectedProject.project_name}</h2>
                    <p className="location">📍 {selectedProject.location}</p>
                    <p>Builder: <strong>{selectedProject.builder_name}</strong></p>
                    <p>Total Plots (planned): <strong>{selectedProject.total_plots || 'N/A'}</strong></p>
                  </div>
                </div>
                <div className="metrics-grid">
                  <div className="metric-card"><h3>Total Plots</h3><p className="metric-value">{Number(selectedProject.actual_plot_count) || 0}</p><p className="metric-desc">In inventory</p></div>
                  <div className="metric-card available"><h3>Available</h3><p className="metric-value">{Number(selectedProject.available_plots) || 0}</p><p className="metric-desc">Ready to book</p></div>
                  <div className="metric-card blocked"><h3>Blocked</h3><p className="metric-value">{Number(selectedProject.blocked_plots) || 0}</p><p className="metric-desc">Under booking</p></div>
                  <div className="metric-card sold"><h3>Sold</h3><p className="metric-value">{Number(selectedProject.sold_plots) || 0}</p><p className="metric-desc">Completed</p></div>
                </div>
              </div>
            )}

            {/* ── INVENTORY ── */}
            {viewMode === 'inventory' && (
              <div className="inventory-section">
                <div className="inventory-controls">
                  <h3>Plot Inventory</h3>
                  <div className="filter-buttons">
                    {['All', 'AVAILABLE', 'BLOCKED', 'SOLD'].map(s => (
                      <button key={s} className={`filter-btn ${filterStatus === s ? 'active' : ''}`} onClick={() => setFilterStatus(s)}>
                        {s} ({s === 'All' ? inventory.length : inventory.filter(p => p.status === s).length})
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn-export" onClick={() => { setShowPlotModal(true); }}>➕ Add Plot</button>
                    <button className="btn-export" onClick={handleExport}>📥 Export</button>
                  </div>
                </div>

                <div className="inventory-summary">
                  <div className="summary-card"><span>Total</span><strong>{inventory.length}</strong></div>
                  <div className="summary-card available"><span>Available</span><strong>{metrics.available}</strong></div>
                  <div className="summary-card blocked"><span>Blocked</span><strong>{metrics.blocked}</strong></div>
                  <div className="summary-card sold"><span>Sold</span><strong>{metrics.sold}</strong></div>
                </div>

                <div className="inventory-table-wrapper">
                  <table className="inventory-table">
                    <thead>
                      <tr><th>Plot#</th><th>Area (sq.ft)</th><th>Facing</th><th>Price</th><th>RERA</th><th>Katha</th><th>Status</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {projectInventory.length === 0 && <tr><td colSpan="8" style={{ textAlign: 'center', opacity: 0.6 }}>No plots found</td></tr>}
                      {projectInventory.map(plot => (
                        <tr key={plot.plot_id}>
                          <td><strong>{plot.plot_number}</strong></td>
                          <td>{Number(plot.area_sqft).toLocaleString()}</td>
                          <td>{plot.facing}</td>
                          <td>₹{(Number(plot.price)/100000).toFixed(2)}L</td>
                          <td><span className={`status-badge ${plot.rera_status ? 'rera-approved' : 'rera-na'}`}>{plot.rera_status || '—'}</span></td>
                          <td>{plot.katha_type || '—'}</td>
                          <td>
                            <select
                              className={`status-select status-${plot.status?.toLowerCase()}`}
                              value={plot.status}
                              onChange={e => handleStatusChange(plot.plot_id, e.target.value)}
                            >
                              <option value="AVAILABLE">AVAILABLE</option>
                              <option value="BLOCKED">BLOCKED</option>
                              <option value="SOLD">SOLD</option>
                            </select>
                          </td>
                          <td>
                            <button className="btn-action-small" onClick={() => openLegalModal(plot)}>📝 Legal</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── BOOKINGS ── */}
            {viewMode === 'bookings' && (
              <div className="bookings-section">
                <h3>Booking Requests — {selectedProject.project_name}</h3>
                {bookings.length === 0 ? (
                  <p style={{ opacity: 0.6, padding: '2rem' }}>No bookings yet for this project.</p>
                ) : (
                  <div className="inventory-table-wrapper">
                    <table className="inventory-table">
                      <thead>
                        <tr><th>Booking#</th><th>Customer</th><th>Plot#</th><th>Area</th><th>Price</th><th>Date</th><th>Status</th><th>Payment</th></tr>
                      </thead>
                      <tbody>
                        {bookings.map(b => (
                          <tr key={b.booking_id}>
                            <td>#{b.booking_id}</td>
                            <td>{b.user_name}<br/><small>{b.user_email}</small><br/><small>{b.user_phone}</small></td>
                            <td><strong>{b.plot_number}</strong></td>
                            <td>{Number(b.area_sqft).toLocaleString()} sq.ft</td>
                            <td>₹{(Number(b.price)/100000).toFixed(2)}L</td>
                            <td>{new Date(b.booking_date).toLocaleDateString('en-IN')}</td>
                            <td><span className={`status-badge status-${b.booking_status?.toLowerCase()}`}>{b.booking_status}</span></td>
                            <td>
                              {b.payment_status
                                ? <span className={`status-badge status-${b.payment_status?.toLowerCase()}`}>{b.payment_status}<br/>₹{(Number(b.payment_amount)/100000).toFixed(2)}L</span>
                                : <span style={{ opacity: 0.5 }}>Pending</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ── ANALYTICS ── */}
            {viewMode === 'analytics' && (
              <div className="analytics-section">
                <h3>Project Analytics — {selectedProject.project_name}</h3>
                <div className="analytics-grid">
                  <div className="analytics-card"><h4>Total Revenue</h4><p className="analytics-value">₹{(metrics.revenue/10000000).toFixed(2)}Cr</p><p className="analytics-desc">From sold plots</p></div>
                  <div className="analytics-card"><h4>Average Plot Price</h4><p className="analytics-value">₹{(metrics.avgPrice/100000).toFixed(2)}L</p><p className="analytics-desc">Across inventory</p></div>
                  <div className="analytics-card"><h4>Sold %</h4><p className="analytics-value">{inventory.length > 0 ? ((metrics.sold / inventory.length)*100).toFixed(0) : 0}%</p><p className="analytics-desc">Of inventory</p></div>
                  <div className="analytics-card"><h4>Utilization</h4><p className="analytics-value">{inventory.length > 0 ? (((metrics.sold + metrics.blocked) / inventory.length)*100).toFixed(0) : 0}%</p><p className="analytics-desc">Sold + Blocked</p></div>
                </div>
                <div className="css-bar-chart">
                  <h4 className="chart-title">Inventory Breakdown</h4>
                  <div className="bar-chart-body">
                    {[
                      { label: 'Available', count: metrics.available, color: 'var(--color-primary)' },
                      { label: 'Blocked',   count: metrics.blocked,   color: 'var(--color-warm)' },
                      { label: 'Sold',      count: metrics.sold,      color: 'var(--color-secondary)' },
                    ].map(bar => (
                      <div key={bar.label} className="bar-row">
                        <span className="bar-label">{bar.label}</span>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: inventory.length > 0 ? `${(bar.count/inventory.length)*100}%` : '0%', background: bar.color }} />
                        </div>
                        <span className="bar-count">{bar.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        )}
      </div>

      {/* ── PROJECT MODAL ── */}
      {showProjectModal && (
        <div className="modal-overlay" onClick={() => setShowProjectModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProject ? 'Edit Project' : 'New Project'}</h2>
              <button className="modal-close" onClick={() => setShowProjectModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              {[['project_name','Project Name','text'],['location','Location','text'],['total_plots','Total Plots (planned)','number']].map(([k,l,t]) => (
                <div className="form-group" key={k}>
                  <label>{l}</label>
                  <input type={t} value={projectFormData[k] || ''} onChange={e => setProjectFormData({...projectFormData,[k]:e.target.value})} placeholder={`Enter ${l.toLowerCase()}`} />
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowProjectModal(false)}>Cancel</button>
              <button className="btn-save" onClick={handleSaveProject}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADD PLOT MODAL ── */}
      {showPlotModal && (
        <div className="modal-overlay" onClick={() => setShowPlotModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>Add New Plot</h2><button className="modal-close" onClick={() => setShowPlotModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Plot Number</label><input type="text" value={plotFormData.plot_number} onChange={e => setPlotFormData({...plotFormData, plot_number: e.target.value})} placeholder="e.g. P4" /></div>
              <div className="form-group"><label>Area (sq.ft)</label><input type="number" value={plotFormData.area_sqft} onChange={e => setPlotFormData({...plotFormData, area_sqft: e.target.value})} /></div>
              <div className="form-group"><label>Facing</label>
                <select value={plotFormData.facing} onChange={e => setPlotFormData({...plotFormData, facing: e.target.value})}>
                  {['East','West','North','South','North-East','North-West','South-East','South-West'].map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Price (₹)</label><input type="number" value={plotFormData.price} onChange={e => setPlotFormData({...plotFormData, price: e.target.value})} /></div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowPlotModal(false)}>Cancel</button>
              <button className="btn-save" onClick={handleSavePlot}>Add Plot</button>
            </div>
          </div>
        </div>
      )}

      {/* ── LEGAL MODAL ── */}
      {showLegalModal && legalTarget && (
        <div className="modal-overlay" onClick={() => setShowLegalModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>Legal Info — Plot {legalTarget.plot_number}</h2><button className="modal-close" onClick={() => setShowLegalModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Katha Type</label><input type="text" value={legalForm.katha_type} onChange={e => setLegalForm({...legalForm, katha_type: e.target.value})} placeholder="A, B, or E-Katha" /></div>
              <div className="form-group"><label>RERA Status</label><input type="text" value={legalForm.rera_status} onChange={e => setLegalForm({...legalForm, rera_status: e.target.value})} placeholder="Approved / Pending" /></div>
              <div className="form-group"><label>DC Conversion</label><input type="text" value={legalForm.dc_conversion} onChange={e => setLegalForm({...legalForm, dc_conversion: e.target.value})} placeholder="Done / Pending" /></div>
              <div className="form-group"><label>Document URL</label><input type="text" value={legalForm.document_url} onChange={e => setLegalForm({...legalForm, document_url: e.target.value})} placeholder="https://..." /></div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowLegalModal(false)}>Cancel</button>
              <button className="btn-save" onClick={handleSaveLegal}>Save Legal Info</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuilderDashboard;

import React, { useState, useEffect, useMemo } from 'react';
import '../styles/Dashboard.css';
import FilterPanel from '../components/FilterPanel';
import PlotCard from '../components/PlotCard';
import PlotComparison from '../components/PlotComparison';
import { useAuth } from '../contexts/AuthContext';
import { getPlots } from '../services/plotService';
import { createBooking, getBookings } from '../services/bookingService';
import { createPayment, updatePaymentStatus } from '../services/paymentService';

const Dashboard = () => {
  const { user } = useAuth();

  // Plots state
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Bookings state
  const [bookings, setBookings] = useState([]);
  const [bookingTab, setBookingTab] = useState('catalog'); // 'catalog' | 'mybookings'

  // Compare
  const [selectedPlots, setSelectedPlots] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [showComparison, setShowComparison] = useState(false);

  // Payment modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentBooking, setPaymentBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 10000000,
    minArea: 0,
    maxArea: 5000,
    facing: '',
    status: 'AVAILABLE',
    project: ''
  });

  // Fetch plots
  const fetchPlots = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getPlots({
        status: filters.status || undefined,
        facing: filters.facing || undefined,
        minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
        maxPrice: filters.maxPrice < 10000000 ? filters.maxPrice : undefined,
        minArea: filters.minArea > 0 ? filters.minArea : undefined,
        maxArea: filters.maxArea < 5000 ? filters.maxArea : undefined,
      });
      setPlots(data);
    } catch (err) {
      setError('Failed to load plots. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch user bookings
  const fetchBookings = async () => {
    if (!user) return;
    try {
      const data = await getBookings(user.user_id);
      setBookings(data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchPlots(); }, [filters]);
  useEffect(() => { fetchBookings(); }, [user]);

  // Client-side price/area filter applied after fetch
  const filteredPlots = useMemo(() => {
    return plots.filter(plot => {
      const price = Number(plot.price);
      const area = Number(plot.area_sqft);
      return (
        price >= filters.minPrice && price <= filters.maxPrice &&
        area >= filters.minArea && area <= filters.maxArea &&
        (filters.project === '' || plot.project_name === filters.project)
      );
    });
  }, [plots, filters]);

  const handleBookPlot = async (plot) => {
    if (!user) { showToast('Please login to book a plot', 'error'); return; }
    try {
      const booking = await createBooking(user.user_id, plot.plot_id);
      showToast(`✅ Plot ${plot.plot_number} booked! Proceed to payment.`);
      setPaymentBooking({ ...booking, plot });
      setShowPaymentModal(true);
      fetchPlots();
      fetchBookings();
    } catch (err) {
      showToast(`❌ ${err.message}`, 'error');
    }
  };

  const handlePayment = async () => {
    if (!paymentBooking) return;
    setPaymentLoading(true);
    try {
      const payment = await createPayment(
        paymentBooking.booking_id,
        paymentBooking.plot.price,
        paymentMethod
      );
      // Simulate payment success
      await updatePaymentStatus(payment.payment_id, 'COMPLETED');
      showToast('💳 Payment successful! Plot is now yours.');
      setShowPaymentModal(false);
      setPaymentBooking(null);
      fetchPlots();
      fetchBookings();
    } catch (err) {
      showToast(`❌ Payment failed: ${err.message}`, 'error');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleSelectPlot = (plotId) => {
    setSelectedPlots(prev =>
      prev.includes(plotId) ? prev.filter(id => id !== plotId) : [...prev, plotId]
    );
  };

  const selectedPlotData = filteredPlots.filter(p => selectedPlots.includes(p.plot_id));

  return (
    <div className="dashboard-container">
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.msg}</div>
      )}

      <div className="dashboard-header">
        <h1>Plot Marketplace</h1>
        <p className="subtitle">Explore and compare premium plots across multiple projects</p>
        <div className="dashboard-tabs">
          <button
            className={`tab-btn ${bookingTab === 'catalog' ? 'active' : ''}`}
            onClick={() => setBookingTab('catalog')}
          >
            🏘️ Browse Plots
          </button>
          <button
            className={`tab-btn ${bookingTab === 'mybookings' ? 'active' : ''}`}
            onClick={() => { setBookingTab('mybookings'); fetchBookings(); }}
          >
            📋 My Bookings {bookings.length > 0 && <span className="badge">{bookings.length}</span>}
          </button>
        </div>
      </div>

      {/* ─── CATALOG TAB ─── */}
      {bookingTab === 'catalog' && (
        <div className="dashboard-content">
          <aside className="filter-sidebar">
            <FilterPanel filters={filters} setFilters={setFilters} />
            {selectedPlots.length > 0 && (
              <div className="selection-panel">
                <h3>Selected Plots</h3>
                <p className="selection-count">{selectedPlots.length} plots selected</p>
                <button className="btn-compare" onClick={() => setShowComparison(true)}>
                  Compare ({selectedPlots.length})
                </button>
                <button className="btn-clear" onClick={() => setSelectedPlots([])}>
                  Clear Selection
                </button>
              </div>
            )}
          </aside>

          <main className="plots-section">
            <div className="results-header">
              <div className="results-info">
                <h2>{loading ? 'Loading...' : `Results: ${filteredPlots.length} plots found`}</h2>
                <div className="view-toggle">
                  <button className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>⊞ Grid</button>
                  <button className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>≡ List</button>
                </div>
              </div>
            </div>

            {error ? (
              <div className="no-results">
                <p>⚠️ {error}</p>
                <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Start the backend: <code>cd server && node index.js</code></p>
              </div>
            ) : loading ? (
              <div className="plots-loading">
                {[1,2,3,4,5,6].map(i => <div key={i} className="plot-skeleton" />)}
              </div>
            ) : (
              <div className={`plots-container ${viewMode}`}>
                {filteredPlots.length > 0 ? (
                  filteredPlots.map(plot => (
                    <PlotCard
                      key={plot.plot_id}
                      plot={{
                        ...plot,
                        id: plot.plot_id,
                        number: plot.plot_number,
                        area: plot.area_sqft,
                        status: plot.status === 'AVAILABLE' ? 'Available' :
                                plot.status === 'BLOCKED' ? 'Blocked' : 'Sold',
                        project: plot.project_name,
                      }}
                      isSelected={selectedPlots.includes(plot.plot_id)}
                      onSelect={() => handleSelectPlot(plot.plot_id)}
                      viewMode={viewMode}
                      onBook={() => handleBookPlot(plot)}
                      legalInfo={{
                        katha: plot.katha_type,
                        rera: plot.rera_status,
                        dc: plot.dc_conversion,
                      }}
                    />
                  ))
                ) : (
                  <div className="no-results">
                    <p>No plots match your filters.</p>
                    <button className="btn-reset" onClick={() => setFilters({
                      minPrice: 0, maxPrice: 10000000, minArea: 0, maxArea: 5000,
                      facing: '', status: 'AVAILABLE', project: ''
                    })}>Reset Filters</button>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      )}

      {/* ─── MY BOOKINGS TAB ─── */}
      {bookingTab === 'mybookings' && (
        <div className="mybookings-section">
          <h2>My Bookings</h2>
          {bookings.length === 0 ? (
            <div className="no-results">
              <p>You haven't booked any plots yet.</p>
              <button className="btn-reset" onClick={() => setBookingTab('catalog')}>Browse Plots</button>
            </div>
          ) : (
            <div className="bookings-table-wrapper">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Plot#</th>
                    <th>Project</th>
                    <th>Area</th>
                    <th>Price</th>
                    <th>Booking Date</th>
                    <th>Status</th>
                    <th>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.booking_id}>
                      <td><strong>{b.plot_number}</strong></td>
                      <td>{b.project_name}<br/><small>{b.project_location}</small></td>
                      <td>{Number(b.area_sqft).toLocaleString()} sq.ft</td>
                      <td>₹{(Number(b.price)/100000).toFixed(2)}L</td>
                      <td>{new Date(b.booking_date).toLocaleDateString('en-IN')}</td>
                      <td>
                        <span className={`status-badge status-${b.booking_status?.toLowerCase()}`}>
                          {b.booking_status}
                        </span>
                      </td>
                      <td>
                        {b.payment_status ? (
                          <span className={`status-badge status-${b.payment_status?.toLowerCase()}`}>
                            {b.payment_status}
                          </span>
                        ) : (
                          <button
                            className="btn-action-small"
                            onClick={() => { setPaymentBooking({ ...b, booking_id: b.booking_id, plot: { ...b, price: b.price } }); setShowPaymentModal(true); }}
                          >
                            Pay Now
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ─── COMPARE MODAL ─── */}
      {showComparison && (
        <PlotComparison plots={selectedPlotData} onClose={() => setShowComparison(false)} />
      )}

      {/* ─── PAYMENT MODAL ─── */}
      {showPaymentModal && paymentBooking && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-content payment-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>💳 Complete Payment</h2>
              <button className="modal-close" onClick={() => setShowPaymentModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="payment-summary">
                <div className="payment-row"><span>Plot</span><strong>{paymentBooking.plot?.plot_number || paymentBooking.plot_number}</strong></div>
                <div className="payment-row"><span>Project</span><strong>{paymentBooking.plot?.project_name || paymentBooking.project_name}</strong></div>
                <div className="payment-row"><span>Amount</span><strong className="payment-amount">₹{(Number(paymentBooking.plot?.price || paymentBooking.price)/100000).toFixed(2)}L</strong></div>
              </div>
              <div className="form-group">
                <label>Payment Method</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                  <option value="UPI">UPI</option>
                  <option value="NEFT">NEFT / Bank Transfer</option>
                  <option value="CARD">Credit / Debit Card</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowPaymentModal(false)}>Cancel</button>
              <button className="btn-save" onClick={handlePayment} disabled={paymentLoading}>
                {paymentLoading ? 'Processing...' : 'Confirm Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

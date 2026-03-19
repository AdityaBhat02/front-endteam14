import React, { useState } from 'react';
import '../styles/PlotComparison.css';

const PlotComparison = ({ plots, onClose }) => {
  const [viewMode, setViewMode] = useState('table');
  
  if (plots.length === 0) {
    return null;
  }

  const getComparisonValue = (plot, key) => {
    return plot[key] || 'N/A';
  };

  const renderValue = (key, value) => {
    if (key === 'price') {
      return `₹${(value / 100000).toFixed(2)}L`;
    }
    if (key === 'area') {
      return `${value.toLocaleString()} sq.ft`;
    }
    return value;
  };

  const comparisonFields = [
    { key: 'number', label: 'Plot Number', type: 'text', icon: '📍' },
    { key: 'project', label: 'Project', type: 'text', icon: '🏗️' },
    { key: 'area', label: 'Area (sq.ft)', type: 'number', icon: '📐' },
    { key: 'price', label: 'Price', type: 'price', icon: '💰' },
    { key: 'facing', label: 'Facing Direction', type: 'text', icon: '🧭' },
    { key: 'roadWidth', label: 'Road Width', type: 'text', icon: '🛣️' },
    { key: 'status', label: 'Status', type: 'status', icon: '✅' },
    { key: 'cornerPlot', label: 'Corner Plot', type: 'boolean', icon: '🔲' }
  ];

  // Calculate additional metrics
  const metrics = plots.map(plot => ({
    ...plot,
    pricePerSqFt: (plot.price / plot.area).toFixed(0),
    totalPrice: plot.price.toLocaleString()
  }));

  // Find best values for comparison
  const minPrice = Math.min(...plots.map(p => p.price));
  const maxArea = Math.max(...plots.map(p => p.area));
  const minPricePerSqFt = Math.min(...metrics.map(m => parseInt(m.pricePerSqFt)));

  const isBestPrice = (plot) => plot.price === minPrice;
  const isBestArea = (plot) => plot.area === maxArea;
  const isBestPricePerSqFt = (plot) => {
    const ppf = (plot.price / plot.area).toFixed(0);
    return parseInt(ppf) === minPricePerSqFt;
  };

  return (
    <div className="comparison-modal-overlay">
      <div className="comparison-modal">
        <div className="comparison-header">
          <div className="header-content">
            <h2>📊 Plot Comparison</h2>
            <p className="header-subtitle">Compare {plots.length} properties side by side</p>
          </div>
          <div className="header-controls">
            <div className="view-switcher">
              <button 
                className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table View"
              >
                📋 Table
              </button>
              <button 
                className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
                title="Card View"
              >
                🗂️ Cards
              </button>
            </div>
            <button className="close-btn" onClick={onClose} title="Close">✕</button>
          </div>
        </div>

        <div className="comparison-container">
          {/* Table View */}
          {viewMode === 'table' && (
          <div className="comparison-table-wrapper">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Attribute</th>
                  {plots.map((plot) => (
                    <th key={plot.id} className="plot-column">
                      <div className="plot-header-cell">
                        <strong>Plot {plot.number}</strong>
                        <span className="project">{plot.project}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonFields.map((field) => (
                  <tr key={field.key}>
                    <td className="attribute-label">{field.label}</td>
                    {plots.map((plot) => (
                      <td
                        key={`${plot.id}-${field.key}`}
                        className={`plot-value ${
                          field.key === 'price' && isBestPrice(plot)
                            ? 'best-value'
                            : field.key === 'area' && isBestArea(plot)
                            ? 'best-value'
                            : ''
                        }`}
                      >
                        {field.key === 'cornerPlot'
                          ? plot.cornerPlot
                            ? '✓ Yes'
                            : '✗ No'
                          : renderValue(field.key, getComparisonValue(plot, field.key))}
                        {field.key === 'price' && isBestPrice(plot) && (
                          <span className="best-badge">Best Price</span>
                        )}
                        {field.key === 'area' && isBestArea(plot) && (
                          <span className="best-badge">Largest</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {/* Price per sq.ft row */}
                <tr className="metric-row">
                  <td className="attribute-label bold">Price/sq.ft</td>
                  {metrics.map((metric) => (
                    <td
                      key={`${metric.id}-price-sqft`}
                      className={`plot-value ${
                        isBestPricePerSqFt(metric) ? 'best-value' : ''
                      }`}
                    >
                      <strong>₹{metric.pricePerSqFt}</strong>
                      {isBestPricePerSqFt(metric) && (
                        <span className="best-badge">Best Value</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          )}

          {/* Card View */}
          {viewMode === 'cards' && (
          <div className="comparison-cards comparison-cards-active">
            {plots.map((plot) => (
              <div key={plot.id} className="comparison-card">
                <div className="card-header">
                  <h3>Plot {plot.number}</h3>
                  <p className="project">{plot.project}</p>
                </div>
                <div className="card-content">
                  {comparisonFields.map((field) => (
                    <div key={field.key} className="card-row">
                      <span className="label">{field.label}</span>
                      <span className="value">
                        {field.key === 'cornerPlot'
                          ? plot.cornerPlot
                            ? '✓ Yes'
                            : '✗ No'
                          : renderValue(field.key, getComparisonValue(plot, field.key))}
                      </span>
                    </div>
                  ))}
                  <div className="card-row metric-row">
                    <span className="label bold">Price/sq.ft</span>
                    <span className="value bold">
                      ₹{((plot.price / plot.area).toFixed(0))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>          )}        </div>

        <div className="comparison-footer">
          <div className="summary">
            <h3>Summary</h3>
            <ul>
              <li>
                <strong>Cheapest:</strong> Plot {plots.reduce((a, b) => a.price < b.price ? a : b).number} -
                ₹{(Math.min(...plots.map(p => p.price)) / 100000).toFixed(2)}L
              </li>
              <li>
                <strong>Largest:</strong> Plot {plots.reduce((a, b) => a.area > b.area ? a : b).number} -
                {Math.max(...plots.map(p => p.area)).toLocaleString()} sq.ft
              </li>
              <li>
                <strong>Best Value:</strong> Plot {plots.reduce((a, b) => (a.price / a.area) < (b.price / b.area) ? a : b).number} - ₹{Math.min(...metrics.map(m => parseInt(m.pricePerSqFt)))}/sq.ft
              </li>
            </ul>
          </div>
          <button className="btn-close" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlotComparison;

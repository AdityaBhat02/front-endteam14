import React from 'react';
import '../styles/PlotCard.css';

const PlotCard = ({ plot, isSelected, onSelect, viewMode }) => {
  const priceInLakhs = (plot.price / 100000).toFixed(2);
  const pricePerSqFt = (plot.price / plot.area).toFixed(0);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available':
        return 'status-available';
      case 'Blocked':
        return 'status-blocked';
      case 'Sold':
        return 'status-sold';
      default:
        return '';
    }
  };

  const getFacingIcon = (facing) => {
    const icons = {
      'North': '⬆',
      'South': '⬇',
      'East': '➡',
      'West': '⬅',
      'North-East': '↗',
      'North-West': '↖',
      'South-East': '↘',
      'South-West': '↙'
    };
    return icons[facing] || '◉';
  };

  if (viewMode === 'list') {
    return (
      <div className={`plot-card list-view ${getStatusColor(plot.status)} ${isSelected ? 'selected' : ''}`}>
        <div className="card-selection">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onSelect}
            className="plot-checkbox"
          />
        </div>

        <div className="card-image">
          <img src={plot.image} alt={`Plot ${plot.number}`} />
          <span className={`status-badge ${getStatusColor(plot.status)}`}>
            {plot.status}
          </span>
          {plot.cornerPlot && <span className="corner-badge">Corner</span>}
        </div>

        <div className="card-details">
          <div className="plot-header">
            <h3>Plot {plot.number}</h3>
            <span className="project-name">{plot.project}</span>
          </div>

          <div className="details-grid">
            <div className="detail-item">
              <span className="label">Area</span>
              <span className="value">{plot.area.toLocaleString()} sq.ft</span>
            </div>
            <div className="detail-item">
              <span className="label">Facing</span>
              <span className="value">{getFacingIcon(plot.facing)} {plot.facing}</span>
            </div>
            <div className="detail-item">
              <span className="label">Road Width</span>
              <span className="value">{plot.roadWidth}</span>
            </div>
            <div className="detail-item">
              <span className="label">Price/sq.ft</span>
              <span className="value">₹{pricePerSqFt}</span>
            </div>
          </div>

          <div className="card-footer">
            <div className="price-section">
              <p className="price">₹{priceInLakhs}L</p>
              <p className="total-price">₹{plot.price.toLocaleString()}</p>
            </div>
            <button
              className={`btn-action ${isSelected ? 'selected' : ''}`}
              onClick={onSelect}
              disabled={plot.status === 'Sold'}
            >
              {isSelected ? '✓ Selected' : plot.status === 'Sold' ? 'Sold' : 'Select'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Grid view (default)
  return (
    <div className={`plot-card grid-view ${getStatusColor(plot.status)} ${isSelected ? 'selected' : ''}`}>
      <div className="card-image-container">
        <img src={plot.image} alt={`Plot ${plot.number}`} />
        <span className={`status-badge ${getStatusColor(plot.status)}`}>
          {plot.status}
        </span>
        {plot.cornerPlot && <span className="corner-badge">★ Corner</span>}
      </div>

      <div className="card-body">
        <div className="plot-title">
          <h3>Plot {plot.number}</h3>
          <span className="project-tag">{plot.project}</span>
        </div>

        <div className="plot-specs">
          <div className="spec">
            <span className="spec-icon">📐</span>
            <div>
              <p className="spec-label">Area</p>
              <p className="spec-value">{plot.area.toLocaleString()}</p>
            </div>
          </div>
          <div className="spec">
            <span className="spec-icon">🧭</span>
            <div>
              <p className="spec-label">Facing</p>
              <p className="spec-value">{getFacingIcon(plot.facing)} {plot.facing}</p>
            </div>
          </div>
          <div className="spec">
            <span className="spec-icon">🛣️</span>
            <div>
              <p className="spec-label">Road</p>
              <p className="spec-value">{plot.roadWidth}</p>
            </div>
          </div>
        </div>

        <div className="price-info">
          <p className="price-label">₹{pricePerSqFt}/sq.ft</p>
        </div>

        <div className="price-display">
          <h2 className="price">₹{priceInLakhs}L</h2>
        </div>

        <label className="checkbox-container">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onSelect}
            disabled={plot.status === 'Sold'}
          />
          <span className="checkbox-label">
            {isSelected ? 'Selected' : 'Compare'}
          </span>
        </label>

        <button
          className="btn-details"
          disabled={plot.status === 'Sold'}
        >
          {plot.status === 'Sold' ? 'Not Available' : 'View Details'}
        </button>
      </div>
    </div>
  );
};

export default PlotCard;

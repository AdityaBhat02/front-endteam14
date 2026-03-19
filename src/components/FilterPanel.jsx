import React, { useState } from 'react';
import '../styles/FilterPanel.css';

const FilterPanel = ({ filters, setFilters }) => {
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    area: true,
    features: true,
    project: true
  });

  const projects = ['Green Acres', 'Silver Ridge', 'Golden Heights'];
  const facings = ['North', 'South', 'East', 'West', 'North-East', 'South-West'];
  const statuses = ['Available', 'Blocked', 'Sold'];

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handlePriceChange = (e, type) => {
    const value = parseInt(e.target.value) || 0;
    setFilters(prev => ({
      ...prev,
      [type === 'min' ? 'minPrice' : 'maxPrice']: value
    }));
  };

  const handleAreaChange = (e, type) => {
    const value = parseInt(e.target.value) || 0;
    setFilters(prev => ({
      ...prev,
      [type === 'min' ? 'minArea' : 'maxArea']: value
    }));
  };

  const handleStatusChange = (status) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status === status ? '' : status
    }));
  };

  const handleFacingChange = (facing) => {
    setFilters(prev => ({
      ...prev,
      facing: prev.facing === facing ? '' : facing
    }));
  };

  const handleProjectChange = (project) => {
    setFilters(prev => ({
      ...prev,
      project: prev.project === project ? '' : project
    }));
  };

  const handleCornerPlotChange = (e) => {
    setFilters(prev => ({
      ...prev,
      cornerPlotOnly: e.target.checked
    }));
  };

  const pricePerSqFt = filters.maxPrice > 0 
    ? (filters.maxPrice / filters.maxArea).toFixed(0)
    : 0;

  return (
    <div className="filter-panel">
      <h2>Filters</h2>

      {/* Price Filter */}
      <div className="filter-section">
        <button
          className="filter-header"
          onClick={() => toggleSection('price')}
        >
          <span>Price Range</span>
          <span className={`arrow ${expandedSections.price ? 'open' : ''}`}>▼</span>
        </button>
        {expandedSections.price && (
          <div className="filter-content">
            <div className="range-inputs">
              <div className="input-group">
                <label>Min</label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handlePriceChange(e, 'min')}
                  step="100000"
                  min="0"
                />
                <span className="currency">₹</span>
              </div>
              <div className="input-group">
                <label>Max</label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handlePriceChange(e, 'max')}
                  step="100000"
                />
                <span className="currency">₹</span>
              </div>
            </div>
            <div className="price-range-slider">
              <input
                type="range"
                min="0"
                max="10000000"
                value={filters.maxPrice}
                onChange={(e) => handlePriceChange(e, 'max')}
                className="slider"
              />
            </div>
            <p className="price-info">
              ₹{(filters.minPrice / 100000).toFixed(1)}L - ₹{(filters.maxPrice / 100000).toFixed(1)}L
            </p>
            <p className="price-per-sqft">
              ₹{pricePerSqFt}/sq.ft
            </p>
          </div>
        )}
      </div>

      {/* Area Filter */}
      <div className="filter-section">
        <button
          className="filter-header"
          onClick={() => toggleSection('area')}
        >
          <span>Area (sq.ft)</span>
          <span className={`arrow ${expandedSections.area ? 'open' : ''}`}>▼</span>
        </button>
        {expandedSections.area && (
          <div className="filter-content">
            <div className="range-inputs">
              <div className="input-group">
                <label>Min</label>
                <input
                  type="number"
                  value={filters.minArea}
                  onChange={(e) => handleAreaChange(e, 'min')}
                  step="100"
                />
              </div>
              <div className="input-group">
                <label>Max</label>
                <input
                  type="number"
                  value={filters.maxArea}
                  onChange={(e) => handleAreaChange(e, 'max')}
                  step="100"
                />
              </div>
            </div>
            <div className="area-range-slider">
              <input
                type="range"
                min="0"
                max="5000"
                value={filters.maxArea}
                onChange={(e) => handleAreaChange(e, 'max')}
                className="slider"
              />
            </div>
            <p className="area-info">
              {filters.minArea} - {filters.maxArea} sq.ft
            </p>
          </div>
        )}
      </div>

      {/* Project Filter */}
      <div className="filter-section">
        <button
          className="filter-header"
          onClick={() => toggleSection('project')}
        >
          <span>Project</span>
          <span className={`arrow ${expandedSections.project ? 'open' : ''}`}>▼</span>
        </button>
        {expandedSections.project && (
          <div className="filter-content">
            <div className="checkbox-group">
              {projects.map(project => (
                <label key={project} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.project === project}
                    onChange={() => handleProjectChange(project)}
                  />
                  <span>{project}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Features Filter */}
      <div className="filter-section">
        <button
          className="filter-header"
          onClick={() => toggleSection('features')}
        >
          <span>Features & Status</span>
          <span className={`arrow ${expandedSections.features ? 'open' : ''}`}>▼</span>
        </button>
        {expandedSections.features && (
          <div className="filter-content">
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={filters.cornerPlotOnly}
                  onChange={handleCornerPlotChange}
                />
                <span>Corner Plot Only</span>
              </label>
            </div>

            <p className="filter-label">Status</p>
            <div className="checkbox-group">
              {statuses.map(status => (
                <label key={status} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.status === status}
                    onChange={() => handleStatusChange(status)}
                  />
                  <span>{status}</span>
                </label>
              ))}
            </div>

            <p className="filter-label">Facing Direction</p>
            <div className="checkbox-group facing-options">
              {facings.map(facing => (
                <label key={facing} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.facing === facing}
                    onChange={() => handleFacingChange(facing)}
                  />
                  <span>{facing}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterPanel;

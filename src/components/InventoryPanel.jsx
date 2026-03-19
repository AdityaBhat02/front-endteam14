import React, { useState } from 'react';
import '../styles/InventoryPanel.css';

const InventoryPanel = ({ inventory, onStatusChange, onPriceUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.plotNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (id, newStatus) => {
    onStatusChange(id, newStatus);
  };

  return (
    <div className="inventory-panel">
      <h3>Inventory Management</h3>

      <div className="inventory-controls">
        <input
          type="text"
          placeholder="Search by plot number..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select 
          className="status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Available">Available</option>
          <option value="Blocked">Blocked</option>
          <option value="Sold">Sold</option>
        </select>
      </div>

      <div className="inventory-list">
        {filteredInventory.length > 0 ? (
          filteredInventory.map(item => (
            <div key={item.id} className="inventory-item">
              <div className="item-info">
                <h4>{item.plotNumber}</h4>
                <p>{item.area.toLocaleString()} sq.ft</p>
              </div>
              <div className="item-price">
                <span>₹{(item.price / 100000).toFixed(2)}L</span>
              </div>
              <div className="item-status">
                <select
                  value={item.status}
                  onChange={(e) => handleStatusChange(item.id, e.target.value)}
                >
                  <option>Available</option>
                  <option>Blocked</option>
                  <option>Sold</option>
                </select>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <p>No plots match your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryPanel;

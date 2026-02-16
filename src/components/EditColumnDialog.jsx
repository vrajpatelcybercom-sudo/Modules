import React, { useState } from 'react';
import './EditColumnDialog.css';

export function EditColumnDialog({ column, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: column.name,
    capacity: column.capacity,
  });

  const handleSave = () => {
    if (formData.name.trim() && formData.capacity > 0) {
      onSave(formData);
      onClose();
    }
  };

  return (
    <div className="edit-dialog-overlay">
      <div className="edit-dialog">
        <div className="dialog-header">
          <h2>⚙️ Edit Column</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="dialog-content">
          <div className="form-group">
            <label htmlFor="col-name">Column Name *</label>
            <input
              id="col-name"
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Column name..."
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="col-capacity">Capacity (Effort Points) *</label>
            <input
              id="col-capacity"
              type="number"
              min="10"
              max="200"
              value={formData.capacity}
              onChange={(e) =>
                setFormData({ ...formData, capacity: parseInt(e.target.value) })
              }
            />
            <small className="help-text">
              Total effort this column can handle
            </small>
          </div>
        </div>

        <div className="dialog-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

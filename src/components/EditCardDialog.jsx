import React, { useState } from 'react';
import './EditCardDialog.css';

export function EditCardDialog({ card, onSave, onClose }) {
  const [formData, setFormData] = useState({
    title: card.title,
    description: card.description,
    effort: card.effort,
  });

  const handleSave = () => {
    if (formData.title.trim()) {
      onSave(formData);
      onClose();
    }
  };

  return (
    <div className="edit-dialog-overlay">
      <div className="edit-dialog">
        <div className="dialog-header">
          <h2>✏️ Edit Card</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="dialog-content">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Card title..."
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Card description..."
              rows="4"
            />
          </div>

          <div className="form-group">
            <label htmlFor="effort">Effort</label>
            <input
              id="effort"
              type="number"
              min="1"
              value={formData.effort}
              onChange={(e) =>
                setFormData({ ...formData, effort: parseInt(e.target.value) })
              }
            />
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

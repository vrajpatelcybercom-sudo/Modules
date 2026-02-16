import React, { useState } from 'react';
import { useBoard } from '../hooks/useBoard';
import './ConflictDialog.css';

export function ConflictDialog({ cardId, onResolve, onClose }) {
  const { state } = useBoard();
  const conflictState = state.conflictStates[cardId];
  const [selectedStrategy, setSelectedStrategy] = useState('keep-mine');

  if (!conflictState || !conflictState.isInConflict) {
    return null;
  }

  const { localCard, remoteCard, conflicts } = conflictState;

  const handleResolve = () => {
    onResolve(cardId, localCard, remoteCard, selectedStrategy);
    onClose();
  };

  return (
    <div className="conflict-overlay">
      <div className="conflict-dialog">
        <div className="conflict-header">
          <h2>⚠️ Conflict Detected</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="conflict-content">
          <p className="conflict-message">
            Card "<strong>{localCard.title}</strong>" has been modified by another user.
            Please choose how to resolve it:
          </p>

          <div className="conflict-details">
            <h3>Conflicting Changes:</h3>
            {conflicts.map((conflict) => (
              <div key={conflict.field} className="conflict-field">
                <div className="field-name">{conflict.field}</div>
                <div className="field-values">
                  <div className="local-value">
                    <span className="label">Your version:</span>
                    <span className="value">{JSON.stringify(conflict.localValue)}</span>
                  </div>
                  <div className="remote-value">
                    <span className="label">Remote version:</span>
                    <span className="value">{JSON.stringify(conflict.remoteValue)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="resolution-options">
            <h3>Resolution Strategy:</h3>
            <label className="option">
              <input
                type="radio"
                name="strategy"
                value="keep-mine"
                checked={selectedStrategy === 'keep-mine'}
                onChange={(e) => setSelectedStrategy(e.target.value)}
              />
              <span className="option-label">
                <strong>Keep Mine</strong>
                <small>Use your local changes, discard remote changes</small>
              </span>
            </label>

            <label className="option">
              <input
                type="radio"
                name="strategy"
                value="keep-remote"
                checked={selectedStrategy === 'keep-remote'}
                onChange={(e) => setSelectedStrategy(e.target.value)}
              />
              <span className="option-label">
                <strong>Keep Remote</strong>
                <small>Use remote changes, discard your changes</small>
              </span>
            </label>

            <label className="option">
              <input
                type="radio"
                name="strategy"
                value="merge"
                checked={selectedStrategy === 'merge'}
                onChange={(e) => setSelectedStrategy(e.target.value)}
              />
              <span className="option-label">
                <strong>Smart Merge</strong>
                <small>Intelligently combine changes (preserves user intent)</small>
              </span>
            </label>
          </div>
        </div>

        <div className="conflict-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleResolve}>
            Resolve Conflict
          </button>
        </div>
      </div>
    </div>
  );
}

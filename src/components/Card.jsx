import React, { useState } from 'react';
import { useBoard } from '../hooks/useBoard';
// import { calculateColumnCapacity, getCapacityWarning } from '../utils/workloadCalculator';
import './Card.css';

export function Card({ boardId, columnId, card, column, onDelete, onEdit }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { state } = useBoard();
  const conflictState = state.conflictStates[card.id];

  const effortBars = Array(card.effort || 5)
    .fill(0)
    .map((_, i) => (
      <div key={i} className="effort-bar" />
    ));

  return (
    <div
      className={`card ${conflictState?.isInConflict ? 'card--conflict' : ''} ${
        isExpanded ? 'card--expanded' : ''
      }`}
    >
      {conflictState?.isInConflict && (
        <div className="card-conflict-badge">⚠️ CONFLICT</div>
      )}

      <div className="card-header">
        <div className="card-title" onClick={() => setIsExpanded(!isExpanded)}>
          {card.title}
        </div>
        <div className="card-actions">
          <button
            className="card-btn"
            onClick={() => onEdit(card)}
            title="Edit card"
          >
            ✏️
          </button>
          <button
            className="card-btn"
            onClick={() => onDelete(boardId, columnId, card.id, card.title)}
            title="Delete card"
          >
            🗑️
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="card-details">
          {card.description && <p className="card-description">{card.description}</p>}
          <div className="card-effort">
            <span className="effort-label">Effort:</span>
            <div className="effort-display">{effortBars}</div>
            <span className="effort-value">{card.effort || 5}</span>
          </div>
          {conflictState?.isInConflict && (
            <div className="conflict-info">
              <div className="conflict-warning">
                {conflictState.conflicts.map((c) => (
                  <div key={c.field}>
                    <strong>{c.field}:</strong> {c.localValue} → {c.remoteValue}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

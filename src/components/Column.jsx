import React, { useState } from 'react';
import { Card } from './Card';
import { useBoard } from '../hooks/useBoard';
import {
  calculateColumnCapacity,
  getCapacityWarning,
  canCardFitInColumn,
} from '../utils/workloadCalculator';
import './Column.css';

export function Column({
  boardId,
  column,
  onAddCard,
  onDeleteCard,
  onEditCard,
  onMoveCard,
  onReorderCards,
  onEditColumn,
  onDeleteColumn,
}) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCard, setNewCard] = useState({
    title: '',
    description: '',
    effort: 5,
  });
  const [dragOverCardId, setDragOverCardId] = useState(null);
  const { state, draggedCard, setDraggedCard } = useBoard();

  const capacity = calculateColumnCapacity(column.cards || [], column.capacity);
  const warning = getCapacityWarning(column.name, capacity.workload, capacity.capacity);

  const handleAddCard = () => {
    if (newCard.title.trim()) {
      onAddCard(boardId, column.id, newCard.title, newCard.description, newCard.effort);
      setNewCard({ title: '', description: '', effort: 5 });
      setIsAddingCard(false);
    }
  };

  const handleDragStart = (e, card) => {
    setDraggedCard(card);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    
    if (!draggedCard) {
      setDraggedCard(null);
      setDragOverCardId(null);
      return;
    }

    // Handle reordering within the same column
    if (draggedCard.columnId === column.id) {
      // Get all cards in this column
      const cards = column.cards || [];
      const draggedIndex = cards.findIndex((c) => c.id === draggedCard.id);
      const targetIndex = dragOverCardId
        ? cards.findIndex((c) => c.id === dragOverCardId)
        : cards.length - 1;

      if (draggedIndex !== -1 && targetIndex !== -1 && draggedIndex !== targetIndex) {
        // Create new ordered array
        const newCards = [...cards];
        const [removed] = newCards.splice(draggedIndex, 1);
        newCards.splice(targetIndex > draggedIndex ? targetIndex - 1 : targetIndex, 0, removed);

        // Update order property
        const orderedCards = newCards.map((card, idx) => ({
          ...card,
          order: idx,
        }));

        onReorderCards(boardId, column.id, orderedCards, column.name);
      }
      setDraggedCard(null);
      setDragOverCardId(null);
      return;
    }

    // Handle moving to different column
    const canFit = canCardFitInColumn(draggedCard, column.cards || [], column.capacity);
    if (!canFit) {
      alert(
        `⚠️ Cannot move card to ${column.name}. Would exceed capacity!`
      );
      setDraggedCard(null);
      setDragOverCardId(null);
      return;
    }

    // Find column names from state
    const board = state.boards.find((b) => b.id === boardId);
    const fromColumn = board?.columns.find((c) => c.id === draggedCard.columnId);
    
    onMoveCard(
      boardId,
      draggedCard.id,
      draggedCard.columnId,
      column.id,
      fromColumn?.name || 'Unknown',
      column.name
    );
    
    setDraggedCard(null);
    setDragOverCardId(null);
  };

  const handleDeleteColumn = () => {
    if (column.cards && column.cards.length > 0) {
      alert('Cannot delete column with cards. Please move or delete cards first.');
      return;
    }
    if (window.confirm(`Delete column "${column.name}"?`)) {
      onDeleteColumn(boardId, column.id, column.name);
    }
  };

  return (
    <div className="column">
      <div className="column-header">
        <div className="header-content">
          <h3 className="column-name">{column.name}</h3>
          <div className="column-actions">
            <button
              className="column-btn"
              onClick={() => onEditColumn(column)}
              title="Edit column"
            >
              ⚙️
            </button>
            <button
              className="column-btn"
              onClick={handleDeleteColumn}
              title="Delete column"
            >
              🗑️
            </button>
          </div>
        </div>
        <div className="column-capacity">
          <div
            className={`capacity-bar ${
              capacity.isOverloaded ? 'overloaded' : ''
            } ${capacity.percentUsed > 80 ? 'warning' : ''}`}
            style={{
              width: `${Math.min(capacity.percentUsed, 100)}%`,
            }}
          />
          <span className="capacity-text">
            {capacity.workload}/{capacity.capacity} ({capacity.percentUsed}%)
          </span>
        </div>
        {warning && <div className="column-warning">{warning}</div>}
      </div>

      <div
        className={`column-cards ${
          draggedCard && draggedCard.columnId !== column.id ? 'drag-over' : ''
        }`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {column.cards && column.cards.length > 0 ? (
          column.cards.map((card) => (
            <div
              key={card.id}
              draggable
              className={`card-wrapper ${dragOverCardId === card.id ? 'drag-target' : ''}`}
              onDragStart={(e) => handleDragStart(e, card)}
              onDragEnd={() => setDraggedCard(null)}
              onDragEnter={() => setDragOverCardId(card.id)}
              onDragLeave={() => {
                if (draggedCard && draggedCard.columnId === column.id) {
                  setDragOverCardId(null);
                }
              }}
            >
              <Card
                boardId={boardId}
                columnId={column.id}
                card={card}
                column={column}
                onDelete={onDeleteCard}
                onEdit={onEditCard}
              />
            </div>
          ))
        ) : (
          <div className="column-empty">Drop cards here</div>
        )}

        {isAddingCard ? (
          <div className="add-card-form">
            <input
              type="text"
              placeholder="Card title..."
              value={newCard.title}
              onChange={(e) =>
                setNewCard({ ...newCard, title: e.target.value })
              }
              onKeyPress={(e) => e.key === 'Enter' && handleAddCard()}
              autoFocus
            />
            <textarea
              placeholder="Description (optional)..."
              value={newCard.description}
              onChange={(e) =>
                setNewCard({ ...newCard, description: e.target.value })
              }
              rows="2"
            />
            <div className="effort-input">
              <label>Effort:</label>
              <input
                type="number"
                min="1"
                max="20"
                value={newCard.effort}
                onChange={(e) =>
                  setNewCard({ ...newCard, effort: parseInt(e.target.value) })
                }
              />
            </div>
            <div className="form-actions">
              <button
                className="btn btn-primary"
                onClick={handleAddCard}
              >
                Add
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setIsAddingCard(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            className="btn btn-add-card"
            onClick={() => setIsAddingCard(true)}
          >
            + Add Card
          </button>
        )}
      </div>
    </div>
  );
}

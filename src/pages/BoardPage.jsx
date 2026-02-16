import React, { useState } from 'react';
import { useBoard } from '../hooks/useBoard';
import { Board } from '../components/Board';
import { ConflictDialog } from '../components/ConflictDialog';
import { EditCardDialog } from '../components/EditCardDialog';
import { EditColumnDialog } from '../components/EditColumnDialog';
import { suggestOptimalColumn } from '../utils/workloadCalculator';
import './BoardPage.css';

export function BoardPage() {
  const {
    state,
    createBoard,
    createColumn,
    createCard,
    deleteCard,
    updateCard,
    moveCard,
    reorderCards,
    updateColumn,
    deleteColumn,
    detectConflictAction,
    resolveConflictAction,
    simulatingConflict,
    setSimulatingConflict,
  } = useBoard();

  const [newBoardName, setNewBoardName] = useState('');
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnCapacity, setNewColumnCapacity] = useState(50);
  const [selectedBoardId, setSelectedBoardId] = useState(null);
  const [activeConflictCard, setActiveConflictCard] = useState(null);
  const [isAddingBoard, setIsAddingBoard] = useState(false);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [editingColumn, setEditingColumn] = useState(null);

  const selectedBoard = state.boards.find((b) => b.id === selectedBoardId);

  const handleCreateBoard = () => {
    if (newBoardName.trim()) {
      createBoard(newBoardName);
      setNewBoardName('');
      setIsAddingBoard(false);
    }
  };

  const handleCreateColumn = () => {
    if (
      newColumnName.trim() &&
      selectedBoardId &&
      newColumnCapacity > 0
    ) {
      createColumn(selectedBoardId, newColumnName, newColumnCapacity);
      setNewColumnName('');
      setNewColumnCapacity(50);
      setIsAddingColumn(false);
    }
  };

  const handleAddCard = (boardId, columnId, title, description, effort) => {
    createCard(boardId, columnId, title, description, effort);
  };

  const handleDeleteCard = (boardId, columnId, cardId, cardTitle) => {
    if (window.confirm(`Delete card "${cardTitle}"?`)) {
      deleteCard(boardId, columnId, cardId, cardTitle);
    }
  };

  const handleMoveCard = (
    boardId,
    cardId,
    fromColumnId,
    toColumnId,
    fromColumnName,
    toColumnName
  ) => {
    moveCard(boardId, cardId, fromColumnId, toColumnId, fromColumnName, toColumnName);
  };

  const handleEditCard = (card) => {
    setEditingCard(card);
  };

  const handleSaveCard = (updates) => {
    if (editingCard) {
      updateCard(
        selectedBoardId,
        editingCard.columnId,
        editingCard.id,
        updates,
        editingCard.title
      );
      setEditingCard(null);
    }
  };

  const handleEditColumn = (column) => {
    setEditingColumn(column);
  };

  const handleSaveColumn = (updates) => {
    if (editingColumn) {
      updateColumn(selectedBoardId, editingColumn.id, updates);
      setEditingColumn(null);
    }
  };

  const handleDeleteColumn = (boardId, columnId, columnName) => {
    if (window.confirm(`Delete column "${columnName}" and move all cards?`)) {
      deleteColumn(boardId, columnId, columnName);
    }
  };

  const handleSimulateConflict = () => {
    if (!selectedBoard || selectedBoard.columns.length === 0) {
      alert('Please create a board with cards first');
      return;
    }

    // Find first card
    let firstCard = null;
    for (const col of selectedBoard.columns) {
      if (col.cards && col.cards.length > 0) {
        firstCard = col.cards[0];
        break;
      }
    }

    if (!firstCard) {
      alert('Please create some cards first');
      return;
    }

    // Simulate remote changes
    const remoteCard = {
      ...firstCard,
      title: firstCard.title + ' [REMOTE EDIT]',
      effort: firstCard.effort + 2,
    };

    detectConflictAction(firstCard.id, firstCard, remoteCard);
    setActiveConflictCard(firstCard.id);
    setSimulatingConflict(true);
  };

  const handleResolveConflict = (cardId, localCard, remoteCard, strategy) => {
    resolveConflictAction(cardId, localCard, remoteCard, strategy);
    setActiveConflictCard(null);
    setSimulatingConflict(false);
  };

  const handleReorderCards = (boardId, columnId, orderedCards, columnName) => {
    reorderCards(boardId, columnId, orderedCards, columnName);
  };

  return (
    <div className="board-page">
      <div className="page-header">
        <div className="header-content">
          <h1>🗂️ Board Management</h1>
          <p>Create boards, manage columns, and track cards with workload intelligence</p>
        </div>
        <button
          className={`btn btn-primary ${simulatingConflict ? 'btn--disabled' : ''}`}
          onClick={handleSimulateConflict}
          disabled={simulatingConflict}
        >
          {simulatingConflict ? '⚠️ Conflict Active' : '⚡ Simulate Conflict'}
        </button>
      </div>

      <div className="board-controls">
        {isAddingBoard ? (
          <div className="control-form">
            <input
              type="text"
              placeholder="Board name..."
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreateBoard()}
              autoFocus
            />
            <button className="btn btn-primary" onClick={handleCreateBoard}>
              Create Board
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setIsAddingBoard(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            className="btn btn-add"
            onClick={() => setIsAddingBoard(true)}
          >
            + New Board
          </button>
        )}
      </div>

      {state.boards.length > 0 ? (
        <div className="board-selector">
          {state.boards.map((board) => (
            <button
              key={board.id}
              className={`board-btn ${
                selectedBoardId === board.id ? 'active' : ''
              }`}
              onClick={() => setSelectedBoardId(board.id)}
            >
              {board.name}
            </button>
          ))}
        </div>
      ) : null}

      {selectedBoard && (
        <div className="board-section">
          <div className="column-controls">
            {isAddingColumn ? (
              <div className="control-form">
                <input
                  type="text"
                  placeholder="Column name..."
                  value={newColumnName}
                  onChange={(e) => setNewColumnName(e.target.value)}
                  autoFocus
                />
                <div className="capacity-input">
                  <label>Capacity:</label>
                  <input
                    type="number"
                    min="10"
                    max="200"
                    value={newColumnCapacity}
                    onChange={(e) => setNewColumnCapacity(parseInt(e.target.value))}
                  />
                </div>
                <button className="btn btn-primary" onClick={handleCreateColumn}>
                  Create Column
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => setIsAddingColumn(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                className="btn btn-add"
                onClick={() => setIsAddingColumn(true)}
              >
                + New Column
              </button>
            )}
          </div>

          <Board
            board={selectedBoard}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
            onEditCard={handleEditCard}
            onMoveCard={handleMoveCard}
            onReorderCards={handleReorderCards}
            onEditColumn={handleEditColumn}
            onDeleteColumn={handleDeleteColumn}
          />
        </div>
      )}

      {selectedBoard && selectedBoard.columns.length === 0 && (
        <div className="empty-state">
          <p>No columns yet. Create a column to get started!</p>
        </div>
      )}

      {activeConflictCard && (
        <ConflictDialog
          cardId={activeConflictCard}
          onResolve={handleResolveConflict}
          onClose={() => {
            setActiveConflictCard(null);
            setSimulatingConflict(false);
          }}
        />
      )}

      {editingCard && (
        <EditCardDialog
          card={editingCard}
          onSave={handleSaveCard}
          onClose={() => setEditingCard(null)}
        />
      )}

      {editingColumn && (
        <EditColumnDialog
          column={editingColumn}
          onSave={handleSaveColumn}
          onClose={() => setEditingColumn(null)}
        />
      )}
    </div>
  );
}

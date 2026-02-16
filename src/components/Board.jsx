import React from 'react';
import { useBoard } from '../hooks/useBoard';
import { Column } from './Column';
import './Board.css';

export function Board({ board, onDeleteCard, onEditCard, onMoveCard, onAddCard, onReorderCards, onEditColumn, onDeleteColumn }) {
  const { state } = useBoard();

  return (
    <div className="board">
      <div className="board-header">
        <h2 className="board-title">{board.name}</h2>
        <div className="board-stats">
          <span className="stat">
            Columns: <strong>{board.columns.length}</strong>
          </span>
          <span className="stat">
            Cards: <strong>
              {board.columns.reduce((sum, col) => sum + (col.cards?.length || 0), 0)}
            </strong>
          </span>
        </div>
      </div>

      <div className="board-content">
        {board.columns && board.columns.length > 0 ? (
          <div className="columns-container">
            {board.columns.map((column) => (
              <Column
                key={column.id}
                boardId={board.id}
                column={column}
                onAddCard={onAddCard}
                onDeleteCard={onDeleteCard}
                onEditCard={onEditCard}
                onMoveCard={onMoveCard}
                onReorderCards={onReorderCards}
                onEditColumn={onEditColumn}
                onDeleteColumn={onDeleteColumn}
              />
            ))}
          </div>
        ) : (
          <div className="board-empty">
            No columns yet. Create columns to get started!
          </div>
        )}
      </div>
    </div>
  );
}

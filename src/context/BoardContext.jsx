import React, { createContext, useReducer, useCallback, useState, useEffect } from 'react';
import {
  createActivityEntry,
  logActivity,
  ACTIVITY_TYPES,
} from '../utils/activityManager';
import { detectConflict, resolveConflict } from '../utils/conflictResolver';

export const BoardContext = createContext();

const STORAGE_KEY = 'board-evaluator-state';

const defaultState = {
  boards: [],
  activities: [],
  conflictStates: {},
};

// Load state from localStorage
const loadStateFromStorage = () => {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      return JSON.parse(savedState);
    }
  } catch (error) {
    console.error('Failed to load state from localStorage:', error);
  }
  return defaultState;
};

// Save state to localStorage
const saveStateToStorage = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save state to localStorage:', error);
  }
};

const initialState = loadStateFromStorage();

const boardReducer = (state, action) => {
  switch (action.type) {
    case 'CREATE_BOARD': {
      const newBoard = {
        id: `board_${Date.now()}`,
        name: action.payload.name,
        columns: [],
        createdAt: new Date().toISOString(),
      };
      return {
        ...state,
        boards: [...state.boards, newBoard],
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.COLUMN_CREATED,
          { columnName: action.payload.name }
        ),
      };
    }

    case 'CREATE_COLUMN': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                columns: [
                  ...board.columns,
                  {
                    id: `col_${Date.now()}`,
                    name: action.payload.name,
                    capacity: action.payload.capacity || 50,
                    cards: [],
                    order: board.columns.length,
                  },
                ],
              }
            : board
        ),
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.COLUMN_CREATED,
          { columnName: action.payload.name }
        ),
      };
    }

    case 'CREATE_CARD': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                columns: board.columns.map((col) =>
                  col.id === action.payload.columnId
                    ? {
                        ...col,
                        cards: [
                          ...col.cards,
                          {
                            id: `card_${Date.now()}`,
                            title: action.payload.title,
                            description: action.payload.description || '',
                            effort: action.payload.effort || 5,
                            columnId: action.payload.columnId,
                            order: col.cards.length,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                          },
                        ],
                      }
                    : col
                ),
              }
            : board
        ),
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.CARD_CREATED,
          { cardTitle: action.payload.title }
        ),
      };
    }

    case 'UPDATE_CARD': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                columns: board.columns.map((col) =>
                  col.id === action.payload.columnId
                    ? {
                        ...col,
                        cards: col.cards.map((card) =>
                          card.id === action.payload.cardId
                            ? {
                                ...card,
                                ...action.payload.updates,
                                updatedAt: new Date().toISOString(),
                              }
                            : card
                        ),
                      }
                    : col
                ),
              }
            : board
        ),
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.CARD_UPDATED,
          { cardTitle: action.payload.cardTitle }
        ),
      };
    }

    case 'DELETE_CARD': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                columns: board.columns.map((col) =>
                  col.id === action.payload.columnId
                    ? {
                        ...col,
                        cards: col.cards.filter(
                          (c) => c.id !== action.payload.cardId
                        ),
                      }
                    : col
                ),
              }
            : board
        ),
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.CARD_DELETED,
          { cardTitle: action.payload.cardTitle }
        ),
      };
    }

    case 'MOVE_CARD': {
      const { boardId, cardId, fromColumnId, toColumnId, fromColumnName, toColumnName } = action.payload;

      let movedCard = null;

      // First pass: remove card from source column and store the card
      let newState = {
        ...state,
        boards: state.boards.map((board) => {
          if (board.id !== boardId) return board;

          return {
            ...board,
            columns: board.columns.map((col) => {
              if (col.id === fromColumnId) {
                movedCard = col.cards.find((c) => c.id === cardId);
                return {
                  ...col,
                  cards: col.cards.filter((c) => c.id !== cardId),
                };
              }
              return col;
            }),
          };
        }),
      };

      // Second pass: add card to destination column
      if (movedCard) {
        newState = {
          ...newState,
          boards: newState.boards.map((board) => {
            if (board.id !== boardId) return board;

            return {
              ...board,
              columns: board.columns.map((col) => {
                if (col.id === toColumnId) {
                  return {
                    ...col,
                    cards: [
                      ...col.cards,
                      {
                        ...movedCard,
                        columnId: toColumnId,
                        order: col.cards.length,
                      },
                    ],
                  };
                }
                return col;
              }),
            };
          }),
        };
      }

      return {
        ...newState,
        activities: logActivity(
          newState.activities,
          ACTIVITY_TYPES.CARD_MOVED,
          {
            cardTitle: movedCard?.title,
            fromColumn: fromColumnName,
            toColumn: toColumnName,
          }
        ),
      };
    }

    case 'REORDER_CARDS': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                columns: board.columns.map((col) =>
                  col.id === action.payload.columnId
                    ? {
                        ...col,
                        cards: action.payload.orderedCards,
                      }
                    : col
                ),
              }
            : board
        ),
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.CARD_REORDERED,
          { cardTitle: 'Cards', column: action.payload.columnName }
        ),
      };
    }

    case 'DETECT_CONFLICT': {
      const { cardId, localCard, remoteCard } = action.payload;
      const conflicts = detectConflict(localCard, remoteCard);

      return {
        ...state,
        conflictStates: {
          ...state.conflictStates,
          [cardId]: {
            cardId,
            isInConflict: true,
            localCard,
            remoteCard,
            conflicts,
            timestamp: new Date().toISOString(),
          },
        },
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.CONFLICT_DETECTED,
          { cardTitle: localCard.title }
        ),
      };
    }

    case 'RESOLVE_CONFLICT': {
      const { cardId, localCard, remoteCard, strategy } = action.payload;
      const resolvedCard = resolveConflict(localCard, remoteCard, strategy);

      // Find and update the card in the board structure
      let updatedBoards = state.boards;
      let cardFound = false;

      updatedBoards = state.boards.map((board) => ({
        ...board,
        columns: board.columns.map((col) => ({
          ...col,
          cards: col.cards.map((card) => {
            if (card.id === cardId && !cardFound) {
              cardFound = true;
              return {
                ...card,
                title: resolvedCard.title,
                description: resolvedCard.description,
                effort: resolvedCard.effort,
                updatedAt: new Date().toISOString(),
              };
            }
            return card;
          }),
        })),
      }));

      return {
        ...state,
        boards: updatedBoards,
        conflictStates: {
          ...state.conflictStates,
          [cardId]: {
            ...state.conflictStates[cardId],
            isInConflict: false,
            resolvedCard,
            strategy,
          },
        },
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.CONFLICT_RESOLVED,
          { cardTitle: resolvedCard.title, strategy }
        ),
      };
    }

    case 'UPDATE_COLUMN': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                columns: board.columns.map((col) =>
                  col.id === action.payload.columnId
                    ? {
                        ...col,
                        ...action.payload.updates,
                      }
                    : col
                ),
              }
            : board
        ),
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.COLUMN_UPDATED,
          { columnName: action.payload.updates.name || 'Column' }
        ),
      };
    }

    case 'DELETE_COLUMN': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                columns: board.columns.filter(
                  (c) => c.id !== action.payload.columnId
                ),
              }
            : board
        ),
        activities: logActivity(
          state.activities,
          ACTIVITY_TYPES.COLUMN_UPDATED,
          { columnName: `Deleted: ${action.payload.columnName}` }
        ),
      };
    }

    default:
      return state;
  }
};

export function BoardProvider({ children }) {
  const [state, dispatch] = useReducer(boardReducer, initialState);
  const [simulatingConflict, setSimulatingConflict] = useState(false);
  const [draggedCard, setDraggedCard] = useState(null);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    saveStateToStorage(state);
  }, [state]);

  const createBoard = useCallback(
    (name) => {
      dispatch({ type: 'CREATE_BOARD', payload: { name } });
    },
    []
  );

  const createColumn = useCallback(
    (boardId, name, capacity) => {
      dispatch({
        type: 'CREATE_COLUMN',
        payload: { boardId, name, capacity },
      });
    },
    []
  );

  const createCard = useCallback(
    (boardId, columnId, title, description, effort) => {
      dispatch({
        type: 'CREATE_CARD',
        payload: { boardId, columnId, title, description, effort },
      });
    },
    []
  );

  const updateCard = useCallback(
    (boardId, columnId, cardId, updates, cardTitle) => {
      dispatch({
        type: 'UPDATE_CARD',
        payload: { boardId, columnId, cardId, updates, cardTitle },
      });
    },
    []
  );

  const deleteCard = useCallback(
    (boardId, columnId, cardId, cardTitle) => {
      dispatch({
        type: 'DELETE_CARD',
        payload: { boardId, columnId, cardId, cardTitle },
      });
    },
    []
  );

  const moveCard = useCallback(
    (boardId, cardId, fromColumnId, toColumnId, fromColumnName, toColumnName) => {
      dispatch({
        type: 'MOVE_CARD',
        payload: {
          boardId,
          cardId,
          fromColumnId,
          toColumnId,
          fromColumnName,
          toColumnName,
        },
      });
    },
    []
  );

  const reorderCards = useCallback(
    (boardId, columnId, orderedCards, columnName) => {
      dispatch({
        type: 'REORDER_CARDS',
        payload: { boardId, columnId, orderedCards, columnName },
      });
    },
    []
  );

  const detectConflictAction = useCallback(
    (cardId, localCard, remoteCard) => {
      dispatch({
        type: 'DETECT_CONFLICT',
        payload: { cardId, localCard, remoteCard },
      });
    },
    []
  );

  const resolveConflictAction = useCallback(
    (cardId, localCard, remoteCard, strategy) => {
      dispatch({
        type: 'RESOLVE_CONFLICT',
        payload: { cardId, localCard, remoteCard, strategy },
      });
    },
    []
  );

  const updateColumn = useCallback(
    (boardId, columnId, updates) => {
      dispatch({
        type: 'UPDATE_COLUMN',
        payload: { boardId, columnId, updates },
      });
    },
    []
  );

  const deleteColumn = useCallback(
    (boardId, columnId, columnName) => {
      dispatch({
        type: 'DELETE_COLUMN',
        payload: { boardId, columnId, columnName },
      });
    },
    []
  );

  return (
    <BoardContext.Provider
      value={{
        state,
        createBoard,
        createColumn,
        createCard,
        updateCard,
        deleteCard,
        moveCard,
        reorderCards,
        detectConflictAction,
        resolveConflictAction,
        updateColumn,
        deleteColumn,
        simulatingConflict,
        setSimulatingConflict,
        draggedCard,
        setDraggedCard,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
}

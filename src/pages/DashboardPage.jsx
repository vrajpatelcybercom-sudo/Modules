import React from 'react';
import { useBoard } from '../hooks/useBoard';
import {
  suggestOptimalColumn,
  calculateColumnWorkload,
} from '../utils/workloadCalculator';
import './DashboardPage.css';

export function DashboardPage({ onNavigate }) {
  const { state } = useBoard();

  // Calculate comprehensive statistics
  const stats = {
    totalBoards: state.boards.length,
    totalColumns: state.boards.reduce((sum, b) => sum + b.columns.length, 0),
    totalCards: state.boards.reduce(
      (sum, b) =>
        sum + b.columns.reduce((colSum, c) => colSum + (c.cards?.length || 0), 0),
      0
    ),
    totalWorkload: state.boards.reduce(
      (sum, b) =>
        sum +
        b.columns.reduce((colSum, c) => colSum + calculateColumnWorkload(c.cards || []), 0),
      0
    ),
    overloadedColumns: state.boards.reduce(
      (sum, b) =>
        sum +
        b.columns.filter((c) => calculateColumnWorkload(c.cards || []) > c.capacity)
          .length,
      0
    ),
    activeConflicts: Object.values(state.conflictStates).filter(
      (c) => c.isInConflict
    ).length,
    recentActivities: state.activities.slice(-5),
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>📈 Dashboard</h1>
        <p>System overview and workload intelligence</p>
      </div>

      <div className="dashboard-grid">
        {/* Main Stats */}
        <div className="stat-box">
          <div className="stat-number">{stats.totalBoards}</div>
          <div className="stat-title">Boards</div>
          <div className="stat-description">Active boards</div>
        </div>

        <div className="stat-box">
          <div className="stat-number">{stats.totalColumns}</div>
          <div className="stat-title">Columns</div>
          <div className="stat-description">Total columns</div>
        </div>

        <div className="stat-box">
          <div className="stat-number">{stats.totalCards}</div>
          <div className="stat-title">Cards</div>
          <div className="stat-description">Total cards</div>
        </div>

        <div className="stat-box">
          <div className="stat-number">{stats.totalWorkload}</div>
          <div className="stat-title">Workload</div>
          <div className="stat-description">Total effort</div>
        </div>

        <div className={`stat-box ${stats.overloadedColumns > 0 ? 'warning' : ''}`}>
          <div className="stat-number">{stats.overloadedColumns}</div>
          <div className="stat-title">Overloaded</div>
          <div className="stat-description">Columns over capacity</div>
        </div>

        <div className={`stat-box ${stats.activeConflicts > 0 ? 'conflict' : ''}`}>
          <div className="stat-number">{stats.activeConflicts}</div>
          <div className="stat-title">Conflicts</div>
          <div className="stat-description">Active conflicts</div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="overview-section">
        <div className="overview-card">
          <div className="card-header">
            <h3>✨ Quick Start</h3>
          </div>
          <div className="card-content">
            <ul className="feature-list">
              <li>
                <span className="icon">🎯</span>
                <div>
                  <strong>Board Management</strong>
                  <p>Create boards, columns, and cards with drag-drop functionality</p>
                </div>
              </li>
              <li>
                <span className="icon">⚡</span>
                <div>
                  <strong>Smart Workload</strong>
                  <p>Automatic capacity calculations and overflow warnings</p>
                </div>
              </li>
              <li>
                <span className="icon">🔄</span>
                <div>
                  <strong>Conflict Resolution</strong>
                  <p>Detect and resolve concurrent edits with multiple strategies</p>
                </div>
              </li>
              <li>
                <span className="icon">📊</span>
                <div>
                  <strong>Activity Tracking</strong>
                  <p>Complete audit trail of all actions and changes</p>
                </div>
              </li>
            </ul>
          </div>
          <div className="card-actions">
            <button
              className="btn btn-primary"
              onClick={() => onNavigate('board')}
            >
              Go to Boards
            </button>
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <h3>📋 System Status</h3>
          </div>
          <div className="card-content">
            {stats.totalBoards > 0 ? (
              <div className="status-list">
                <div className="status-item">
                  <span className="status-label">Efficiency</span>
                  <div className="status-bar">
                    <div
                      className="status-fill"
                      style={{
                        width: `${Math.min(
                          100 - (stats.overloadedColumns / Math.max(stats.totalColumns, 1)) * 100,
                          100
                        )}%`,
                        background: stats.overloadedColumns === 0 ? '#4CAF50' : '#ff9800',
                      }}
                    />
                  </div>
                  <span className="status-value">
                    {stats.overloadedColumns === 0 ? 'All healthy' : `${stats.overloadedColumns} column(s) overloaded`}
                  </span>
                </div>

                <div className="status-item">
                  <span className="status-label">System Health</span>
                  <div className="status-indicator">
                    {stats.activeConflicts === 0 ? (
                      <span className="health-good">🟢 No conflicts</span>
                    ) : (
                      <span className="health-warning">🟡 {stats.activeConflicts} active</span>
                    )}
                  </div>
                </div>

                <div className="status-item">
                  <span className="status-label">Workload Distribution</span>
                  <p className="status-description">
                    {stats.totalCards} cards across {stats.totalColumns} columns
                  </p>
                </div>
              </div>
            ) : (
              <p className="status-empty">
                Create a board to see system status
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      {stats.recentActivities.length > 0 && (
        <div className="recent-activities">
          <h3>📌 Recent Activities</h3>
          <div className="activities-list">
            {stats.recentActivities
              .slice()
              .reverse()
              .map((activity) => (
                <div key={activity.id} className="activity-item">
                  <span className="activity-type">{activity.type}</span>
                  <span className="activity-time">
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
          </div>
          <button
            className="btn btn-secondary"
            onClick={() => onNavigate('activity')}
          >
            View all activities
          </button>
        </div>
      )}
    </div>
  );
}

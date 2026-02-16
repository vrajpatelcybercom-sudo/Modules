import React from 'react';
import { useBoard } from '../hooks/useBoard';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { ACTIVITY_TYPES } from '../utils/activityManager';
import './ActivityPage.css';

export function ActivityPage() {
  const { state } = useBoard();
  const totalActivities = state.activities.length;

  // Calculate activity statistics dynamically
  const activityStats = Object.entries(ACTIVITY_TYPES).reduce((stats, [key, type]) => {
    const displayKey = key
      .toLowerCase()
      .replace(/_/g, '');
    stats[displayKey] = state.activities.filter((a) => a.type === type).length;
    return stats;
  }, {});

  // Define display configuration for stats cards
  const statDisplays = [
    { icon: '📝', label: 'Cards Created', key: 'cardcreated' },
    { icon: '✏️', label: 'Cards Updated', key: 'cardupdated' },
    { icon: '↔️', label: 'Cards Moved', key: 'cardmoved' },
    { icon: '🗑️', label: 'Cards Deleted', key: 'carddeleted' },
    { icon: '⚠️', label: 'Conflicts Detected', key: 'conflictdetected' },
    { icon: '✅', label: 'Conflicts Resolved', key: 'conflictresolved' },
  ];

  return (
    <div className="activity-page">
      <div className="page-header">
        <h1>📊 Activity Tracking</h1>
        <p>Monitor all actions, changes, and conflict resolutions in real-time</p>
      </div>

      <div className="stats-grid">
        {statDisplays.map((stat) => (
          <div key={stat.key} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-info">
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{activityStats[stat.key] || 0}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="timeline-section">
        <ActivityTimeline />
      </div>

      {totalActivities === 0 && (
        <div className="empty-state">
          <p>No activities yet. Start creating boards and cards to see activity logs!</p>
        </div>
      )}
    </div>
  );
}

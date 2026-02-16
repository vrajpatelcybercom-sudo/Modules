import React, { useState } from 'react';
import { useBoard } from '../hooks/useBoard';
import {
  groupActivities,
  getActivityDescription,
  ACTIVITY_TYPES,
} from '../utils/activityManager';
import './ActivityTimeline.css';

export function ActivityTimeline() {
  const { state } = useBoard();
  const [expandedGroups, setExpandedGroups] = useState({});
  const [filter, setFilter] = useState('all');

  const filteredActivities =
    filter === 'all'
      ? state.activities
      : state.activities.filter((a) => a.type === filter);

  const groupedActivities = groupActivities(filteredActivities);

  const toggleGroup = (hour) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [hour]: !prev[hour],
    }));
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getActivityIcon = (type) => {
    const icons = {
      [ACTIVITY_TYPES.CARD_CREATED]: '📝',
      [ACTIVITY_TYPES.CARD_UPDATED]: '✏️',
      [ACTIVITY_TYPES.CARD_DELETED]: '🗑️',
      [ACTIVITY_TYPES.CARD_MOVED]: '↔️',
      [ACTIVITY_TYPES.CARD_REORDERED]: '↕️',
      [ACTIVITY_TYPES.CONFLICT_DETECTED]: '⚠️',
      [ACTIVITY_TYPES.CONFLICT_RESOLVED]: '✅',
      [ACTIVITY_TYPES.COLUMN_CREATED]: '➕',
      [ACTIVITY_TYPES.COLUMN_UPDATED]: '⚙️',
    };
    return icons[type] || '📌';
  };

  return (
    <div className="activity-timeline">
      <div className="timeline-header">
        <h2>Activity Timeline</h2>
        <select
          className="filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Activities</option>
          <option value={ACTIVITY_TYPES.CARD_CREATED}>Card Created</option>
          <option value={ACTIVITY_TYPES.CARD_UPDATED}>Card Updated</option>
          <option value={ACTIVITY_TYPES.CARD_DELETED}>Card Deleted</option>
          <option value={ACTIVITY_TYPES.CARD_MOVED}>Card Moved</option>
          <option value={ACTIVITY_TYPES.CONFLICT_DETECTED}>Conflicts</option>
        </select>
      </div>

      <div className="timeline-content">
        {groupedActivities.length > 0 ? (
          groupedActivities.map((group) => (
            <div key={group.hour} className="timeline-group">
              <button
                className="group-header"
                onClick={() => toggleGroup(group.hour)}
              >
                <span className="group-toggle">
                  {expandedGroups[group.hour] ? '▼' : '▶'}
                </span>
                <span className="group-time">{group.hour}:00</span>
                <span className="group-count">
                  {group.count} {group.count === 1 ? 'activity' : 'activities'}
                </span>
              </button>

              {expandedGroups[group.hour] && (
                <div className="group-entries">
                  {group.entries
                    .slice()
                    .reverse()
                    .map((activity) => (
                      <div
                        key={activity.id}
                        className={`activity-entry activity-${activity.type}`}
                      >
                        <span className="activity-icon">
                          {getActivityIcon(activity.type)}
                        </span>
                        <div className="activity-info">
                          <div className="activity-description">
                            {getActivityDescription(activity)}
                          </div>
                          <div className="activity-time">
                            {formatTime(activity.timestamp)}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="timeline-empty">No activities yet</div>
        )}
      </div>
    </div>
  );
}

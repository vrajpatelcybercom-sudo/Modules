/**
 * Activity Tracking Module
 * Logs and manages all application activities
 */

const ACTIVITY_TYPES = {
  CARD_CREATED: 'card_created',
  CARD_UPDATED: 'card_updated',
  CARD_DELETED: 'card_deleted',
  CARD_MOVED: 'card_moved',
  CARD_REORDERED: 'card_reordered',
  CONFLICT_DETECTED: 'conflict_detected',
  CONFLICT_RESOLVED: 'conflict_resolved',
  COLUMN_CREATED: 'column_created',
  COLUMN_UPDATED: 'column_updated',
};

export { ACTIVITY_TYPES };

export const createActivityEntry = (type, details = {}) => {
  return {
    id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    timestamp: new Date().toISOString(),
    details,
  };
};

export const logActivity = (activities, type, details = {}) => {
  const entry = createActivityEntry(type, details);
  return [...activities, entry];
};

export const groupActivities = (activities) => {
  const grouped = {};

  activities.forEach((activity) => {
    // Use local timezone instead of UTC
    const date = new Date(activity.timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const hour_key = `${year}-${month}-${day}T${hour}`;
    
    if (!grouped[hour_key]) {
      grouped[hour_key] = [];
    }
    grouped[hour_key].push(activity);
  });

  return Object.entries(grouped)
    .sort(([timeA], [timeB]) => new Date(timeB) - new Date(timeA))
    .map(([hour, entries]) => ({
      hour,
      entries,
      count: entries.length,
    }));
};

export const filterActivityByType = (activities, type) => {
  return activities.filter((activity) => activity.type === type);
};

export const getActivityDescription = (activity) => {
  const { type, details } = activity;
  const formatTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString();

  const descriptions = {
    [ACTIVITY_TYPES.CARD_CREATED]: `Created card "${details.cardTitle}"`,
    [ACTIVITY_TYPES.CARD_UPDATED]: `Updated card "${details.cardTitle}"`,
    [ACTIVITY_TYPES.CARD_DELETED]: `Deleted card "${details.cardTitle}"`,
    [ACTIVITY_TYPES.CARD_MOVED]: `Moved "${details.cardTitle}" from ${details.fromColumn} to ${details.toColumn}`,
    [ACTIVITY_TYPES.CARD_REORDERED]: `Reordered card "${details.cardTitle}" in ${details.column}`,
    [ACTIVITY_TYPES.CONFLICT_DETECTED]: `Conflict detected on card "${details.cardTitle}"`,
    [ACTIVITY_TYPES.CONFLICT_RESOLVED]: `Resolved conflict on "${details.cardTitle}" using ${details.strategy}`,
    [ACTIVITY_TYPES.COLUMN_CREATED]: `Created column "${details.columnName}"`,
    [ACTIVITY_TYPES.COLUMN_UPDATED]: `Updated column "${details.columnName}"`,
  };

  return descriptions[type] || `${type}`;
};

export const getRecentActivities = (activities, limit = 10) => {
  return activities.slice(-limit).reverse();
};

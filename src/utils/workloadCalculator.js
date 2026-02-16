/**
 * Workload Logic Module
 * Manages capacity calculations and workload warnings
 */

export const calculateColumnWorkload = (cards) => {
  return cards.reduce((total, card) => total + (card.effort || 0), 0);
};

export const calculateColumnCapacity = (cards, capacity) => {
  const workload = calculateColumnWorkload(cards);
  return {
    workload,
    capacity,
    isOverloaded: workload > capacity,
    percentUsed: Math.round((workload / capacity) * 100),
    remaining: Math.max(0, capacity - workload),
  };
};

export const canCardFitInColumn = (card, cards, capacity) => {
  const newWorkload = calculateColumnWorkload(cards) + (card.effort || 0);
  return newWorkload <= capacity;
};

export const suggestOptimalColumn = (card, columns) => {
  return columns
    .map((col) => ({
      columnId: col.id,
      columnName: col.name,
      fit: canCardFitInColumn(card, col.cards || [], col.capacity),
      workload: calculateColumnWorkload(col.cards || []),
      capacity: col.capacity,
      remainingCapacity: col.capacity - calculateColumnWorkload(col.cards || []),
    }))
    .sort((a, b) => b.remainingCapacity - a.remainingCapacity);
};

export const getCapacityWarning = (columnName, workload, capacity) => {
  const percent = (workload / capacity) * 100;
  if (percent > 100) {
    return `⚠️ ${columnName} is overloaded! Workload: ${workload}/${capacity}`;
  }
  if (percent > 80) {
    return `⚠️ ${columnName} is approaching capacity: ${workload}/${capacity}`;
  }
  return null;
};

/**
 * Conflict Simulation & Resolution Module
 * Handles concurrent changes and conflict resolution
 */

export const detectConflict = (localCard, remoteCard) => {
  if (!localCard || !remoteCard) return null;

  const conflicts = [];

  if (localCard.title !== remoteCard.title) {
    conflicts.push({
      field: 'title',
      localValue: localCard.title,
      remoteValue: remoteCard.title,
    });
  }

  if (localCard.description !== remoteCard.description) {
    conflicts.push({
      field: 'description',
      localValue: localCard.description,
      remoteValue: remoteCard.description,
    });
  }

  if (localCard.effort !== remoteCard.effort) {
    conflicts.push({
      field: 'effort',
      localValue: localCard.effort,
      remoteValue: remoteCard.effort,
    });
  }

  if (localCard.columnId !== remoteCard.columnId) {
    conflicts.push({
      field: 'columnId',
      localValue: localCard.columnId,
      remoteValue: remoteCard.columnId,
    });
  }

  return conflicts.length > 0 ? conflicts : null;
};

export const resolveConflict = (localCard, remoteCard, resolutionStrategy) => {
  const conflicts = detectConflict(localCard, remoteCard);
  if (!conflicts) return localCard;

  let resolvedCard = { ...localCard };

  if (resolutionStrategy === 'keep-mine') {
    return resolvedCard;
  }

  if (resolutionStrategy === 'keep-remote') {
    return { ...remoteCard };
  }

  if (resolutionStrategy === 'merge') {
    // Smart merge: prefer the more recent update, preserve user intent
    conflicts.forEach((conflict) => {
      // In a real app, you'd have timestamps to determine which is more recent
      // For now, use a simple strategy
      if (conflict.field === 'title' || conflict.field === 'description') {
        // Keep local (user's current work)
        resolvedCard[conflict.field] = localCard[conflict.field];
      } else if (conflict.field === 'effort') {
        // Take average of efforts
        resolvedCard[conflict.field] =
          Math.ceil((localCard.effort + remoteCard.effort) / 2);
      } else if (conflict.field === 'columnId') {
        // Keep local column (user's intended move)
        resolvedCard[conflict.field] = localCard[conflict.field];
      }
    });
  }

  return resolvedCard;
};

export const createConflictState = (cardId, localCard, remoteCard, conflicts) => {
  return {
    cardId,
    isInConflict: true,
    localCard,
    remoteCard,
    conflicts,
    timestamp: new Date().toISOString(),
    resolutionStrategies: ['keep-mine', 'keep-remote', 'merge'],
  };
};

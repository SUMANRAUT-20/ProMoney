const historyKey = (userId) => `pm_labo_messages_v1:${userId}`;

function readOnlyMessage({ memoryProposal, savedIds, proposalReview, ...message }) {
  if (proposalReview || memoryProposal || (message.allocation?.proposals?.length && !message.allocationClosed)) {
    message.expiredReview = true;
  }
  if (message.allocation) message.allocationClosed = true;
  return message;
}

export function loadLaboHistory(userId) {
  try {
    const messages = JSON.parse(localStorage.getItem(historyKey(userId)));
    return Array.isArray(messages) ? messages.filter((message) =>
      typeof message?.text === 'string' && (message.role === 'user' || message.role === 'ai')
    ).map(readOnlyMessage) : [];
  } catch {
    return [];
  }
}

export function saveLaboHistory(userId, messages) {
  if (!messages.length) return;
  try {
    localStorage.setItem(historyKey(userId), JSON.stringify(messages.map(readOnlyMessage)));
  } catch {
    // In-memory conversation remains available when storage is unavailable.
  }
}

export function clearLaboHistory(userId) {
  if (userId == null) return;
  try {
    localStorage.removeItem(historyKey(userId));
  } catch {
    // Storage may be unavailable.
  }
}

import { laboHistoryKey } from './laboHistoryKey.js';

function readOnlyMessage({ memoryProposal, savedIds, proposalReview, ...message }) {
  if (proposalReview || memoryProposal || (message.allocation?.proposals?.length && !message.allocationClosed)) {
    message.expiredReview = true;
  }
  if (message.allocation) message.allocationClosed = true;
  return message;
}

export function loadLaboHistory(userId) {
  try {
    const stored = JSON.parse(localStorage.getItem(laboHistoryKey(userId)));
    const messages = Array.isArray(stored) ? stored : stored?.messages;
    return {
      messages: Array.isArray(messages) ? messages.filter((message) =>
        typeof message?.text === 'string' && (message.role === 'user' || message.role === 'ai')
      ).map(readOnlyMessage) : [],
      suggestionsDismissed: stored?.suggestionsDismissed === true,
    };
  } catch {
    return { messages: [], suggestionsDismissed: false };
  }
}

export function saveLaboHistory(userId, { messages, suggestionsDismissed }) {
  if (!messages.length && !suggestionsDismissed) return;
  try {
    localStorage.setItem(laboHistoryKey(userId), JSON.stringify({ messages: messages.map(readOnlyMessage), suggestionsDismissed }));
  } catch {
    // In-memory conversation remains available when storage is unavailable.
  }
}

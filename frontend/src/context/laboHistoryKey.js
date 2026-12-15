export const laboHistoryKey = (userId) => `pm_labo_messages_v1:${userId}`;

export function clearLaboHistory(userId) {
  if (userId == null) return;
  try {
    localStorage.removeItem(laboHistoryKey(userId));
  } catch {
    // Storage may be unavailable.
  }
}

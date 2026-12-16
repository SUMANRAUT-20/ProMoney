import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadLaboHistory, saveLaboHistory } from './laboHistory';

const LaboConversationContext = createContext(null);

export function LaboConversationProvider({ userId, children }) {
  const [history, setHistory] = useState(() => loadLaboHistory(userId));
  const [busy, setBusy] = useState(false);
  useEffect(() => saveLaboHistory(userId, history), [userId, history]);
  const setMessages = useCallback((update) => setHistory((current) => ({
    ...current, messages: update(current.messages),
  })), []);
  const dismissSuggestions = useCallback(() => setHistory((current) => (
    current.suggestionsDismissed ? current : { ...current, suggestionsDismissed: true }
  )), []);

  return (
    <LaboConversationContext.Provider value={{ ...history, busy, setBusy, setMessages, dismissSuggestions }}>
      {children}
    </LaboConversationContext.Provider>
  );
}

export function useLaboConversation() {
  return useContext(LaboConversationContext);
}

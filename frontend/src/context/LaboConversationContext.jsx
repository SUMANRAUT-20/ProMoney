import { createContext, useContext, useEffect, useState } from 'react';
import { loadLaboHistory, saveLaboHistory } from './laboHistory';

const LaboConversationContext = createContext(null);

export function LaboConversationProvider({ userId, children }) {
  const [messages, setMessages] = useState(() => loadLaboHistory(userId));
  useEffect(() => saveLaboHistory(userId, messages), [userId, messages]);

  return (
    <LaboConversationContext.Provider value={{ messages, setMessages }}>
      {children}
    </LaboConversationContext.Provider>
  );
}

export function useLaboConversation() {
  return useContext(LaboConversationContext);
}

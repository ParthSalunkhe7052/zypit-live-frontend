import { useState, useEffect, useCallback } from 'react';
import { ChatMessage, WSEvent } from '@/lib/types';

export const useChat = (
  lastMessage: WSEvent | null,
  sendMessage: (type: string, payload: any) => boolean
) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    if (!lastMessage) return;

    const { type, payload } = lastMessage;

    if (type === 'chat.message') {
      const newMessage: ChatMessage = {
        id: payload.id || Math.random().toString(36).substring(7),
        sender_username: payload.sender_username,
        content: payload.content,
        timestamp: payload.timestamp || new Date().toISOString(),
        is_creator: payload.is_creator || false,
      };

      setMessages((prev) => {
        const updated = [...prev, newMessage];
        // Cap messages at 100 for client side performance
        return updated.slice(-100);
      });
    }
  }, [lastMessage]);

  const sendChat = useCallback((content: string) => {
    if (!content.trim()) return false;
    return sendMessage('chat.send', { content });
  }, [sendMessage]);

  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    sendChat,
    clearChat,
  };
};

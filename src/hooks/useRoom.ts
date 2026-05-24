import { useState, useEffect } from 'react';
import { RoomResponse, WSEvent } from '@/lib/types';

export const useRoom = (
  lastMessage: WSEvent | null,
  currentUserId: string | undefined
) => {
  const [roomState, setRoomState] = useState<{
    status: 'open' | 'live' | 'ended';
    viewerCount: number;
    creatorId: string | null;
    isCreator: boolean;
  }>({
    status: 'open',
    viewerCount: 0,
    creatorId: null,
    isCreator: false,
  });

  useEffect(() => {
    if (!lastMessage) return;

    const { type, payload } = lastMessage;

    if (type === 'room.state') {
      const isCreator = currentUserId === payload.creator_id;
      setRoomState({
        status: payload.status,
        viewerCount: payload.viewer_count || 0,
        creatorId: payload.creator_id,
        isCreator,
      });
    } else if (type === 'presence.update') {
      setRoomState((prev) => ({
        ...prev,
        viewerCount: payload.viewer_count ?? prev.viewerCount,
      }));
    }
  }, [lastMessage, currentUserId]);

  return roomState;
};

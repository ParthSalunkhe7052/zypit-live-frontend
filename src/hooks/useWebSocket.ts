import { useEffect, useRef, useState, useCallback } from 'react';

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'reconnecting';

// Fictional usernames for simulation
const MOCK_USERNAMES = [
  'GamerJack 🎮', 'AmberObsidian', 'StreamQueen ✨', 'CodeRunner', 
  'EsportsPro', 'Shadow_Ninja', 'HyperChat', 'TechEnthusiast'
];

const MOCK_CHAT_MESSAGES = [
  'Let\'s go! 🔥',
  'This stream is amazing!',
  'Which game mode are we playing next?',
  'Just tipped, keep it up!',
  'VVC is going to be intense!',
  'GG WP',
  'Sunset Amber theme is looking super clean!',
  'Obsidian base design feels premium'
];

export const useWebSocket = (roomId: string | null, token: string | null) => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [lastMessage, setLastMessage] = useState<any>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptRef = useRef<number>(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isManuallyClosedRef = useRef<boolean>(false);

  // Simulation state refs
  const isSimulatingRef = useRef<boolean>(false);
  const simulationTimersRef = useRef<NodeJS.Timeout[]>([]);
  const simulatedGameRef = useRef<{
    type: string;
    question: string;
    options: string[];
    duration: number;
    correct_answer_index?: number;
    creator_answer_index?: number;
    secondsLeft: number;
    tallies: Record<string, number>;
  } | null>(null);

  const getWsUrl = useCallback(() => {
    if (!roomId) return null;
    const wsBaseUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';
    const cleanUrl = wsBaseUrl.endsWith('/') ? wsBaseUrl.slice(0, -1) : wsBaseUrl;
    
    return token 
      ? `${cleanUrl}/ws/live/${roomId}?token=${encodeURIComponent(token)}`
      : `${cleanUrl}/ws/live/${roomId}`;
  }, [roomId, token]);

  // Clean up simulation timers
  const clearSimulation = useCallback(() => {
    simulationTimersRef.current.forEach((t) => clearInterval(t));
    simulationTimersRef.current = [];
  }, []);

  // Simulation Broadcast helper
  const broadcastSimulatedEvent = useCallback((type: string, payload: any) => {
    setLastMessage({
      v: 1,
      type,
      room_id: roomId,
      payload,
    });
  }, [roomId]);

  // Start Simulation engine
  const startSimulation = useCallback(() => {
    if (isSimulatingRef.current) return;
    
    console.log('[WS Simulator] Initializing backend simulation loop...');
    isSimulatingRef.current = true;
    setConnectionStatus('connected');
    clearSimulation();

    // 1. Broadcast initial room state
    setTimeout(() => {
      broadcastSimulatedEvent('room.state', {
        status: 'live',
        viewer_count: 850,
        creator_id: 'default-creator-id',
      });
    }, 200);

    // 2. Periodic viewer presence updates
    const presenceTimer = setInterval(() => {
      const delta = Math.floor(Math.random() * 21) - 10; // +/- 10
      broadcastSimulatedEvent('presence.update', {
        viewer_count: Math.max(10, 850 + delta),
      });
    }, 10000);
    simulationTimersRef.current.push(presenceTimer);

    // 3. Periodic virtual chat messages
    const chatTimer = setInterval(() => {
      const randomUser = MOCK_USERNAMES[Math.floor(Math.random() * MOCK_USERNAMES.length)];
      const randomMsg = MOCK_CHAT_MESSAGES[Math.floor(Math.random() * MOCK_CHAT_MESSAGES.length)];
      broadcastSimulatedEvent('chat.message', {
        id: Math.random().toString(36).substring(7),
        sender_username: randomUser,
        content: randomMsg,
        timestamp: new Date().toISOString(),
        is_creator: false,
      });
    }, 6000);
    simulationTimersRef.current.push(chatTimer);

    // 4. Occasional mock tip broadcasts
    const tipTimer = setInterval(() => {
      if (Math.random() > 0.6) {
        const randomUser = MOCK_USERNAMES[Math.floor(Math.random() * MOCK_USERNAMES.length)];
        const amounts = [10, 50, 100, 250, 500];
        const amount = amounts[Math.floor(Math.random() * amounts.length)];
        
        broadcastSimulatedEvent('tip.received', {
          sender_username: randomUser,
          amount: amount,
        });

        // Push receipt in chat too
        broadcastSimulatedEvent('chat.message', {
          id: Math.random().toString(36).substring(7),
          sender_username: randomUser,
          content: `Tipped the creator ₹${amount}! 🧡`,
          timestamp: new Date().toISOString(),
          is_creator: false,
        });
      }
    }, 25000);
    simulationTimersRef.current.push(tipTimer);
  }, [broadcastSimulatedEvent, clearSimulation, roomId]);

  // Connect handler
  const connect = useCallback(() => {
    const url = getWsUrl();
    if (!url) return;

    if (wsRef.current) {
      wsRef.current.close();
    }

    isManuallyClosedRef.current = false;
    isSimulatingRef.current = false;
    setConnectionStatus(reconnectAttemptRef.current > 0 ? 'reconnecting' : 'connecting');

    try {
      const socket = new WebSocket(url);
      wsRef.current = socket;

      socket.onopen = () => {
        console.log(`[WS] Connected to room ${roomId}`);
        setConnectionStatus('connected');
        reconnectAttemptRef.current = 0;
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          setLastMessage(parsed);
        } catch (err) {
          setLastMessage({ raw: event.data });
        }
      };

      socket.onerror = (error) => {
        console.warn('[WS] Connection failed. Transitioning to simulator...');
        socket.close();
        startSimulation();
      };

      socket.onclose = () => {
        setConnectionStatus('disconnected');
        if (!isManuallyClosedRef.current && !isSimulatingRef.current) {
          scheduleReconnect();
        }
      };
    } catch (error) {
      console.warn('[WS] Failed to instantiate WebSocket. Starting simulator...', error);
      startSimulation();
    }
  }, [getWsUrl, roomId, startSimulation]);

  const scheduleReconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    const attempts = reconnectAttemptRef.current;
    if (attempts >= 2) {
      // If failed 2 times, transition to client simulation to preserve prototype UX
      startSimulation();
      return;
    }

    const delay = Math.min(1000 * Math.pow(2, attempts), 30000);
    reconnectAttemptRef.current += 1;

    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  };

  const handleSimulatedMessage = (type: string, payload: any) => {
    if (type === 'chat.send') {
      // Decode username from token if possible, else guest
      let currentUsername = 'Guest_Viewer';
      if (token) {
        try {
          const jwtPayload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString('utf-8'));
          currentUsername = jwtPayload.username || jwtPayload.display_name || 'Streamer';
        } catch (e) {}
      }

      // Echo chat message back immediately
      broadcastSimulatedEvent('chat.message', {
        id: Math.random().toString(36).substring(7),
        sender_username: currentUsername,
        content: payload.content,
        timestamp: new Date().toISOString(),
        is_creator: currentUsername === 'prime_streamer',
      });
    }

    else if (type === 'game.start') {
      const config = payload;
      simulatedGameRef.current = {
        type: config.type,
        question: config.question,
        options: config.options,
        duration: config.duration || 30,
        correct_answer_index: config.correct_answer_index,
        creator_answer_index: config.creator_answer_index,
        secondsLeft: config.duration || 30,
        tallies: config.options.reduce((acc: any, _: any, idx: number) => {
          acc[idx.toString()] = 0;
          return acc;
        }, {}),
      };

      // Broadcast start
      broadcastSimulatedEvent('game.started', {
        type: config.type,
        question: config.question,
        options: config.options,
        duration: config.duration || 30,
      });

      // Clear any previous game intervals
      simulationTimersRef.current = simulationTimersRef.current.filter((t) => {
        // Keep presence, chat, and tip timer
        return t !== undefined;
      });

      // Run game countdown tick loop
      const gameInterval = setInterval(() => {
        const game = simulatedGameRef.current;
        if (!game) {
          clearInterval(gameInterval);
          return;
        }

        game.secondsLeft -= 1;

        // Simulate audience votes
        const randomOption = Math.floor(Math.random() * game.options.length);
        game.tallies[randomOption.toString()] = (game.tallies[randomOption.toString()] || 0) + Math.floor(Math.random() * 4);

        broadcastSimulatedEvent('game.tick', {
          seconds_left: game.secondsLeft,
          tallies: game.tallies,
        });

        if (game.secondsLeft <= 0) {
          clearInterval(gameInterval);
          
          // Calculate result parameters
          const totalVotes = Object.values(game.tallies).reduce((a, b) => a + b, 0);
          let winner: string | null = null;
          let audienceAnswerIndex = 0;
          let maxVotes = -1;

          game.options.forEach((_, idx) => {
            const votes = game.tallies[idx.toString()] || 0;
            if (votes > maxVotes) {
              maxVotes = votes;
              audienceAnswerIndex = idx;
            }
          });

          const audienceAnswerText = game.options[audienceAnswerIndex];

          if (game.type === 'poll') {
            broadcastSimulatedEvent('game.result', {
              total_votes: totalVotes,
              winner: null,
            });
          } else if (game.type === 'trivia') {
            const correctIndex = game.correct_answer_index ?? 0;
            const correctAnswerText = game.options[correctIndex];

            // Build mock leaderboard
            const leaderboard = [
              { username: 'prime_streamer', score: 90 },
              { username: 'gamer_jack', score: 70 },
              { username: 'shadow_ninja', score: 50 },
            ];

            broadcastSimulatedEvent('game.result', {
              correct_answer_index: correctIndex,
              correct_answer: correctAnswerText,
              total_votes: totalVotes,
              leaderboard,
            });
          } else if (game.type === 'vvc') {
            const creatorIndex = game.creator_answer_index ?? 0;
            const creatorAnswerText = game.options[creatorIndex];

            if (creatorIndex === audienceAnswerIndex) {
              winner = 'audience'; // Matching choices means audience wins
            } else {
              winner = 'creator';
            }

            broadcastSimulatedEvent('game.result', {
              creator_answer_index: creatorIndex,
              creator_answer: creatorAnswerText,
              audience_answer_index: audienceAnswerIndex,
              audience_answer: audienceAnswerText,
              winner,
              total_votes: totalVotes,
            });
          }

          simulatedGameRef.current = null;
        }
      }, 1000);

      // Store timer reference to clear on unmount
      simulationTimersRef.current.push(gameInterval);
    }

    else if (type === 'game.end') {
      simulatedGameRef.current = null;
      broadcastSimulatedEvent('game.result', {
        winner: null,
        total_votes: 0,
      });
    }
  };

  const sendMessage = useCallback((type: string, payload: any) => {
    if (isSimulatingRef.current) {
      handleSimulatedMessage(type, payload);
      return true;
    }

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = {
        v: 1,
        type,
        room_id: roomId,
        payload,
      };
      wsRef.current.send(JSON.stringify(message));
      return true;
    }
    return false;
  }, [roomId, token]);

  const disconnect = useCallback(() => {
    isManuallyClosedRef.current = true;
    clearSimulation();
    isSimulatingRef.current = false;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnectionStatus('disconnected');
  }, [clearSimulation]);

  useEffect(() => {
    if (roomId) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [roomId, token, connect, disconnect]);

  return {
    connectionStatus,
    lastMessage,
    sendMessage,
    disconnect,
  };
};

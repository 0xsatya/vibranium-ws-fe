'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { getWebSocketService, WebSocketMessage, WebSocketCallback } from '@/lib/websocket';
import { Player, Team, TickData } from '@/lib/types';

interface UseWebSocketOptions {
  onTickUpdate?: (tickData: TickData) => void;
  onPlayersUpdate?: (players: Player[]) => void;
  onTeamsUpdate?: (teams: Team[]) => void;
  onPlayerUpdate?: (player: Player) => void;
  onTeamUpdate?: (team: Team) => void;
  onConnectionStatusChange?: (status: 'connected' | 'disconnected' | 'connecting') => void;
  autoConnect?: boolean;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    onTickUpdate,
    onPlayersUpdate,
    onTeamsUpdate,
    onPlayerUpdate,
    onTeamUpdate,
    onConnectionStatusChange,
    autoConnect = true,
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const wsServiceRef = useRef<ReturnType<typeof getWebSocketService> | null>(null);
  const callbacksRef = useRef<{
    onTickUpdate?: (tickData: TickData) => void;
    onPlayersUpdate?: (players: Player[]) => void;
    onTeamsUpdate?: (teams: Team[]) => void;
    onPlayerUpdate?: (player: Player) => void;
    onTeamUpdate?: (team: Team) => void;
    onConnectionStatusChange?: (status: 'connected' | 'disconnected' | 'connecting') => void;
  }>({});

  // Update callbacks ref when options change
  useEffect(() => {
    callbacksRef.current = {
      onTickUpdate,
      onPlayersUpdate,
      onTeamsUpdate,
      onPlayerUpdate,
      onTeamUpdate,
      onConnectionStatusChange,
    };
  }, [onTickUpdate, onPlayersUpdate, onTeamsUpdate, onPlayerUpdate, onTeamUpdate, onConnectionStatusChange]);

  // WebSocket message handler
  const handleMessage = useCallback<WebSocketCallback>((message: WebSocketMessage) => {
    switch (message.type) {
      case 'tick_update':
        callbacksRef.current.onTickUpdate?.(message.data);
        break;
      case 'players_update':
        callbacksRef.current.onPlayersUpdate?.(message.data);
        break;
      case 'teams_update':
        callbacksRef.current.onTeamsUpdate?.(message.data);
        break;
      case 'player_update':
        callbacksRef.current.onPlayerUpdate?.(message.data);
        break;
      case 'team_update':
        callbacksRef.current.onTeamUpdate?.(message.data);
        break;
      case 'connection_status':
        setIsConnected(message.status === 'connected');
        setConnectionStatus(message.status);
        callbacksRef.current.onConnectionStatusChange?.(message.status);
        break;
    }
  }, []);

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (!wsServiceRef.current) {
      wsServiceRef.current = getWebSocketService();
      wsServiceRef.current.subscribe(handleMessage);
    }
    wsServiceRef.current.connect();
  }, [handleMessage]);

  // Disconnect from WebSocket
  const disconnect = useCallback(() => {
    if (wsServiceRef.current) {
      wsServiceRef.current.disconnect();
    }
  }, []);

  // Auto-connect on mount if enabled
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  return {
    isConnected,
    connectionStatus,
    connect,
    disconnect,
  };
}



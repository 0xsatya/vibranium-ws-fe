import { Player, Team, TickData } from './types';
import { convertTickDataToPlayersAndTeams } from './api';

export type WebSocketMessage = 
  | { type: 'tick_update'; data: TickData }
  | { type: 'players_update'; data: Player[] }
  | { type: 'teams_update'; data: Team[] }
  | { type: 'player_update'; data: Player }
  | { type: 'team_update'; data: Team }
  | { type: 'connection_status'; status: 'connected' | 'disconnected' | 'connecting' };

export type WebSocketCallback = (message: WebSocketMessage) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private callbacks: Set<WebSocketCallback> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts: number;
  private reconnectDelay: number;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private isManualClose = false;

  constructor(url: string) {
    this.url = url;
    this.maxReconnectAttempts = config.websocket.maxReconnectAttempts;
    this.reconnectDelay = config.websocket.reconnectDelay;
  }

  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    this.isManualClose = false;
    
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.notifyCallbacks({
          type: 'connection_status',
          status: 'connected',
        });
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Handle tick data format from backend
          if (data.tick !== undefined && data.teams && data.players) {
            // Backend sends tick data directly
            const tickData = data as TickData;
            const { players, teams } = convertTickDataToPlayersAndTeams(tickData);
            
            // Emit both individual updates and full updates
            this.notifyCallbacks({
              type: 'tick_update',
              data: tickData,
            });
            this.notifyCallbacks({
              type: 'players_update',
              data: players,
            });
            this.notifyCallbacks({
              type: 'teams_update',
              data: teams,
            });
          } else {
            // Handle structured message format
            const message = data as WebSocketMessage;
            this.notifyCallbacks(message);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.notifyCallbacks({
          type: 'connection_status',
          status: 'disconnected',
        });
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.notifyCallbacks({
          type: 'connection_status',
          status: 'disconnected',
        });

        // Attempt to reconnect if not manually closed
        if (!this.isManualClose && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
          
          this.reconnectTimer = setTimeout(() => {
            this.connect();
          }, this.reconnectDelay);
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('Max reconnection attempts reached');
        }
      };
    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      this.notifyCallbacks({
        type: 'connection_status',
        status: 'disconnected',
      });
    }
  }

  disconnect(): void {
    this.isManualClose = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  subscribe(callback: WebSocketCallback): () => void {
    this.callbacks.add(callback);
    return () => {
      this.callbacks.delete(callback);
    };
  }

  private notifyCallbacks(message: WebSocketMessage): void {
    this.callbacks.forEach((callback) => {
      try {
        callback(message);
      } catch (error) {
        console.error('Error in WebSocket callback:', error);
      }
    });
  }

  getReadyState(): number | null {
    return this.ws?.readyState ?? null;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

import { config } from './config';

// Get WebSocket URL from configuration
const getWebSocketUrl = (): string => {
  return config.websocket.url;
};

// Create singleton instance
let wsService: WebSocketService | null = null;

export const getWebSocketService = (): WebSocketService => {
  if (!wsService) {
    wsService = new WebSocketService(getWebSocketUrl());
  }
  return wsService;
};


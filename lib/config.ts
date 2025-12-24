/**
 * Application Configuration
 * Centralized configuration using environment variables
 */

// API Configuration
export const config = {
  // API Settings
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    apiVersion: process.env.NEXT_PUBLIC_API_VERSION || 'v1',
    timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000', 10),
    apiKey: process.env.NEXT_PUBLIC_API_KEY || '',
  },

  // WebSocket Settings
  websocket: {
    url: process.env.NEXT_PUBLIC_WS_URL || getDefaultWebSocketUrl(),
    maxReconnectAttempts: parseInt(
      process.env.NEXT_PUBLIC_WS_MAX_RECONNECT_ATTEMPTS || '5',
      10
    ),
    reconnectDelay: parseInt(
      process.env.NEXT_PUBLIC_WS_RECONNECT_DELAY || '3000',
      10
    ),
    heartbeatInterval: parseInt(
      process.env.NEXT_PUBLIC_WS_HEARTBEAT_INTERVAL || '30000',
      10
    ),
    enabled: process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET !== 'false',
  },

  // Database Settings (typically used on backend, but available for reference)
  database: {
    url: process.env.DATABASE_URL || '',
    poolSize: parseInt(process.env.DATABASE_POOL_SIZE || '10', 10),
    timeout: parseInt(process.env.DATABASE_TIMEOUT || '30', 10),
  },

  // Application Settings
  app: {
    env: process.env.NODE_ENV || 'development',
    debug: process.env.NEXT_PUBLIC_DEBUG === 'true',
    dataRefreshInterval: parseInt(
      process.env.NEXT_PUBLIC_DATA_REFRESH_INTERVAL || '5000',
      10
    ),
  },

  // Feature Flags
  features: {
    mockData: process.env.NEXT_PUBLIC_ENABLE_MOCK_DATA !== 'false',
    websocket: process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET !== 'false',
  },

  // Security
  security: {
    jwtSecret: process.env.JWT_SECRET || '',
  },

  // Monitoring
  monitoring: {
    sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN || '',
    gaId: process.env.NEXT_PUBLIC_GA_ID || '',
  },
} as const;

/**
 * Get default WebSocket URL from API URL
 */
function getDefaultWebSocketUrl(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  // Convert HTTP/HTTPS URL to WebSocket URL (ws/wss)
  const wsUrl = apiUrl.replace(/^http/, 'ws').replace(/^https/, 'wss');
  // Remove /api if present and add /ws
  const baseUrl = wsUrl.replace(/\/api$/, '');
  return `${baseUrl}/ws`;
}

/**
 * Validate configuration on startup
 */
export function validateConfig(): void {
  const errors: string[] = [];

  if (!config.api.baseUrl) {
    errors.push('NEXT_PUBLIC_API_URL is required');
  }

  if (config.websocket.enabled && !config.websocket.url) {
    errors.push('WebSocket URL is required when WebSocket is enabled');
  }

  if (config.app.env && !['development', 'staging', 'production'].includes(config.app.env)) {
    errors.push('NODE_ENV must be one of: development, staging, production');
  }

  if (errors.length > 0) {
    console.warn('Configuration warnings:', errors);
    if (config.app.debug) {
      console.warn('Current config:', config);
    }
  }
}

// Validate on module load (only in development)
if (process.env.NODE_ENV === 'development') {
  validateConfig();
}

export default config;


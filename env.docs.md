# Environment Variables Documentation

This document describes all environment variables used in the NBA Live Indices Dashboard.

## Quick Start

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Update the values in `.env.local` with your actual configuration.

3. Restart your development server for changes to take effect.

## Environment Variables

### API Configuration

#### `NEXT_PUBLIC_API_URL`
- **Description**: Backend API base URL
- **Type**: String
- **Default**: `http://localhost:3001/api`
- **Example**: `https://api.example.com/api`
- **Required**: Yes
- **Note**: Must include the `/api` path if your backend uses it

#### `NEXT_PUBLIC_WS_URL`
- **Description**: WebSocket URL for real-time updates
- **Type**: String
- **Default**: Derived from `NEXT_PUBLIC_API_URL` (converts http→ws, https→wss)
- **Example**: `ws://localhost:3001/ws` or `wss://api.example.com/ws`
- **Required**: No (auto-derived if not provided)

#### `NEXT_PUBLIC_API_TIMEOUT`
- **Description**: API request timeout in milliseconds
- **Type**: Number
- **Default**: `30000` (30 seconds)
- **Required**: No

### Database Configuration

#### `DATABASE_URL`
- **Description**: Database connection string
- **Type**: String
- **Format**: 
  - PostgreSQL: `postgresql://user:password@host:port/database`
  - MongoDB: `mongodb://user:password@host:port/database`
  - MySQL: `mysql://user:password@host:port/database`
- **Example**: `postgresql://admin:secret@localhost:5432/nba_indices`
- **Required**: Yes (if using database)
- **Note**: This is typically used on the backend, not directly in Next.js frontend

### WebSocket Configuration

#### `NEXT_PUBLIC_WS_MAX_RECONNECT_ATTEMPTS`
- **Description**: Maximum number of WebSocket reconnection attempts
- **Type**: Number
- **Default**: `5`
- **Required**: No

#### `NEXT_PUBLIC_WS_RECONNECT_DELAY`
- **Description**: Delay between reconnection attempts in milliseconds
- **Type**: Number
- **Default**: `3000` (3 seconds)
- **Required**: No

#### `NEXT_PUBLIC_WS_HEARTBEAT_INTERVAL`
- **Description**: WebSocket heartbeat interval for keep-alive (optional)
- **Type**: Number
- **Default**: `30000` (30 seconds)
- **Required**: No

### Application Configuration

#### `NODE_ENV`
- **Description**: Application environment
- **Type**: String
- **Values**: `development`, `staging`, `production`
- **Default**: `development`
- **Required**: Yes

#### `NEXT_PUBLIC_DEBUG`
- **Description**: Enable debug logging
- **Type**: Boolean (string: "true" or "false")
- **Default**: `false`
- **Required**: No

#### `NEXT_PUBLIC_DATA_REFRESH_INTERVAL`
- **Description**: Fallback data refresh interval in milliseconds (used if WebSocket fails)
- **Type**: Number
- **Default**: `5000` (5 seconds)
- **Required**: No

### Feature Flags

#### `NEXT_PUBLIC_ENABLE_MOCK_DATA`
- **Description**: Enable mock data fallback when API is unavailable
- **Type**: Boolean (string: "true" or "false")
- **Default**: `true`
- **Required**: No
- **Note**: Useful for development and testing

#### `NEXT_PUBLIC_ENABLE_WEBSOCKET`
- **Description**: Enable WebSocket connection for real-time updates
- **Type**: Boolean (string: "true" or "false")
- **Default**: `true`
- **Required**: No
- **Note**: Set to `false` to use polling instead

### Security & Authentication

#### `NEXT_PUBLIC_API_KEY`
- **Description**: API key for backend authentication (optional)
- **Type**: String
- **Default**: (empty)
- **Required**: No
- **Note**: If your backend requires API key authentication

#### `JWT_SECRET`
- **Description**: JWT secret for token validation (optional)
- **Type**: String
- **Default**: (empty)
- **Required**: No
- **Note**: Typically used on the backend

### Monitoring & Analytics

#### `NEXT_PUBLIC_SENTRY_DSN`
- **Description**: Sentry DSN for error tracking
- **Type**: String
- **Default**: (empty)
- **Required**: No

#### `NEXT_PUBLIC_GA_ID`
- **Description**: Google Analytics tracking ID
- **Type**: String
- **Default**: (empty)
- **Required**: No

## Environment File Priority

Next.js loads environment variables in the following order (later files override earlier ones):

1. `.env`
2. `.env.local` (ignored by git)
3. `.env.development`, `.env.production`, etc. (based on NODE_ENV)
4. `.env.development.local`, `.env.production.local`, etc.

## Important Notes

1. **NEXT_PUBLIC_ prefix**: Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Use this for client-side configuration.

2. **Security**: Never commit `.env.local` or any file containing secrets to version control.

3. **Database URL**: The `DATABASE_URL` is typically used on the backend server, not directly in the Next.js frontend code.

4. **WebSocket URL**: If not explicitly set, the WebSocket URL is automatically derived from the API URL:
   - `http://` → `ws://`
   - `https://` → `wss://`
   - Appends `/ws` to the URL

## Production Deployment

For production deployments (Vercel, Netlify, etc.):

1. Set environment variables in your hosting platform's dashboard
2. Use production-specific values
3. Ensure `NODE_ENV=production`
4. Set `NEXT_PUBLIC_ENABLE_MOCK_DATA=false`
5. Use secure WebSocket URLs (`wss://`) for HTTPS sites

## Troubleshooting

### WebSocket not connecting
- Check `NEXT_PUBLIC_WS_URL` or `NEXT_PUBLIC_API_URL`
- Verify the backend WebSocket server is running
- Check browser console for connection errors
- Ensure CORS is properly configured on the backend

### API requests failing
- Verify `NEXT_PUBLIC_API_URL` is correct
- Check network tab in browser DevTools
- Ensure backend server is running and accessible
- Check if API key authentication is required

### Database connection issues
- Verify `DATABASE_URL` format is correct
- Check database server is running
- Verify credentials and network access
- Check firewall rules if connecting remotely


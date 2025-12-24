# NBA Live Indices Dashboard

A real-time NBA player and team indices dashboard built with Next.js, featuring live WebSocket updates, interactive charts, and comprehensive data visualization.

## Features

- 📊 **Live Data Updates**: Real-time indices via WebSocket connections
- 📈 **Interactive Charts**: Trend visualization for players and teams
- 🎯 **Player & Team Tables**: Separate tables for player and team indices
- 🔄 **Auto-reconnection**: Automatic WebSocket reconnection on disconnect
- 🎨 **Modern UI**: Responsive design with dark mode support

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Backend API server running (see Backend Requirements)

### Environment Setup

1. **Copy the environment template:**
   ```bash
   cp .env.example .env.local
   ```

2. **Update `.env.local` with your configuration:**
   ```env
   # Backend API URL
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   
   # WebSocket URL (optional - auto-derived from API_URL if not set)
   NEXT_PUBLIC_WS_URL=ws://localhost:3001/ws
   
   # Database URL (for backend reference)
   DATABASE_URL=postgresql://user:password@localhost:5432/nba_indices
   ```

   See [env.docs.md](./env.docs.md) for complete environment variable documentation.

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Run the development server:**

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

5. **Open the application:**
   ```
   http://localhost:3000
   ```

## Backend Requirements

Your backend should provide the following endpoints:

### REST API Endpoints
- `GET /api/players/indices` - Returns array of player indices
- `GET /api/teams/indices` - Returns array of team indices
- `GET /api/players/:id/history` - Returns player index history
- `GET /api/teams/:id/history` - Returns team index history

### WebSocket Endpoint
- `ws://your-backend-url/ws` - WebSocket connection for real-time updates

**WebSocket Message Formats:**
```json
// Full players update
{ "type": "players_update", "data": [Player, ...] }

// Full teams update
{ "type": "teams_update", "data": [Team, ...] }

// Single player update
{ "type": "player_update", "data": Player }

// Single team update
{ "type": "team_update", "data": Team }
```

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── page.tsx           # Main dashboard page
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── PlayerIndicesTable.tsx
│   ├── TeamIndicesTable.tsx
│   └── TrendChart.tsx
├── lib/                   # Utilities and services
│   ├── api.ts            # API service functions
│   ├── config.ts         # Configuration management
│   ├── types.ts          # TypeScript type definitions
│   └── websocket.ts      # WebSocket service
├── hooks/                # Custom React hooks
│   └── useWebSocket.ts   # WebSocket hook
└── .env.example          # Environment variables template
```

## Configuration

All configuration is managed through environment variables. See [env.docs.md](./env.docs.md) for detailed documentation.

### Key Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API base URL (required)
- `NEXT_PUBLIC_WS_URL` - WebSocket URL (optional, auto-derived)
- `DATABASE_URL` - Database connection string (for backend)
- `NEXT_PUBLIC_ENABLE_WEBSOCKET` - Enable/disable WebSocket (default: true)
- `NEXT_PUBLIC_ENABLE_MOCK_DATA` - Enable mock data fallback (default: true)

## Development

The page auto-updates as you edit files. The project uses:
- **Next.js 16** with App Router
- **React 19** with TypeScript
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **WebSocket** for real-time updates

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

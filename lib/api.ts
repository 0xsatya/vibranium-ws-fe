import { Player, Team, PlayerIndexHistory, TeamIndexHistory, TickData, BackendPlayer, BackendTeam, SimulationStatus } from './types';
import { config } from './config';

const API_BASE_URL = config.api.baseUrl;
const API_VERSION = config.api.apiVersion;

/**
 * Convert backend tick data format to frontend display format
 */
export function convertTickDataToPlayersAndTeams(tickData: TickData, previousData?: { players: Map<string, Player>, teams: Map<string, Team> }): { players: Player[], teams: Team[] } {
  const players: Player[] = [];
  const teams: Team[] = [];

  // Convert players
  for (const [id, backendPlayer] of Object.entries(tickData.players)) {
    const previousPlayer = previousData?.players.get(id);
    const change = previousPlayer ? backendPlayer.index - previousPlayer.index : undefined;

    players.push({
      id,
      name: backendPlayer.name,
      position: backendPlayer.position,
      primaryPosition: backendPlayer.primary_position,
      narrativeMultiplier: backendPlayer.narrative_multiplier,
      index: backendPlayer.index,
      previousIndex: previousPlayer?.index,
      change,
      tick: tickData.tick,
    });
  }

  // Convert teams
  for (const [id, backendTeam] of Object.entries(tickData.teams)) {
    const previousTeam = previousData?.teams.get(id);
    const change = previousTeam ? backendTeam.index - previousTeam.index : undefined;

    teams.push({
      id: backendTeam.id || id,
      srId: backendTeam.sr_id,
      name: backendTeam.name,
      index: backendTeam.index,
      previousIndex: previousTeam?.index,
      change,
      tick: tickData.tick,
    });
  }

  return { players, teams };
}

/**
 * Get all indices (latest tick data)
 */
export async function fetchAllIndices(): Promise<{ players: Player[], teams: Team[] }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.api.timeout);

    const response = await fetch(`${API_BASE_URL}/api/${API_VERSION}/indices`, {
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(config.api.apiKey ? { 'X-API-Key': config.api.apiKey } : {}),
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Failed to fetch indices');
    }

    const data: TickData[] = await response.json();
    if (!data || data.length === 0) {
      return { players: [], teams: [] };
    }

    // Get the latest tick
    const latestTick = data[data.length - 1];
    return convertTickDataToPlayersAndTeams(latestTick);
  } catch (error) {
    console.error('Error fetching indices:', error);
    if (config.features.mockData) {
      return getMockIndices();
    }
    throw error;
  }
}

/**
 * Get index for specific asset (player or team)
 */
export async function fetchAssetIndex(assetId: string): Promise<Player | Team | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.api.timeout);

    const response = await fetch(`${API_BASE_URL}/api/${API_VERSION}/indices/${assetId}`, {
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(config.api.apiKey ? { 'X-API-Key': config.api.apiKey } : {}),
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Failed to fetch asset index');
    }

    const data = await response.json();
    // The response format may vary, adjust based on actual backend response
    return data;
  } catch (error) {
    console.error('Error fetching asset index:', error);
    return null;
  }
}

/**
 * Get index history for a specific asset
 */
export async function fetchAssetIndexHistory(assetId: string): Promise<PlayerIndexHistory | TeamIndexHistory | null> {
  try {
    // Fetch all indices and filter for the specific asset
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.api.timeout);

    const response = await fetch(`${API_BASE_URL}/api/${API_VERSION}/indices`, {
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(config.api.apiKey ? { 'X-API-Key': config.api.apiKey } : {}),
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Failed to fetch index history');
    }

    const data: TickData[] = await response.json();
    
    // Find the asset in the data
    for (const tick of data) {
      // Check players
      if (tick.players[assetId]) {
        const player = tick.players[assetId];
        const history: PlayerIndexHistory['history'] = data
          .filter(t => t.players[assetId])
          .map(t => ({
            tick: t.tick,
            index: t.players[assetId].index,
          }));
        
        return {
          playerId: assetId,
          playerName: player.name,
          history,
        };
      }

      // Check teams
      if (tick.teams[assetId]) {
        const team = tick.teams[assetId];
        const history: TeamIndexHistory['history'] = data
          .filter(t => t.teams[assetId])
          .map(t => ({
            tick: t.tick,
            index: t.teams[assetId].index,
          }));
        
        return {
          teamId: assetId,
          teamName: team.name,
          history,
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching asset index history:', error);
    if (config.features.mockData) {
      return getMockHistory(assetId);
    }
    return null;
  }
}

/**
 * Start simulation
 */
export async function startSimulation(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.api.timeout);

    const response = await fetch(`${API_BASE_URL}/api/${API_VERSION}/simulation/start`, {
      method: 'POST',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(config.api.apiKey ? { 'X-API-Key': config.api.apiKey } : {}),
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Failed to start simulation');
    }

    return true;
  } catch (error) {
    console.error('Error starting simulation:', error);
    return false;
  }
}

/**
 * Stop simulation
 */
export async function stopSimulation(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.api.timeout);

    const response = await fetch(`${API_BASE_URL}/api/${API_VERSION}/simulation/stop`, {
      method: 'POST',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(config.api.apiKey ? { 'X-API-Key': config.api.apiKey } : {}),
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Failed to stop simulation');
    }

    return true;
  } catch (error) {
    console.error('Error stopping simulation:', error);
    return false;
  }
}

/**
 * Health check
 */
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch (error) {
    console.error('Health check failed:', error);
    return false;
  }
}

// Legacy function names for backward compatibility
export const fetchPlayerIndices = async (): Promise<Player[]> => {
  const { players } = await fetchAllIndices();
  return players;
};

export const fetchTeamIndices = async (): Promise<Team[]> => {
  const { teams } = await fetchAllIndices();
  return teams;
};

export const fetchPlayerIndexHistory = async (playerId: string): Promise<PlayerIndexHistory> => {
  const history = await fetchAssetIndexHistory(playerId);
  if (history && 'playerId' in history) {
    return history;
  }
  throw new Error('Player not found');
};

export const fetchTeamIndexHistory = async (teamId: string): Promise<TeamIndexHistory> => {
  const history = await fetchAssetIndexHistory(teamId);
  if (history && 'teamId' in history) {
    return history;
  }
  throw new Error('Team not found');
};

// Mock data functions for development/testing
function getMockIndices(): { players: Player[], teams: Team[] } {
  const players: Player[] = [
    {
      id: '8ec91366-faea-4196-bbfd-b8fab7434795',
      name: 'Stephen Curry',
      position: 'G',
      primaryPosition: 'PG',
      narrativeMultiplier: 1.15,
      index: 60.0,
      tick: 1,
    },
    {
      id: '0afbe608-940a-4d5d-a1f7-468718c67d91',
      name: 'LeBron James',
      position: 'F',
      primaryPosition: 'SF',
      narrativeMultiplier: 1.2,
      index: 58.0,
      tick: 1,
    },
  ];

  const teams: Team[] = [
    {
      id: '583ec825-fb46-11e1-82cb-f4ce4684ea4c',
      srId: 'sr:team:583143',
      name: 'Golden State Warriors',
      index: 50.0,
      tick: 1,
    },
    {
      id: '583ecae2-fb46-11e1-82cb-f4ce4684ea4c',
      srId: 'sr:team:583131',
      name: 'Los Angeles Lakers',
      index: 50.0,
      tick: 1,
    },
  ];

  return { players, teams };
}

function getMockHistory(assetId: string): PlayerIndexHistory | TeamIndexHistory | null {
  const history: PlayerIndexHistory['history'] = [];
  for (let i = 1; i <= 24; i++) {
    history.push({
      tick: i,
      index: 50 + Math.random() * 20,
    });
  }

  if (assetId.includes('player') || assetId.length > 20) {
    return {
      playerId: assetId,
      playerName: 'Mock Player',
      history,
    };
  } else {
    return {
      teamId: assetId,
      teamName: 'Mock Team',
      history,
    };
  }
}

// Backend data format types
export interface BackendPlayer {
  name: string;
  position: string;
  primary_position: string;
  narrative_multiplier: number;
  index: number;
}

export interface BackendTeam {
  sr_id?: string;
  name: string;
  id?: string;
  index: number;
}

export interface TickData {
  tick: number;
  teams: Record<string, BackendTeam>;
  players: Record<string, BackendPlayer>;
}

// Frontend display types
export interface Player {
  id: string;
  name: string;
  position: string;
  primaryPosition: string;
  narrativeMultiplier: number;
  index: number;
  previousIndex?: number;
  change?: number;
  tick?: number;
}

export interface Team {
  id: string;
  srId?: string;
  name: string;
  index: number;
  previousIndex?: number;
  change?: number;
  tick?: number;
}

export interface IndexHistory {
  tick: number;
  index: number;
  timestamp?: string;
}

export interface PlayerIndexHistory {
  playerId: string;
  playerName: string;
  history: IndexHistory[];
}

export interface TeamIndexHistory {
  teamId: string;
  teamName: string;
  history: IndexHistory[];
}

// Simulation control
export interface SimulationStatus {
  isRunning: boolean;
  currentTick?: number;
}



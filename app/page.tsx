'use client';

import { useState, useEffect, useCallback } from 'react';
import PlayerIndicesTable from '@/components/PlayerIndicesTable';
import TeamIndicesTable from '@/components/TeamIndicesTable';
import TrendChart from '@/components/TrendChart';
import { fetchAllIndices, fetchPlayerIndexHistory, fetchTeamIndexHistory, startSimulation, stopSimulation, convertTickDataToPlayersAndTeams } from '@/lib/api';
import { Player, Team, PlayerIndexHistory, TeamIndexHistory, TickData } from '@/lib/types';
import { useWebSocket } from '@/hooks/useWebSocket';
import { config } from '@/lib/config';

export default function Home() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedPlayerHistory, setSelectedPlayerHistory] = useState<PlayerIndexHistory | null>(null);
  const [selectedTeamHistory, setSelectedTeamHistory] = useState<TeamIndexHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isSimulationRunning, setIsSimulationRunning] = useState(false);
  const [currentTick, setCurrentTick] = useState<number | null>(null);
  const previousDataRef = useState<{ players: Map<string, Player>, teams: Map<string, Team> }>({
    players: new Map(),
    teams: new Map(),
  })[0];

  // Handle tick updates from WebSocket
  const handleTickUpdate = useCallback((tickData: TickData) => {
    const { players: newPlayers, teams: newTeams } = convertTickDataToPlayersAndTeams(
      tickData,
      previousDataRef
    );

    // Update previous data
    previousDataRef.players = new Map(newPlayers.map(p => [p.id, p]));
    previousDataRef.teams = new Map(newTeams.map(t => [t.id, t]));

    setPlayers(newPlayers);
    setTeams(newTeams);
    setCurrentTick(tickData.tick);
    setLastUpdate(new Date());
    setLoading(false);
  }, [previousDataRef]);

  // WebSocket handlers
  const handlePlayersUpdate = useCallback((updatedPlayers: Player[]) => {
    setPlayers(updatedPlayers);
    setLastUpdate(new Date());
    setLoading(false);
  }, []);

  const handleTeamsUpdate = useCallback((updatedTeams: Team[]) => {
    setTeams(updatedTeams);
    setLastUpdate(new Date());
    setLoading(false);
  }, []);

  // Initialize WebSocket connection (if enabled)
  const { isConnected, connectionStatus, connect, disconnect } = useWebSocket({
    onTickUpdate: handleTickUpdate,
    onPlayersUpdate: handlePlayersUpdate,
    onTeamsUpdate: handleTeamsUpdate,
    autoConnect: config.features.websocket && config.websocket.enabled,
  });

  // Initial data fetch and polling fallback (if WebSocket is disabled)
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const { players: playersData, teams: teamsData } = await fetchAllIndices();
        setPlayers(playersData);
        setTeams(teamsData);
        
        // Update previous data
        previousDataRef.players = new Map(playersData.map(p => [p.id, p]));
        previousDataRef.teams = new Map(teamsData.map(t => [t.id, t]));
        
        setLastUpdate(new Date());
        setLoading(false);
      } catch (error) {
        console.error('Error fetching initial data:', error);
        setLoading(false);
      }
    };

    // Fetch initial data
    fetchInitialData();

    // Set up polling if WebSocket is disabled
    if (!config.features.websocket || !config.websocket.enabled) {
      const interval = setInterval(() => {
        fetchInitialData();
      }, config.app.dataRefreshInterval);

      return () => clearInterval(interval);
    }
  }, [previousDataRef]);

  // Handle player click
  const handlePlayerClick = async (playerId: string) => {
    try {
      const history = await fetchPlayerIndexHistory(playerId);
      setSelectedPlayerHistory(history);
      setSelectedTeamHistory(null); // Clear team selection
    } catch (error) {
      console.error('Error fetching player history:', error);
    }
  };

  // Handle team click
  const handleTeamClick = async (teamId: string) => {
    try {
      const history = await fetchTeamIndexHistory(teamId);
      setSelectedTeamHistory(history);
      setSelectedPlayerHistory(null); // Clear player selection
    } catch (error) {
      console.error('Error fetching team history:', error);
    }
  };

  // Close chart
  const closeChart = () => {
    setSelectedPlayerHistory(null);
    setSelectedTeamHistory(null);
  };

  // Handle simulation start
  const handleStartSimulation = async () => {
    const success = await startSimulation();
    if (success) {
      setIsSimulationRunning(true);
    }
  };

  // Handle simulation stop
  const handleStopSimulation = async () => {
    const success = await stopSimulation();
    if (success) {
      setIsSimulationRunning(false);
      setCurrentTick(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            NBA Live Indices Dashboard
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <span className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnected
                    ? 'bg-green-500 animate-pulse'
                    : connectionStatus === 'connecting'
                    ? 'bg-yellow-500 animate-pulse'
                    : 'bg-red-500'
                }`}
              ></span>
              {isConnected
                ? 'WebSocket Connected'
                : connectionStatus === 'connecting'
                ? 'Connecting...'
                : 'Disconnected'}
            </span>
            {currentTick !== null && (
              <span className="font-semibold">Tick: {currentTick}</span>
            )}
            <span>Last updated: {lastUpdate.toLocaleTimeString()}</span>
            {loading && <span>Loading...</span>}
            <div className="flex items-center gap-2">
              {!isSimulationRunning ? (
                <button
                  onClick={handleStartSimulation}
                  className="px-4 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                >
                  Start Simulation
                </button>
              ) : (
                <button
                  onClick={handleStopSimulation}
                  className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
                >
                  Stop Simulation
                </button>
              )}
              {!isConnected && connectionStatus === 'disconnected' && (
                <button
                  onClick={connect}
                  className="px-3 py-2 text-xs bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Reconnect
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Player Indices Table */}
          <div className="lg:col-span-1">
            <PlayerIndicesTable players={players} onPlayerClick={handlePlayerClick} />
          </div>

          {/* Team Indices Table */}
          <div className="lg:col-span-1">
            <TeamIndicesTable teams={teams} onTeamClick={handleTeamClick} />
          </div>
        </div>

        {/* Trend Chart Section */}
        {(selectedPlayerHistory || selectedTeamHistory) && (
          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Index Trend
                {selectedPlayerHistory && ` - ${selectedPlayerHistory.playerName}`}
                {selectedTeamHistory && ` - ${selectedTeamHistory.teamName}`}
              </h2>
              <button
                onClick={closeChart}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Close Chart
              </button>
            </div>
            <TrendChart
              data={
                selectedPlayerHistory
                  ? selectedPlayerHistory.history
                  : selectedTeamHistory!.history
              }
              title={
                selectedPlayerHistory
                  ? `${selectedPlayerHistory.playerName} - Index Trend`
                  : `${selectedTeamHistory!.teamName} - Index Trend`
              }
              color={selectedPlayerHistory ? '#3b82f6' : '#10b981'}
            />
          </div>
        )}

        {/* Instructions */}
        {!selectedPlayerHistory && !selectedTeamHistory && (
          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              💡 <strong>Tip:</strong> Click on any player or team in the tables above to view their index trend chart.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

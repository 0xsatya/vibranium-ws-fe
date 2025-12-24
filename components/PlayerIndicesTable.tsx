'use client';

import { Player } from '@/lib/types';

interface PlayerIndicesTableProps {
  players: Player[];
  onPlayerClick: (playerId: string) => void;
}

export default function PlayerIndicesTable({ players, onPlayerClick }: PlayerIndicesTableProps) {
  const formatChange = (change?: number) => {
    if (change === undefined || change === null) return '—';
    const sign = change >= 0 ? '+' : '';
    return (
      <span className={change >= 0 ? 'text-green-600' : 'text-red-600'}>
        {sign}{change.toFixed(2)}
      </span>
    );
  };

  return (
    <div className="w-full overflow-x-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-200">Player Indices</h2>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b">
                Player
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b">
                Position
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b">
                Primary Position
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b">
                Index
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b">
                Change
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b">
                Multiplier
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {players.map((player) => (
              <tr
                key={player.id}
                onClick={() => onPlayerClick(player.id)}
                className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                  {player.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                  {player.position}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                  {player.primaryPosition}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {player.index.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {formatChange(player.change)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                  {player.narrativeMultiplier.toFixed(2)}x
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}



'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { IndexHistory } from '@/lib/types';

interface TrendChartProps {
  data: IndexHistory[];
  title: string;
  color?: string;
}

export default function TrendChart({ data, title, color = '#3b82f6' }: TrendChartProps) {
  // Format data for recharts - use tick if available, otherwise timestamp
  const chartData = data.map((item) => ({
    label: item.tick !== undefined ? `Tick ${item.tick}` : (item.timestamp 
      ? new Date(item.timestamp).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : ''),
    tick: item.tick,
    index: item.index,
    timestamp: item.timestamp,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          {data.tick !== undefined && (
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Tick: {data.tick}
            </p>
          )}
          {data.timestamp && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {new Date(data.timestamp).toLocaleString()}
            </p>
          )}
          <p className="text-sm" style={{ color }}>
            Index: <span className="font-semibold">{payload[0].value.toFixed(2)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-full p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">{title}</h3>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="label"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            angle={-45}
            textAnchor="end"
            height={80}
            label={{ value: 'Tick', position: 'insideBottom', offset: -5 }}
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            label={{ value: 'Index', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line
            type="monotone"
            dataKey="index"
            stroke={color}
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="Index Value"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}



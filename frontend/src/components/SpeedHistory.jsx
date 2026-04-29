import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

function SpeedHistory({ data }) {
  const chartData = data.map((d) => ({
    time: new Date(d.timestamp).toLocaleTimeString(),
    speed: parseFloat(d.speed),
  }));

  return (
    <div className="chart-container">
      <h3>Speed History (Last {data.length} readings)</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11, fill: '#a0aec0' }}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, 240]}
            tick={{ fontSize: 11, fill: '#a0aec0' }}
            label={{ value: 'km/h', angle: -90, position: 'insideLeft', fill: '#a0aec0' }}
          />
          <Tooltip
            formatter={(value) => [`${value.toFixed(1)} km/h`, 'Speed']}
            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #2d3748' }}
            labelStyle={{ color: '#a0aec0' }}
          />
          <Line
            type="monotone"
            dataKey="speed"
            stroke="#3498db"
            strokeWidth={2}
            dot={false}
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SpeedHistory;

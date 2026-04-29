import React from 'react';
import SpeedometerGauge from './components/SpeedometerGauge.jsx';
import SpeedHistory from './components/SpeedHistory.jsx';
import ConnectionStatus from './components/ConnectionStatus.jsx';
import { useSpeedData } from './hooks/useSpeedData.js';

function App() {
  const { currentSpeed, history, isConnected } = useSpeedData();

  return (
    <div className="app">
      <header className="app-header">
        <h1>Real-Time Speedometer</h1>
        <ConnectionStatus isConnected={isConnected} />
      </header>
      <main className="app-main">
        <SpeedometerGauge speed={currentSpeed} />
        <SpeedHistory data={history} />
      </main>
    </div>
  );
}

export default App;

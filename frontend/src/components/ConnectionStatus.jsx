import React from 'react';

function ConnectionStatus({ isConnected }) {
  return (
    <div className="connection-status">
      <span
        className="status-dot"
        style={{ backgroundColor: isConnected ? '#2ecc71' : '#e74c3c' }}
      />
      {isConnected ? 'Live' : 'Disconnected'}
    </div>
  );
}

export default ConnectionStatus;

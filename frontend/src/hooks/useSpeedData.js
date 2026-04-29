import { useState, useEffect, useCallback } from 'react';
import socket from '../socket.js';

const MAX_HISTORY = 30;
const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export function useSpeedData() {
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [history, setHistory] = useState([]);
  const [isConnected, setIsConnected] = useState(socket.connected);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/speed/history?limit=${MAX_HISTORY}`);
      const data = await res.json();
      setHistory(data);
      if (data.length > 0) {
        setCurrentSpeed(parseFloat(data[data.length - 1].speed));
      }
    } catch (err) {
      console.error('Failed to fetch speed history:', err);
    }
  }, []);

  useEffect(() => {
    fetchHistory();

    function onConnect() { setIsConnected(true); }
    function onDisconnect() { setIsConnected(false); }

    function onSpeedData(data) {
      setCurrentSpeed(parseFloat(data.speed));
      setHistory((prev) => {
        const updated = [...prev, data];
        return updated.length > MAX_HISTORY
          ? updated.slice(updated.length - MAX_HISTORY)
          : updated;
      });
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('speed-data', onSpeedData);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('speed-data', onSpeedData);
    };
  }, [fetchHistory]);

  return { currentSpeed, history, isConnected };
}

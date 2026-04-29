import { createListenerClient } from '../db.js';

async function startListening(io) {
  try {
    const client = await createListenerClient();
    await client.query('LISTEN speed_update');
    console.log('[NotificationService] Listening on channel "speed_update"');

    client.on('notification', (msg) => {
      if (msg.channel === 'speed_update') {
        const payload = JSON.parse(msg.payload);
        console.log(`[NotificationService] Speed update: ${payload.speed} km/h`);
        io.emit('speed-data', payload);
      }
    });

    client.on('error', (err) => {
      console.error('[NotificationService] Connection error:', err.message);
      setTimeout(() => startListening(io), 3000);
    });
  } catch (err) {
    console.error('[NotificationService] Failed to start:', err.message);
    setTimeout(() => startListening(io), 3000);
  }
}

export { startListening };

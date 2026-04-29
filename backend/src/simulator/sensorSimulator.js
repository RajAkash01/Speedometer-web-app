import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pg;

const client = new Client({
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT, 10),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
});

await client.connect();
console.log('[Simulator] Connected to PostgreSQL');

// Random walk for smooth speed transitions
let currentSpeed = 60;

function generateNextSpeed() {
  const delta = (Math.random() - 0.5) * 10;
  currentSpeed = Math.max(0, Math.min(240, currentSpeed + delta));
  return parseFloat(currentSpeed.toFixed(2));
}

setInterval(async () => {
  const speed = generateNextSpeed();
  try {
    await client.query('INSERT INTO speed_data (speed) VALUES ($1)', [speed]);
    console.log(`[Simulator] Inserted speed: ${speed} km/h`);
  } catch (err) {
    console.error('[Simulator] Insert error:', err.message);
  }
}, 1000);

process.on('SIGINT', async () => {
  await client.end();
  process.exit(0);
});

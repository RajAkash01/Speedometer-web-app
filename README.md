# Real-Time Speedometer Application

A real-time speedometer web app that simulates a vehicle speed sensor. The sensor generates speed data every 1 second, stores it in PostgreSQL, and the UI instantly reflects each new reading without any polling — powered by PostgreSQL's LISTEN/NOTIFY and Socket.IO WebSockets.

The frontend shows an animated speedometer gauge and a rolling time-series chart that updates live as new data flows in.

## Architecture

```
+------------------------------------------------------------------+
|                        Docker Compose                            |
|                                                                  |
|  +------------------+    +-----------------+   +---------------+ |
|  |   PostgreSQL     |    |   Backend       |   |   Frontend    | |
|  |   (Container)    |    |   (Container)   |   |   (Container) | |
|  |                  |    |                 |   |               | |
|  | speed_data table |    | Express REST API|   | React + Vite  | |
|  |                  |    |                 |   |               | |
|  | TRIGGER on INSERT|--->| pg LISTEN       |   | Socket.IO     | |
|  |   NOTIFY         |~~~>| event handler   |   | Client        | |
|  |                  |    |   |             |   |     |         | |
|  |                  |    | Socket.IO       |========>|         | |
|  |                  |    | io.emit()       |   | Speedometer   | |
|  |                  |    |                 |   | Gauge + Chart | |
|  |                  |    | Sensor Simulator|   |               | |
|  |                  |<---| (INSERT/1s)     |   |               | |
|  +------------------+    +-----------------+   +---------------+ |
|     Port: 5432            Port: 3001            Port: 5173      |
+------------------------------------------------------------------+
```

**Data Flow:**
1. Sensor simulator INSERTs a speed reading into PostgreSQL every 1 second
2. PostgreSQL TRIGGER fires `pg_notify('speed_update', json_payload)` on each INSERT
3. Backend receives the notification via `LISTEN` on a dedicated connection
4. Socket.IO broadcasts the data to all connected browser clients
5. React updates the speedometer gauge and history chart in real-time

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 20 | Backend runtime |
| Express | 4.21 | REST API server |
| Socket.IO | 4.8 | Real-time WebSocket communication |
| pg (node-postgres) | 8.13 | PostgreSQL client with LISTEN/NOTIFY support |
| PostgreSQL | 16 | Time-series data storage with triggers |
| React | 18.3 | Frontend UI framework |
| Vite | 6.0 | Frontend build tool and dev server |
| react-d3-speedometer | 2.2 | Animated speedometer gauge component |
| Recharts | 2.15 | Time-series line chart |
| socket.io-client | 4.8 | Frontend WebSocket client |
| Docker | - | Containerization |
| Docker Compose | 3.8 | Multi-container orchestration |

## Prerequisites

- [Git](https://git-scm.com/downloads)
- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)

## Setup — Step by Step

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/UnboxAssingment.git
cd UnboxAssingment
```

### 2. Build and Start All Services

```bash
docker-compose up --build
```

This will:
- Pull the PostgreSQL 16 image
- Build the Node.js backend container
- Build the React frontend container
- Create the database, table, index, and trigger automatically
- Start the API server, sensor simulator, and frontend dev server

### 3. Open the App

Once you see logs from all three services, open your browser and go to:

```
http://localhost:5173
```

The speedometer gauge will start animating within 1-2 seconds.

### 4. Verify Everything is Running

| Service | URL | What to Check |
|---------|-----|---------------|
| Frontend | http://localhost:5173 | Speedometer gauge updating every second |
| Backend Health | http://localhost:3001/api/health | Should return `{ "status": "ok" }` |
| Speed History | http://localhost:3001/api/speed/history | Should return JSON array of speed readings |

### 5. Stop the Application

```bash
# Stop all containers
docker-compose down

# Stop and remove database volume (full reset)
docker-compose down -v
```

## Project Structure

```
UnboxAssingment/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── init.sql
│   └── src/
│       ├── index.js
│       ├── db.js
│       ├── routes/speed.js
│       ├── services/notificationService.js
│       └── simulator/sensorSimulator.js
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── socket.js
        ├── hooks/useSpeedData.js
        └── components/
            ├── SpeedometerGauge.jsx
            ├── SpeedHistory.jsx
            └── ConnectionStatus.jsx
```

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/speed/history?limit=20` | Get recent speed readings (max 100) |
| GET | `/api/speed/latest` | Get the most recent speed reading |
| POST | `/api/speed` | Insert a speed reading — body: `{ "speed": 80.5 }` |

**WebSocket Event:**

| Event | Direction | Payload |
|-------|-----------|---------|
| `speed-data` | Server → Client | `{ id, speed, timestamp }` |

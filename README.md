# Backend API Server

Backend API server for device management with PostgreSQL database.

## Features

- Device registration and management
- RESTful API endpoints
- PostgreSQL database integration
- CORS support

## Tech Stack

- Node.js
- Express.js
- PostgreSQL (Neon DB)
- dotenv for environment variables

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your database connection:
   ```
   DATABASE_URL=postgresql://username:password@host:port/database?sslmode=require
   PORT=3000
   ```

4. Start the server:
   ```bash
   npm start
   ```

   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

## API Endpoints

### Health Check
```
GET /health
```

### Devices

#### Register/Update Device
```
POST /api/devices
Content-Type: application/json

{
  "machine_address": "192.168.1.100",
  "name": "My Device",
  "os": "Linux",
  "os_version": "Ubuntu 22.04",
  "ip_address": "192.168.1.100",
  "app_version": "1.0.0",
  "screen_resolution": "1920x1080"
}
```

#### List All Devices
```
GET /api/devices
```

#### Get Device by ID
```
GET /api/devices/:id
```

## Project Structure

```
backend-api/
├── src/
│   ├── index.js          # Main entry point
│   ├── db.js             # Database connection
│   └── routes/
│       └── device.js     # Device routes
├── .env                  # Environment variables
├── package.json
└── README.md
```

## License

ISC

# Weather Station Dashboard

A Node.js and Express web application for checking current weather conditions for any city.

## Features

- Search current weather by city name
- Displays location, temperature (°C), humidity (%), weather condition, wind speed (km/h), and observation timestamp
- Server-side input validation and request logging middleware
- Fetches geocoding and forecast data from the [Open-Meteo](https://open-meteo.com/) API with automatic fallback to [wttr.in](https://wttr.in/)
- No API key required

## Tech Stack

- **Backend:** Node.js, Express (`^5.3.0`)
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **APIs:** Open-Meteo Geocoding & Forecast API, wttr.in (fallback)

## Project Structure

```text
.
├── public/
│   ├── index.html
│   └── style.css
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended for built-in `fetch` and `AbortSignal.timeout`)

### Installation & Running

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the server:

   ```bash
   npm start
   ```

3. Open your browser at `http://localhost:3000` (or the port configured via the `PORT` environment variable).

## API Endpoints

- `GET /` — Serves the Weather Station Dashboard (`public/index.html`)
- `POST /weather` — Accepts a `location` field (2–100 characters; letters, spaces, commas, dots, and hyphens) and returns current weather JSON (`city`, `temperature`, `humidity`, `condition`, `windSpeed`, `updated`)

## License

ISC

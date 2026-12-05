const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Built-in middleware for parsing form data, JSON, and serving static files
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Custom middleware to log incoming requests
function requestLogger(req, res, next) {
  const time = new Date().toLocaleTimeString();
  console.log(`[${time}] ${req.method} ${req.url}`);
  next();
}

app.use(requestLogger);

// Helper function to convert Open-Meteo weather codes into readable text
function getWeatherCondition(code) {
  if (code === 0) return 'Clear sky';
  if ([1, 2, 3].includes(code)) return 'Partly cloudy';
  if ([45, 48].includes(code)) return 'Foggy';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Rainy';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snowy';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Unknown condition';
}

// Home route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Form processing route with server-side validation
app.post('/weather', async (req, res, next) => {
  try {
    const location = (req.body.location || '').trim();

    // Server-side validation
    if (!location) {
      return res.status(400).json({
        error: 'City name is required.'
      });
    }

    if (location.length < 2 || location.length > 100) {
      return res.status(400).json({
        error: 'City name must be between 2 and 100 characters.'
      });
    }

    if (!/^[a-zA-Z\s,.-]+$/.test(location)) {
      return res.status(400).json({
        error: 'City name can only contain letters, spaces, commas, dots, and hyphens.'
      });
    }

    // Step 1: Get coordinates for the city from Open-Meteo Geocoding API
    const geoURL =
      'https://geocoding-api.open-meteo.com/v1/search?name=' +
      encodeURIComponent(location) +
      '&count=1&language=en&format=json';

    const geoResponse = await fetch(geoURL, {
      headers: { 'User-Agent': 'WeatherStationApp/1.0' },
      signal: AbortSignal.timeout(4000)
    });
    if (!geoResponse.ok) {
      return res.status(502).json({
        error: 'Location search failed. Please try again.'
      });
    }

    const geoData = await geoResponse.json();
    if (!geoData.results || geoData.results.length === 0) {
      return res.status(404).json({
        error: 'City not found. Please try another name.'
      });
    }

    const place = geoData.results[0];

    // Step 2: Get current weather for the coordinates
    const weatherURL =
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}` +
      `&longitude=${place.longitude}` +
      '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
      '&timezone=auto';

    const weatherResponse = await fetch(weatherURL, {
      headers: { 'User-Agent': 'WeatherStationApp/1.0' },
      signal: AbortSignal.timeout(4000)
    });

    if (weatherResponse.ok) {
      const weatherData = await weatherResponse.json();
      const current = weatherData.current;

      return res.status(200).json({
        city: place.name + (place.country ? ', ' + place.country : ''),
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        condition: getWeatherCondition(current.weather_code),
        windSpeed: current.wind_speed_10m,
        updated: `${current.time.replace('T', ' ')} (${weatherData.timezone})`
      });
    }

    // Fallback to wttr.in if Open-Meteo is rate-limited on cloud hosting
    const wttrURL = `https://wttr.in/${encodeURIComponent(place.name)}?format=j1`;
    const wttrResponse = await fetch(wttrURL, {
      headers: { 'User-Agent': 'WeatherStationApp/1.0' },
      signal: AbortSignal.timeout(5000)
    });

    if (!wttrResponse.ok) {
      return res.status(502).json({
        error: 'Weather service is busy right now. Please try again in a moment.'
      });
    }

    const wttrData = await wttrResponse.json();
    const current = wttrData.current_condition[0];

    return res.status(200).json({
      city: place.name + (place.country ? ', ' + place.country : ''),
      temperature: Number(current.temp_C),
      humidity: Number(current.humidity),
      condition: current.weatherDesc[0].value,
      windSpeed: Number(current.windspeedKmph),
      updated: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' (IST)'
    });
  } catch (error) {
    next(error);
  }
});

// 404 Not Found middleware
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found.'
  });
});

// Global error-handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({
    error: 'Unable to fetch weather right now. Please try again in a moment.'
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

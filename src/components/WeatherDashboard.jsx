import React, { useState } from 'react'

const WeatherDashboard = () => {
    const [city, setCity] = useState('');
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchWeather = async (e) => {
        e.preventDefault();
        if (!city.trim()) return;

        setLoading(true);
        setError('');
        setWeather(null);
        try {
            const geoRes = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en`
            );
            const geoData = await geoRes.json();

            if (!geoData.results || geoData.results.length === 0) {
                throw new Error('City not found');
            }

            const { latitude, longitude, name, country } = geoData.results[0];

            //current weather
            const weatherRes = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`
            );
            const weatherData = await weatherRes.json();
            const temp = weatherData.current.temperature_2m;
            const code = weatherData.current.weather_code;

            const descriptions = {
                0: 'Clear sky',
                1: 'Mainly clear',
                2: 'Partly cloudy',
                3: 'Overcast',
                45: 'Fog',
                48: 'Depositing rime fog',
                51: 'Light drizzle',
                53: 'Moderate drizzle',
                55: 'Dense drizzle',
                61: 'Slight rain',
                63: 'Moderate rain',
                65: 'Heavy rain',
                71: 'Slight snow',
                73: 'Moderate snow',
                75: 'Heavy snow',
                80: 'Slight rain showers',
                81: 'Moderate rain showers',
                82: 'Violent rain showers',
                95: 'Thunderstorm',
            };

            const condition = descriptions[code] || 'Unknown';

            setWeather({
                city: `${name}, ${country}`,
                temperature: temp,
                condition,
            });
            } catch (err) {
                setError(err.message || 'Failed to fetch weather data');
            } finally {
                setLoading(false);
            }
        };

        return (
            <div className="App">
                <header className="App-header">
                    <h1>Weather App</h1>
                    <form onSubmit={fetchWeather}>
                    <input
                        type="text"
                        placeholder="Enter city name"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Loading...' : 'Get Weather'}
                    </button>
                    </form>

                    {error && <p className="error">{error}</p>}

                    {weather && (
                    <div className="weather-result">
                        <h2>{weather.city}</h2>
                        <p>Temperature: {weather.temperature} °C</p>
                        <p>Condition: {weather.condition}</p>
                    </div>
                    )}
                </header>
            </div>
        );
    }

export default WeatherDashboard;
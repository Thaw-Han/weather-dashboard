/*
import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
*/
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [unit, setUnit] = useState(localStorage.getItem('unit') || 'metric')
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('darkMode') === 'true'
  )

const getDailyForecast = (forecastList) => {
  const dailyMap = {}

  forecastList.forEach((item) => {
    const date = item.dt_txt.split(' ')[0]

    if (!dailyMap[date]) {
      dailyMap[date] = {
        dt: item.dt,
        dt_txt: item.dt_txt,
        temp_min: item.main.temp_min,
        temp_max: item.main.temp_max,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
      }
    } else {
      dailyMap[date].temp_min = Math.min(dailyMap[date].temp_min, item.main.temp_min)
      dailyMap[date].temp_max = Math.max(dailyMap[date].temp_max, item.main.temp_max)
    }
  })

  return Object.values(dailyMap).slice(0, 5)
}

  const fetchWeatherData = async (searchCity, selectedUnit = unit) => {
    if (!searchCity.trim()) {
      setError('Please enter a city name.')
      setWeather(null)
      setForecast([])
      return
    }

    try {
      setLoading(true)
      setError('')

      const apiKey = import.meta.env.VITE_WEATHER_API_KEY

      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&appid=${apiKey}&units=${selectedUnit}`
      )
      const weatherData = await weatherResponse.json()

      if (!weatherResponse.ok) {
        throw new Error(weatherData.message || 'Something went wrong.')
      }

      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${searchCity}&appid=${apiKey}&units=${selectedUnit}`
      )
      const forecastData = await forecastResponse.json()

      if (!forecastResponse.ok) {
        throw new Error(forecastData.message || 'Forecast request failed.')
      }

      setWeather(weatherData)
      setForecast(getDailyForecast(forecastData.list))
      localStorage.setItem('lastCity', searchCity)
    } catch (err) {
      setError(err.message)
      setWeather(null)
      setForecast([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (event) => {
    event.preventDefault()
    fetchWeatherData(city, unit)
  }

  const handleUnitToggle = () => {
    const newUnit = unit === 'metric' ? 'imperial' : 'metric'
    setUnit(newUnit)
    localStorage.setItem('unit', newUnit)

    const savedCity = city || localStorage.getItem('lastCity')
    if (savedCity) {
      fetchWeatherData(savedCity, newUnit)
    }
  }

  const handleDarkModeToggle = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    localStorage.setItem('darkMode', newDarkMode)
  }

  useEffect(() => {
    const lastCity = localStorage.getItem('lastCity')
    if (lastCity) {
      setCity(lastCity)
      fetchWeatherData(lastCity, unit)
    }
  }, [])

  return (
    <div className={darkMode ? 'app dark' : 'app'}>
      <h1>Weather Dashboard</h1>
      <p>Search for a city to view current weather and forecast.</p>

      <div className="button-row">
        <button className="toggle-button" onClick={handleUnitToggle}>
          Switch to {unit === 'metric' ? '°F' : '°C'}
        </button>

        <button className="toggle-button" onClick={handleDarkModeToggle}>
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Enter a city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button type="submit" disabled={loading}>
        {loading ? 'Loading...' : 'Search'}
        </button>
      </form>

      {loading && <p className="loading-text">Loading weather...</p>}
      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-card">
          <h2>{weather.name}</h2>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <p>
            Temperature: {weather.main.temp}°{unit === 'metric' ? 'C' : 'F'}
          </p>
          <p>Humidity: {weather.main.humidity}%</p>
          <p>Wind Speed: {weather.wind.speed} {unit === 'metric' ? 'm/s' : 'mph'}</p>
          <p>Condition: {weather.weather[0].description}</p>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="forecast-section">
          <h2>5-Day Forecast</h2>
          <div className="forecast-grid">
            {forecast.map((day) => (
              <div key={day.dt} className="forecast-card">
              <h3>
                {new Date(day.dt_txt).toLocaleDateString('en-US', {
                  weekday: 'short',
                })}
              </h3>
              <img
                src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                alt={day.description}
              />
              <p>
                {Math.round(day.temp_max)}°{unit === 'metric' ? 'C' : 'F'} /{' '}
                {Math.round(day.temp_min)}°{unit === 'metric' ? 'C' : 'F'}
              </p>
              <p>{day.description}</p>
            </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
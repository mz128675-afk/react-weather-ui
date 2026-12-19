import { useEffect, useMemo, useState } from 'react'
import { CITIES, SNAPSHOT_LABEL } from './sampleWeather.js'
import {
  SORT_OPTIONS,
  availableConditions,
  conditionIcon,
  filterCities,
  formatAverage,
  formatTemp,
  formatWind,
  rangeBar,
  sanitiseFavourites,
  sanitiseSelectedId,
  sanitiseUnit,
  sortCities,
  uvLabel,
  weatherStats,
} from './weatherLogic.js'

const STORAGE_KEYS = {
  unit: 'react-weather-ui:unit',
  favourites: 'react-weather-ui:favourites',
  selected: 'react-weather-ui:selected',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full/blocked — the UI still works for this visit.
  }
}

export default function App() {
  const [unit, setUnit] = useState(() => sanitiseUnit(load(STORAGE_KEYS.unit, 'C')))
  const [favourites, setFavourites] = useState(() =>
    sanitiseFavourites(load(STORAGE_KEYS.favourites, []), CITIES),
  )
  const [selectedId, setSelectedId] = useState(() =>
    sanitiseSelectedId(load(STORAGE_KEYS.selected, 'gujrat'), CITIES),
  )
  const [query, setQuery] = useState('')
  const [condition, setCondition] = useState('All')
  const [sortBy, setSortBy] = useState('name')
  const [favouritesOnly, setFavouritesOnly] = useState(false)

  useEffect(() => save(STORAGE_KEYS.unit, unit), [unit])
  useEffect(() => save(STORAGE_KEYS.favourites, favourites), [favourites])
  useEffect(() => save(STORAGE_KEYS.selected, selectedId), [selectedId])

  const conditions = useMemo(() => availableConditions(CITIES), [])
  const stats = useMemo(() => weatherStats(CITIES), [])
  const visibleCities = useMemo(
    () => sortCities(filterCities(CITIES, { query, condition, favouritesOnly, favourites }), sortBy),
    [query, condition, favouritesOnly, favourites, sortBy],
  )
  const selected = CITIES.find((city) => city.id === selectedId) || CITIES[0]
  const today = selected.daily[0]

  function toggleFavourite(id) {
    setFavourites((current) =>
      current.includes(id) ? current.filter((fav) => fav !== id) : [...current, id],
    )
  }

  function clearFilters() {
    setQuery('')
    setCondition('All')
    setFavouritesOnly(false)
  }

  const metrics = [
    { label: 'Feels like', value: formatTemp(selected.feelsLikeC, unit) },
    { label: 'Humidity', value: `${selected.humidity}%` },
    { label: 'Wind', value: `${formatWind(selected.windKph, unit)} ${selected.windDirection}` },
    { label: 'Pressure', value: `${selected.pressureHpa} hPa` },
    { label: 'Visibility', value: `${selected.visibilityKm} km` },
    { label: 'UV index', value: `${selected.uvIndex} (${uvLabel(selected.uvIndex)})` },
    { label: 'Sunrise', value: selected.sunrise },
    { label: 'Sunset', value: selected.sunset },
  ]

  return (
    <div className="page">
      <header className="hero">
        <div>
          <h1>⛅ React Weather UI</h1>
          <p className="subtitle">
            Weather cards for 8 Pakistani cities — {SNAPSHOT_LABEL.toLowerCase()}.
          </p>
        </div>
        <div className="unit-toggle" role="group" aria-label="Temperature unit">
          {['C', 'F'].map((option) => (
            <button
              key={option}
              type="button"
              className={unit === option ? 'unit-btn active' : 'unit-btn'}
              aria-pressed={unit === option}
              onClick={() => setUnit(option)}
            >
              °{option}
            </button>
          ))}
        </div>
      </header>

      <p className="sample-note">
        <strong>Sample data:</strong> this UI uses fixed sample weather, not a live forecast. No API is
        called — live data will be added after learning REST APIs.
      </p>

      <section className="stats" aria-label="Summary across all cities">
        <div className="stat-card">
          <span className="stat-value">{stats.count}</span>
          <span className="stat-label">Cities</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">
            {stats.hottest.name} {formatTemp(stats.hottest.tempC, unit)}
          </span>
          <span className="stat-label">Hottest</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">
            {stats.coldest.name} {formatTemp(stats.coldest.tempC, unit)}
          </span>
          <span className="stat-label">Coldest</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{formatAverage(stats.averageC, unit)}</span>
          <span className="stat-label">Average</span>
        </div>
      </section>

      <section className="detail" aria-label={`Weather detail for ${selected.name}`}>
        <div className="detail-main">
          <div>
            <h2>
              {selected.name} <span className="region">{selected.region}</span>
            </h2>
            <p className="detail-condition">
              {conditionIcon(selected.condition)} {selected.condition}
            </p>
            <p className="detail-range">
              H {formatTemp(today.maxC, unit)} · L {formatTemp(today.minC, unit)} · Rain chance{' '}
              {today.rainChance}%
            </p>
          </div>
          <div className="detail-temp">{formatTemp(selected.tempC, unit)}</div>
        </div>

        <div className="metrics">
          {metrics.map((metric) => (
            <div className="metric" key={metric.label}>
              <span className="metric-label">{metric.label}</span>
              <span className="metric-value">{metric.value}</span>
            </div>
          ))}
        </div>

        <h3>Hourly forecast</h3>
        <div className="hourly">
          {selected.hourly.map((hour) => (
            <div className="hour" key={hour.time}>
              <span className="hour-time">{hour.time}</span>
              <span className="hour-icon" aria-label={hour.condition} title={hour.condition}>
                {conditionIcon(hour.condition)}
              </span>
              <span className="hour-temp">{formatTemp(hour.tempC, unit)}</span>
              <span className="hour-rain">💧 {hour.rainChance}%</span>
            </div>
          ))}
        </div>

        <h3>7-day forecast</h3>
        <ul className="daily">
          {selected.daily.map((day) => {
            const bar = rangeBar(day, selected.daily)
            return (
              <li className="day" key={day.day}>
                <span className="day-name">{day.day}</span>
                <span className="day-icon" aria-label={day.condition} title={day.condition}>
                  {conditionIcon(day.condition)}
                </span>
                <span className="day-rain">💧 {day.rainChance}%</span>
                <span className="day-min">{formatTemp(day.minC, unit)}</span>
                <span className="range-track" aria-hidden="true">
                  <span
                    className="range-fill"
                    style={{ left: `${bar.leftPercent}%`, width: `${bar.widthPercent}%` }}
                  />
                </span>
                <span className="day-max">{formatTemp(day.maxC, unit)}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="controls" aria-label="Find a city">
        <label className="search">
          <span className="visually-hidden">Search cities</span>
          <input
            type="search"
            placeholder="Search city or region…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="sort">
          Sort
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="fav-only">
          <input
            type="checkbox"
            checked={favouritesOnly}
            onChange={(event) => setFavouritesOnly(event.target.checked)}
          />
          ★ Favourites only
        </label>
      </section>

      <div className="chips" role="group" aria-label="Filter by condition">
        {['All', ...conditions].map((option) => (
          <button
            key={option}
            type="button"
            className={condition === option ? 'chip active' : 'chip'}
            aria-pressed={condition === option}
            onClick={() => setCondition(option)}
          >
            {option === 'All' ? 'All' : `${conditionIcon(option)} ${option}`}
          </button>
        ))}
      </div>

      <p className="showing" aria-live="polite">
        Showing {visibleCities.length} of {CITIES.length} cities
      </p>

      {visibleCities.length === 0 ? (
        <div className="empty">
          <p>No cities match your search and filters.</p>
          <button type="button" className="clear-btn" onClick={clearFilters}>
            Clear search &amp; filters
          </button>
        </div>
      ) : (
        <section className="city-grid" aria-label="Cities">
          {visibleCities.map((city) => {
            const isFavourite = favourites.includes(city.id)
            const cityToday = city.daily[0]
            return (
              <article
                key={city.id}
                className={city.id === selectedId ? 'city-card selected' : 'city-card'}
              >
                <button
                  type="button"
                  className="city-main"
                  onClick={() => setSelectedId(city.id)}
                  aria-pressed={city.id === selectedId}
                >
                  <span className="city-name">
                    {city.name} <span className="region">{city.region}</span>
                  </span>
                  <span className="city-condition">
                    {conditionIcon(city.condition)} {city.condition}
                  </span>
                  <span className="city-temp">{formatTemp(city.tempC, unit)}</span>
                  <span className="city-meta">
                    H {formatTemp(cityToday.maxC, unit)} · L {formatTemp(cityToday.minC, unit)}
                  </span>
                  <span className="city-meta">
                    💧 {city.humidity}% · 💨 {formatWind(city.windKph, unit)}
                  </span>
                </button>
                <button
                  type="button"
                  className={isFavourite ? 'star active' : 'star'}
                  aria-label={isFavourite ? `Remove ${city.name} from favourites` : `Add ${city.name} to favourites`}
                  aria-pressed={isFavourite}
                  onClick={() => toggleFavourite(city.id)}
                >
                  {isFavourite ? '★' : '☆'}
                </button>
              </article>
            )
          })}
        </section>
      )}

      <footer className="footer">
        Built by Mirza Zubair with React 19 + Vite. Sample data only — no live weather API yet.
      </footer>
    </div>
  )
}

// Pure weather-UI logic — no React, no DOM — so it can be unit-tested with Node.
// All stored temperatures are Celsius; conversion happens only for display.

export const CONDITION_ICONS = {
  Sunny: '☀️',
  Clear: '🌙',
  'Partly Cloudy': '⛅',
  Cloudy: '☁️',
  Haze: '🌫️',
  'Light Rain': '🌦️',
  Rain: '🌧️',
  'Light Snow': '🌨️',
}

export function conditionIcon(condition) {
  return CONDITION_ICONS[condition] || '🌡️'
}

export function celsiusToFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32
}

/** Whole-degree temperature with unit, e.g. formatTemp(18, 'C') -> "18°C". */
export function formatTemp(celsius, unit) {
  const value = unit === 'F' ? celsiusToFahrenheit(celsius) : celsius
  return `${Math.round(value)}°${unit}`
}

/** One-decimal average temperature, e.g. formatAverage(18.375, 'C') -> "18.4°C". */
export function formatAverage(celsius, unit) {
  const value = unit === 'F' ? celsiusToFahrenheit(celsius) : celsius
  return `${value.toFixed(1)}°${unit}`
}

/** Wind follows the temperature unit: km/h with °C, mph with °F. */
export function formatWind(kph, unit) {
  if (unit === 'F') return `${Math.round(kph * 0.621371)} mph`
  return `${kph} km/h`
}

export function uvLabel(uvIndex) {
  if (uvIndex <= 2) return 'Low'
  if (uvIndex <= 5) return 'Moderate'
  if (uvIndex <= 7) return 'High'
  if (uvIndex <= 10) return 'Very High'
  return 'Extreme'
}

/** Distinct current conditions, in a fixed display order for the filter chips. */
export function availableConditions(cities) {
  const order = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Haze', 'Light Rain', 'Rain', 'Light Snow', 'Clear']
  const present = new Set(cities.map((city) => city.condition))
  return order.filter((condition) => present.has(condition))
}

export function filterCities(cities, { query = '', condition = 'All', favouritesOnly = false, favourites = [] } = {}) {
  const q = query.trim().toLowerCase()
  return cities.filter((city) => {
    if (q && !`${city.name} ${city.region}`.toLowerCase().includes(q)) return false
    if (condition !== 'All' && city.condition !== condition) return false
    if (favouritesOnly && !favourites.includes(city.id)) return false
    return true
  })
}

export const SORT_OPTIONS = [
  { value: 'name', label: 'Name A–Z' },
  { value: 'hottest', label: 'Hottest first' },
  { value: 'coldest', label: 'Coldest first' },
]

/** Returns a new sorted array; the input is never mutated. */
export function sortCities(cities, sortBy) {
  const sorted = [...cities]
  if (sortBy === 'hottest') sorted.sort((a, b) => b.tempC - a.tempC || a.name.localeCompare(b.name))
  else if (sortBy === 'coldest') sorted.sort((a, b) => a.tempC - b.tempC || a.name.localeCompare(b.name))
  else sorted.sort((a, b) => a.name.localeCompare(b.name))
  return sorted
}

export function weatherStats(cities) {
  if (cities.length === 0) return { count: 0, hottest: null, coldest: null, averageC: null }
  const hottest = cities.reduce((best, city) => (city.tempC > best.tempC ? city : best), cities[0])
  const coldest = cities.reduce((best, city) => (city.tempC < best.tempC ? city : best), cities[0])
  const averageC = cities.reduce((sum, city) => sum + city.tempC, 0) / cities.length
  return { count: cities.length, hottest, coldest, averageC }
}

/** Keep only known city ids, de-duplicated — safe against hand-edited localStorage. */
export function sanitiseFavourites(value, cities) {
  if (!Array.isArray(value)) return []
  const known = new Set(cities.map((city) => city.id))
  return [...new Set(value.filter((id) => known.has(id)))]
}

export function sanitiseUnit(value) {
  return value === 'F' ? 'F' : 'C'
}

export function sanitiseSelectedId(value, cities) {
  return cities.some((city) => city.id === value) ? value : cities[0].id
}

/**
 * Position of one day's min–max range inside the whole week's range,
 * as percentages for the temperature range bar.
 */
export function rangeBar(day, daily) {
  const weekMin = Math.min(...daily.map((d) => d.minC))
  const weekMax = Math.max(...daily.map((d) => d.maxC))
  const span = weekMax - weekMin || 1
  return {
    leftPercent: ((day.minC - weekMin) / span) * 100,
    widthPercent: Math.max(((day.maxC - day.minC) / span) * 100, 4),
  }
}

// Logic + sample-data tests for the React Weather UI. Run: node test_weather.mjs
import { CITIES } from './src/sampleWeather.js'
import {
  CONDITION_ICONS,
  availableConditions,
  celsiusToFahrenheit,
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
} from './src/weatherLogic.js'

let passed = 0
let failed = 0

function check(name, condition) {
  if (condition) {
    passed += 1
  } else {
    failed += 1
    console.log(`FAIL: ${name}`)
  }
}

function eq(name, actual, expected) {
  check(`${name} (got ${JSON.stringify(actual)}, want ${JSON.stringify(expected)})`, actual === expected)
}

const ids = (cities) => cities.map((city) => city.id).join(',')

// --- Temperature conversion ---
eq('0°C = 32°F', celsiusToFahrenheit(0), 32)
eq('100°C = 212°F', celsiusToFahrenheit(100), 212)
eq('-40°C = -40°F', celsiusToFahrenheit(-40), -40)
eq('formatTemp C', formatTemp(18, 'C'), '18°C')
eq('formatTemp F', formatTemp(18, 'F'), '64°F')
eq('formatTemp Karachi F', formatTemp(28, 'F'), '82°F')
eq('formatTemp Murree F', formatTemp(7, 'F'), '45°F')
eq('formatTemp negative', formatTemp(-1, 'C'), '-1°C')
eq('formatAverage C', formatAverage(18.375, 'C'), '18.4°C')
eq('formatAverage F', formatAverage(18.375, 'F'), '65.1°F')

// --- Wind + UV ---
eq('wind km/h', formatWind(18, 'C'), '18 km/h')
eq('wind mph', formatWind(18, 'F'), '11 mph')
eq('wind mph small', formatWind(8, 'F'), '5 mph')
eq('UV 2 Low', uvLabel(2), 'Low')
eq('UV 3 Moderate', uvLabel(3), 'Moderate')
eq('UV 5 Moderate', uvLabel(5), 'Moderate')
eq('UV 6 High', uvLabel(6), 'High')
eq('UV 8 Very High', uvLabel(8), 'Very High')
eq('UV 11 Extreme', uvLabel(11), 'Extreme')

// --- Icons ---
eq('Sunny icon', conditionIcon('Sunny'), '☀️')
eq('Haze icon', conditionIcon('Haze'), '🌫️')
eq('unknown condition icon', conditionIcon('Volcano'), '🌡️')

// --- Sample data integrity ---
eq('8 cities', CITIES.length, 8)
eq('unique ids', new Set(CITIES.map((c) => c.id)).size, 8)
eq('unique names', new Set(CITIES.map((c) => c.name)).size, 8)
eq('first city is Gujrat (default selection)', CITIES[0].id, 'gujrat')
for (const city of CITIES) {
  check(`${city.name}: known condition`, city.condition in CONDITION_ICONS)
  check(`${city.name}: plausible temp`, city.tempC >= -10 && city.tempC <= 45)
  check(`${city.name}: humidity 0-100`, city.humidity >= 0 && city.humidity <= 100)
  check(`${city.name}: wind positive`, city.windKph > 0)
  check(`${city.name}: 8 hourly rows`, city.hourly.length === 8)
  check(`${city.name}: 7 daily rows`, city.daily.length === 7)
  check(`${city.name}: today is first daily row`, city.daily[0].day === 'Today')
  check(
    `${city.name}: hourly rows valid`,
    city.hourly.every(
      (h) => h.condition in CONDITION_ICONS && h.rainChance >= 0 && h.rainChance <= 100,
    ),
  )
  check(
    `${city.name}: daily min <= max and rain 0-100`,
    city.daily.every(
      (d) => d.minC <= d.maxC && d.rainChance >= 0 && d.rainChance <= 100 && d.condition in CONDITION_ICONS,
    ),
  )
  check(
    `${city.name}: current temp inside today's range`,
    city.tempC >= city.daily[0].minC && city.tempC <= city.daily[0].maxC,
  )
}

// --- Stats (recomputed from the sample data: 18+20+28+16+19+22+17+7 = 147) ---
const stats = weatherStats(CITIES)
eq('stats count', stats.count, 8)
eq('hottest is Karachi', stats.hottest.id, 'karachi')
eq('hottest temp', stats.hottest.tempC, 28)
eq('coldest is Murree', stats.coldest.id, 'murree')
eq('coldest temp', stats.coldest.tempC, 7)
eq('average 147/8', stats.averageC, 18.375)
eq('empty stats', weatherStats([]).count, 0)
eq('empty stats hottest null', weatherStats([]).hottest, null)

// --- Conditions present ---
eq('available conditions', availableConditions(CITIES).join(','), 'Sunny,Partly Cloudy,Cloudy,Haze')
eq('Sunny cities count', CITIES.filter((c) => c.condition === 'Sunny').length, 5)

// --- Filtering ---
eq('search guj', ids(filterCities(CITIES, { query: 'guj' })), 'gujrat')
eq('search is case-insensitive', ids(filterCities(CITIES, { query: 'KARACHI' })), 'karachi')
eq('search region sindh', ids(filterCities(CITIES, { query: 'sindh' })), 'karachi')
eq('search punjab count', filterCities(CITIES, { query: 'punjab' }).length, 5)
eq('search no match', filterCities(CITIES, { query: 'paris' }).length, 0)
eq('condition Sunny count', filterCities(CITIES, { condition: 'Sunny' }).length, 5)
eq('condition Haze', ids(filterCities(CITIES, { condition: 'Haze' })), 'lahore')
eq('condition All', filterCities(CITIES, { condition: 'All' }).length, 8)
eq(
  'favourites only',
  ids(filterCities(CITIES, { favouritesOnly: true, favourites: ['murree', 'gujrat'] })),
  'gujrat,murree',
)
eq('favourites only, none starred', filterCities(CITIES, { favouritesOnly: true, favourites: [] }).length, 0)
eq(
  'search + condition combined',
  ids(filterCities(CITIES, { query: 'punjab', condition: 'Cloudy' })),
  'murree',
)
eq('no filters returns all', filterCities(CITIES).length, 8)

// --- Sorting ---
eq(
  'sort name A-Z',
  ids(sortCities(CITIES, 'name')),
  'faisalabad,gujrat,islamabad,karachi,lahore,multan,murree,peshawar',
)
eq(
  'sort hottest first',
  ids(sortCities(CITIES, 'hottest')),
  'karachi,multan,lahore,faisalabad,gujrat,peshawar,islamabad,murree',
)
eq(
  'sort coldest first',
  ids(sortCities(CITIES, 'coldest')),
  'murree,islamabad,peshawar,gujrat,faisalabad,lahore,multan,karachi',
)
const beforeSort = ids(CITIES)
sortCities(CITIES, 'hottest')
eq('sort does not mutate input', ids(CITIES), beforeSort)

// --- Sanitising saved state ---
eq('sanitise favourites drops unknown', sanitiseFavourites(['gujrat', 'paris'], CITIES).join(','), 'gujrat')
eq('sanitise favourites dedupes', sanitiseFavourites(['gujrat', 'gujrat'], CITIES).length, 1)
eq('sanitise favourites non-array', sanitiseFavourites('gujrat', CITIES).length, 0)
eq('sanitise unit F', sanitiseUnit('F'), 'F')
eq('sanitise unit junk', sanitiseUnit('kelvin'), 'C')
eq('sanitise selected known', sanitiseSelectedId('murree', CITIES), 'murree')
eq('sanitise selected junk falls back to first', sanitiseSelectedId('paris', CITIES), 'gujrat')

// --- Range bar (Gujrat week: min 5, max 19, span 14; Today 7-19) ---
const gujrat = CITIES[0]
const todayBar = rangeBar(gujrat.daily[0], gujrat.daily)
check('range bar left', Math.abs(todayBar.leftPercent - (2 / 14) * 100) < 0.001)
check('range bar width', Math.abs(todayBar.widthPercent - (12 / 14) * 100) < 0.001)
const flatBar = rangeBar({ minC: 10, maxC: 10 }, [{ minC: 10, maxC: 10 }])
check('range bar flat week does not divide by zero', flatBar.widthPercent >= 4 && flatBar.leftPercent === 0)

console.log(`\n${passed}/${passed + failed} checks passed`)
if (failed > 0) process.exit(1)

# React Weather UI

A weather dashboard UI for 8 Pakistani cities, built with **React 19 + Vite** by Mirza Zubair.

> **Sample data only.** This project uses fixed sample weather (a winter-afternoon snapshot) — it does **not** call any live weather API. Live data will be added after learning REST APIs, so the UI, state handling and data shape are ready for a real API later.

## Features

- **8 cities** — Gujrat, Lahore, Karachi, Islamabad, Faisalabad, Multan, Peshawar and Murree
- **City detail panel** — current temperature, condition, feels-like, humidity, wind (with direction), pressure, visibility, UV index, sunrise and sunset
- **Hourly forecast** — 8 hours with condition icons and rain chance
- **7-day forecast** — daily min/max with a temperature range bar, condition and rain chance
- **Search** cities by name or region, with a friendly empty state
- **Filter by condition** — Sunny, Partly Cloudy, Cloudy, Haze
- **Sort** by name A–Z, hottest first or coldest first
- **°C / °F toggle** — converts every temperature and switches wind between km/h and mph
- **Favourite cities** — star a city and filter to favourites only
- **Summary stats** — hottest city, coldest city and average temperature across all 8 cities
- Unit, favourites and the selected city are **saved in localStorage** and restored on refresh (saved values are validated before use)
- Responsive layout, keyboard-friendly controls, reduced-motion support

## Tech used

- React 19 (hooks: `useState`, `useMemo`, `useEffect`)
- Vite
- Plain CSS (no framework)
- Sample data in `src/sampleWeather.js`; pure logic in `src/weatherLogic.js`

## How to run

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

Production build:

```bash
npm run build
```

## Tests

```bash
npm test
```

Runs `test_weather.mjs` — 142 checks covering temperature/wind conversion, UV labels, sample-data integrity for all 8 cities, stats, search/filter/sort, saved-state validation and the 7-day range-bar maths.

## Project structure

```
src/
  App.jsx            UI components and state
  sampleWeather.js   fixed sample data for the 8 cities
  weatherLogic.js    pure functions (conversion, filter, sort, stats…)
  index.css          styling
  main.jsx           React entry point
test_weather.mjs     logic + data tests
```

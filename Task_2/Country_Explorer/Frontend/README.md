# Atlas World — Country Explorer

A responsive country intelligence dashboard built with React and Vite. Browse countries, search by name or capital, filter by region, compare global context, save favourites, and open detailed country profiles.

## Features

- Live country data from the public [REST Countries API](https://restcountries.com/)
- Search by country, official name, capital, region, or ISO code
- Region filters and sorting by name, population, or area
- Country profile modal with population, area, density, currencies, languages, time zones, calling codes, borders, and map link
- Save favourite countries in local storage
- World statistics and regional distribution chart
- Dark/light theme, responsive layout, loading and error states
- Frontend-only — no backend, API key, or environment variables required

## Run locally

```bash
cd Frontend
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## API

The app fetches country data directly from:

`https://restcountries.com/v3.1/all?fields=name,cca3,cca2,capital,region,subregion,population,area,flags,flag,coatOfArms,maps,languages,currencies,timezones,continents,borders,independent,landlocked,car,latlng`

No API key is necessary for the public REST Countries v3.1 endpoints used here.

## Tech stack

React · Vite · JavaScript · CSS · REST Countries API

## Project structure

```
Country_Explorer/
└── Frontend/
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        └── main.jsx
```

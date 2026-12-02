# Atlas World — Country Explorer

A responsive country intelligence dashboard built with React and Vite. Browse countries, search by name or capital, filter by region, explore global statistics, save favourites, and open detailed country profiles.

## Features

- Live country data from the authenticated [REST Countries Countries API v5](https://restcountries.com/docs/countries)
- Paginated loading of the full country directory (100 records per request on the free plan)
- Search by country, official name, capital, region, or ISO code
- Region filters and sorting by name, population, or area
- Country profile with population, area, density, currencies, languages, time zones, calling codes, borders, UN membership, and Google Maps link
- Save favourite countries in local storage
- World statistics and regional distribution visualization
- Dark/light theme, responsive layout, loading and error states
- Frontend-only — no Express server or backend required

## Run locally

1. Create an API key from your REST Countries account.
2. Copy `.env.example` to `.env` in this folder.
3. Add your key to `.env`:

```env
VITE_REST_COUNTRIES_API_KEY=your_new_api_key
```

4. In your REST Countries API key settings, add the hostnames that will run this frontend to its allowed browser origins (for example `localhost` for development and your deployed hostname).
5. Start the app:

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

## API integration

The app calls `https://api.restcountries.com/countries/v5` directly from the browser using an `Authorization: Bearer` header. It requests 100 records at a time using `limit` and `offset`, and continues while `data.meta.more` is true. The app reads the `data.objects` array and normalizes v5 fields for its React components.

**Important:** Vite embeds `VITE_*` variables in the browser bundle. This frontend-only design does not keep the API key secret. Restrict the key to your app's allowed browser origins and revoke/replace any key that has been committed or exposed. Do not commit your local `.env` file.

## Tech stack

React · Vite · JavaScript · CSS · REST Countries API v5

## Project structure

```
Country_Explorer/
└── Frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        └── main.jsx
```

# Country Explorer

A simple React app for browsing countries around the world. Search for a country, filter the list by region, sort the results, and open a country to see more information.

## What you can do

- Browse country names and flags
- Search by country name, capital, or country code
- Filter countries by region
- Sort by name, population, or area
- View details such as population, area, currency, languages, and time zones
- Save countries to your favourites
- Switch between light and dark themes

Country information comes from the [REST Countries API](https://restcountries.com/).

## Run the project locally

You’ll need Node.js and an API key from REST Countries.

1. Open a terminal in the Frontend folder.
2. Install the dependencies:

   \`\`\`bash
   npm install
   \`\`\`

3. Copy the .env.example file and rename the copy to .env.
4. Add your API key to the .env file:

   \`\`\`env
   VITE_REST_COUNTRIES_API_KEY=your_api_key
   \`\`\`

5. Start the development server:

   \`\`\`bash
   npm run dev
   \`\`\`

Open the local URL shown in your terminal.

## Build for production

\`\`\`bash
npm run build
npm run preview
\`\`\`

## API key setup

The app requests data directly from the browser. Vite includes variables that start with VITE_ in the frontend build, so this API key should not be treated as a secret.

In your REST Countries API settings, allow the origins you use, such as localhost for development and your deployed website address. Do not commit your .env file or share your key publicly. If a key has been exposed, revoke it and create a new one.

## Built with

- React
- Vite
- JavaScript
- Tailwind CSS v4
- REST Countries API v5

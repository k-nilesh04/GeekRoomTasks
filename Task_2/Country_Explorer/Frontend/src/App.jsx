import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

const API = 'https://api.restcountries.com/countries/v5';
const API_KEY = import.meta.env.VITE_REST_COUNTRIES_API_KEY;
const RESPONSE_FIELDS = 'names.common,names.official,codes.alpha_2,codes.alpha_3,capitals,region,subregion,population,area.kilometers,flag.url_svg,flag.url_png,flag.emoji,links.google_maps,languages,currencies,timezones,continents,borders,landlocked,cars.driving_side,calling_codes,memberships.un';
const number = (value) => new Intl.NumberFormat('en-US').format(value || 0);
const compact = (value) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0);
const first = (value) => Array.isArray(value) ? value[0] : value;
const getLanguages = (country) => (country.languages || []).map(language => language.english_name || language.english || language.name || language.native_name).filter(Boolean);
const getCurrency = (country) => {
  const item = Object.values(country.currencies || {})[0];
  return item ? `${item.name} (${item.symbol || '—'})` : '—';
};

function Icon({ name }) {
  const paths = {
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
    arrow: <><path d="M5 12h14m-7-7 7 7-7 7"/></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-7.5a4 4 0 0 1 0 7.8M20 21v-2a4 4 0 0 0-3-3.87"/></>,
    ruler: <><path d="m21 16-5 5L3 8l5-5 13 13Z"/><path d="m7.5 7.5 2 2m1-5 2 2m1 5 2 2m1-5 2 2"/></>,
    chart: <><path d="M3 3v18h18M8 16v-5m5 5V5m5 11v-8"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/></>,
    external: <><path d="M14 3h7v7m0-7-9 9"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function normalizeCountry(country) {
  return {
    name: {
      common: country.names?.common || 'Unknown country',
      official: country.names?.official || country.names?.common || '—'
    },
    cca3: country.codes?.alpha_3 || country.codes?.alpha_2 || country.names?.common,
    cca2: country.codes?.alpha_2 || '',
    capital: (country.capitals || []).map(capital => typeof capital === 'string' ? capital : capital.name).filter(Boolean),
    region: country.region || 'Other',
    subregion: country.subregion || '',
    population: country.population || 0,
    area: country.area?.kilometers || 0,
    flags: { svg: country.flag?.url_svg, png: country.flag?.url_png },
    flagEmoji: country.flag?.emoji || '',
    maps: { googleMaps: country.links?.google_maps },
    languages: country.languages || [],
    currencies: country.currencies || {},
    timezones: country.timezones || [],
    continents: country.continents || [],
    borders: country.borders || [],
    landlocked: Boolean(country.landlocked),
    car: { side: country.cars?.driving_side || '—' },
    callingCodes: country.calling_codes || [],
    unMember: Boolean(country.memberships?.un ?? country.classification?.un_member)
  };
}

function StatCard({ label, value, note, icon }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon name={icon}/></span></div><strong>{value}</strong><small>{note}</small></article>;
}

function CountryCard({ country, onSelect }) {
  return <button className="country-card" onClick={() => onSelect(country)} type="button">
    <div className="flag-wrap"><img src={country.flags?.svg || country.flags?.png} alt={`${country.name.common} flag`} loading="lazy"/><span>{country.cca3}</span></div>
    <div className="country-card-body"><div className="country-name-row"><h3>{country.name.common}</h3><span className="card-arrow"><Icon name="arrow"/></span></div>
      <p className="official-name">{country.name.official}</p>
      <div className="country-meta"><span><Icon name="pin"/>{first(country.capital) || 'No capital'}</span><span><Icon name="users"/>{compact(country.population)}</span></div>
      <div className="card-footer"><span>{country.region || 'Other'}</span><span>{number(Math.round(country.area || 0))} km²</span></div>
    </div>
  </button>;
}

function DetailModal({ country, onClose, countries }) {
  if (!country) return null;
  const borderCountries = (country.borders || []).map(code => countries.find(item => item.cca3 === code)).filter(Boolean);
  const details = [
    ['Official name', country.name.official], ['Capital', (country.capital || []).join(', ') || '—'],
    ['Region', country.region || '—'], ['Subregion', country.subregion || '—'],
    ['Population', number(country.population)], ['Area', `${number(Math.round(country.area || 0))} km²`],
    ['Currency', getCurrency(country)], ['Languages', getLanguages(country).join(', ') || '—'],
    ['Time zones', (country.timezones || []).join(', ') || '—'], ['Calling code', country.callingCodes?.length ? country.callingCodes.map(code => `+${code}`).join(', ') : '—'],
    ['Driving side', country.car?.side || '—'], ['UN member', country.unMember ? 'Yes' : 'No']
  ];
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <button className="modal-close" onClick={onClose} aria-label="Close"><Icon name="close"/></button>
      <div className="detail-hero"><img src={country.flags?.svg || country.flags?.png} alt={`${country.name.common} flag`}/><div><span className="eyebrow">COUNTRY PROFILE · {country.cca3}</span><h2 id="detail-title">{country.name.common}</h2><p>{country.name.official}</p><span className="region-pill">{country.region || 'World'}{country.subregion ? ` / ${country.subregion}` : ''}</span></div></div>
      <div className="detail-stats"><div><span>Population</span><b>{number(country.population)}</b></div><div><span>Land area</span><b>{number(Math.round(country.area || 0))} km²</b></div><div><span>Density</span><b>{country.area ? (country.population / country.area).toFixed(1) : '—'} / km²</b></div></div>
      <h3 className="section-mini-title">Essential information</h3><div className="detail-grid">{details.map(([label, value]) => <div className="detail-item" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <div className="detail-bottom"><div><span className="detail-label">Bordering countries</span><div className="border-list">{borderCountries.length ? borderCountries.map(item => <span key={item.cca3}>{item.name.common}</span>) : <span>{country.landlocked ? 'No land borders listed' : 'No bordering countries listed'}</span>}</div></div><a href={country.maps?.googleMaps} target="_blank" rel="noreferrer">Open in Google Maps <Icon name="external"/></a></div>
    </section>
  </div>;
}

function App() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('All regions');
  const [sort, setSort] = useState('name');
  const [selected, setSelected] = useState(null);
  const [dark, setDark] = useState(() => localStorage.getItem('country-theme') !== 'light');
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('country-favorites') || '[]'));
  const [showFavorites, setShowFavorites] = useState(false);
  const searchInput = useRef(null);

  async function loadCountries() {
    setLoading(true);
    setError('');
    try {
      if (!API_KEY) {
        throw new Error('Add VITE_REST_COUNTRIES_API_KEY to Frontend/.env. See .env.example for the required variable name.');
      }

      const allRecords = [];
      let offset = 0;
      let more = true;

      while (more) {
        const url = new URL(API);
        url.searchParams.set('limit', '100');
        url.searchParams.set('offset', String(offset));
        url.searchParams.set('response_fields', RESPONSE_FIELDS);

        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${API_KEY}` }
        });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.errors?.[0]?.message || `REST Countries returned HTTP ${response.status}`);
        }

        const page = payload.data?.objects || [];
        allRecords.push(...page);
        more = Boolean(payload.data?.meta?.more);
        offset += page.length;

        if (page.length === 0) more = false;
      }

      const normalized = allRecords.map(normalizeCountry).filter(country => country.name.common);
      setCountries(normalized.sort((a, b) => a.name.common.localeCompare(b.name.common)));
    } catch (err) {
      setError(err.message || 'We could not load country data. Check your API key, allowed browser origins, and internet connection.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCountries(); }, []);
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('country-theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => { localStorage.setItem('country-favorites', JSON.stringify(favorites)); }, [favorites]);

  const regions = useMemo(() => ['All regions', ...new Set(countries.map(c => c.region).filter(Boolean).sort())], [countries]);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let items = countries.filter(c => {
      const matchesSearch = !query || [c.name.common, c.name.official, c.capital?.[0], c.region, c.cca3].some(v => String(v || '').toLowerCase().includes(query));
      return matchesSearch && (region === 'All regions' || c.region === region) && (!showFavorites || favorites.includes(c.cca3));
    });
    if (sort === 'population') items.sort((a,b) => b.population - a.population);
    else if (sort === 'area') items.sort((a,b) => (b.area || 0) - (a.area || 0));
    else items.sort((a,b) => a.name.common.localeCompare(b.name.common));
    return items;
  }, [countries, search, region, sort, showFavorites, favorites]);

  const totalPopulation = useMemo(() => countries.reduce((sum, c) => sum + (c.population || 0), 0), [countries]);
  const landArea = useMemo(() => countries.reduce((sum, c) => sum + (c.area || 0), 0), [countries]);
  const regionCounts = useMemo(() => Object.entries(countries.reduce((acc, c) => { const key = c.region || 'Other'; acc[key] = (acc[key] || 0) + 1; return acc; }, {})).sort((a,b) => b[1]-a[1]), [countries]);
  const toggleFavorite = (code) => setFavorites(old => old.includes(code) ? old.filter(item => item !== code) : [...old, code]);

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark"><Icon name="globe"/></span><span>ATLAS<span className="brand-light"> / WORLD</span></span></a><nav><a className="active" href="#explore">Explore</a><a href="#insights">Insights</a><a href="#about">About</a></nav><div className="top-actions"><span className="live-indicator"><i/> LIVE DATA</span><button className="theme-toggle" onClick={() => setDark(v => !v)} aria-label="Toggle theme"><Icon name={dark ? 'sun' : 'moon'}/></button></div></header>
    <main id="top">
      <section className="hero-section"><div className="hero-copy"><span className="eyebrow"><span className="eyebrow-line"/> THE WORLD, IN YOUR HANDS</span><h1>Explore the<br/><em>extraordinary.</em></h1><p className="hero-description">A window into every nation. Discover the people, places and details that make our world remarkable.</p><a className="hero-link" href="#explore">Start exploring <Icon name="arrow"/></a></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="globe-visual"><div className="globe-grid"/><span className="globe-dot dot-one"/><span className="globe-dot dot-two"/><span className="globe-dot dot-three"/></div><span className="orbit-label label-top">EARTH · 01</span><span className="orbit-label label-bottom">ONE CONNECTED WORLD</span></div><div className="hero-index">01 <span>/ 06 CONTINENTS</span></div></section>
      <section className="stats-section" aria-label="World at a glance"><div className="section-kicker">A WORLD OF DISCOVERY <span>— LIVE SNAPSHOT</span></div><div className="stats-grid"><StatCard label="Countries & territories" value={loading ? '—' : number(countries.length)} note="Across our planet" icon="globe"/><StatCard label="World population" value={loading ? '—' : compact(totalPopulation)} note="People and counting" icon="users"/><StatCard label="Combined land area" value={loading ? '—' : `${compact(landArea)} km²`} note="Square kilometres" icon="ruler"/><StatCard label="Regions represented" value={loading ? '—' : number(regions.length - 1)} note="Global regions" icon="chart"/></div></section>
      <section className="explore-section" id="explore"><div className="section-heading"><div><span className="eyebrow">THE COUNTRY DIRECTORY</span><h2>Find your <em>place.</em></h2></div><p>From familiar horizons to faraway corners, find the facts behind every flag.</p></div>
        <div className="toolbar"><div className="search-box"><Icon name="search"/><input ref={searchInput} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search countries, capitals, codes..." aria-label="Search countries"/><kbd>Ctrl / ⌘ K</kbd></div><div className="toolbar-filters"><select value={region} onChange={e => setRegion(e.target.value)} aria-label="Filter by region">{regions.map(item => <option key={item}>{item}</option>)}</select><select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort countries"><option value="name">Name A–Z</option><option value="population">Population ↓</option><option value="area">Area ↓</option></select><button className={showFavorites ? 'saved-filter selected' : 'saved-filter'} onClick={() => setShowFavorites(v => !v)}>♡ Saved <span>{favorites.length}</span></button></div></div>
        <div className="results-line"><span>{loading ? 'Gathering country data…' : <><b>{number(filtered.length)}</b> countries found</>}</span><span>SELECT A COUNTRY TO DISCOVER MORE ↗</span></div>
        {error && <div className="error-panel"><p>{error}</p><button onClick={loadCountries}><Icon name="refresh"/> Try again</button></div>}
        {loading && <div className="loading-grid">{Array.from({length:8},(_,i)=><div className="skeleton-card" key={i}/>)}</div>}
        {!loading && !error && filtered.length > 0 && <div className="country-grid">{filtered.map(country => <div className="country-card-wrap" key={country.cca3}><CountryCard country={country} onSelect={setSelected}/><button className={favorites.includes(country.cca3) ? 'favorite-btn is-favorite' : 'favorite-btn'} aria-label={favorites.includes(country.cca3) ? 'Remove saved country' : 'Save country'} onClick={() => toggleFavorite(country.cca3)}>♡</button></div>)}</div>}
        {!loading && !error && filtered.length === 0 && <div className="empty-state"><span>◌</span><h3>No countries found</h3><p>Try another search or clear your filters.</p><button onClick={() => {setSearch('');setRegion('All regions');setShowFavorites(false);}}>Clear filters</button></div>}
      </section>
      <section className="insights-section" id="insights"><div className="section-heading"><div><span className="eyebrow">BEYOND THE BORDERS</span><h2>World <em>perspective.</em></h2></div><p>A little context makes a very big world easier to understand.</p></div><div className="insight-layout"><article className="insight-card region-card"><div className="insight-card-head"><span>01 / REGIONAL BREAKDOWN</span><Icon name="chart"/></div><h3>Countries by region</h3><p className="insight-subtitle">A look at how our world is distributed.</p><div className="region-bars">{regionCounts.map(([name,count])=><div className="region-row" key={name}><div><span>{name}</span><b>{count}</b></div><div className="bar-track"><i style={{width:`${count / Math.max(...regionCounts.map(x=>x[1]),1)*100}%`}}/></div></div>)}</div></article><article className="insight-card fact-card"><div className="insight-card-head"><span>02 / YOUR EXPLORATION</span><Icon name="globe"/></div><div className="fact-graphic">✳</div><span className="eyebrow">A WORLD OF POSSIBILITIES</span><h3>{number(countries.length)} stories.<br/>One planet.</h3><p>Every country has a story worth discovering. Pick a flag, follow your curiosity, and see where the world takes you.</p><a href="#explore">Explore the directory <Icon name="arrow"/></a></article></div></section>
      <section className="about-strip" id="about"><div><span className="eyebrow">BUILT FOR THE CURIOUS</span><h2>The world is waiting.</h2></div><p>Country data powered by REST Countries API. Made to inspire discovery, one country at a time.</p><a href="https://restcountries.com/" target="_blank" rel="noreferrer">Explore the API <Icon name="external"/></a></section>
    </main>
    <footer><a className="brand" href="#top"><span className="brand-mark"><Icon name="globe"/></span><span>ATLAS<span className="brand-light"> / WORLD</span></span></a><span>© {new Date().getFullYear()} ATLAS WORLD · DATA FOR THE CURIOUS</span><a href="#top">BACK TO TOP ↑</a></footer>
    <DetailModal country={selected} onClose={() => setSelected(null)} countries={countries}/>
  </div>;
}

export default App;

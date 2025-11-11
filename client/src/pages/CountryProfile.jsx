import { useState, useEffect } from 'react';

export default function CountryProfile() {
  const [country, setCountry] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [countries, setCountries] = useState([]);

  const fetchCountries = async () => {
    try {
      const response = await fetch('/api/countries');
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const body = await response.json();
      setCountries(Array.isArray(body.data) ? body.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load countries.');
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountryTrends = async (selectedCountry, selectedStart, selectedEnd) => {
    if (!selectedCountry || !selectedStart || !selectedEnd) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const queryParams =
        `startYear=${encodeURIComponent(selectedStart)}` +
        `&endYear=${encodeURIComponent(selectedEnd)}`;

      const response = await fetch(
        `/api/countries/${encodeURIComponent(selectedCountry)}?${queryParams}`
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const body = await response.json();
      setTrends(Array.isArray(body.data) ? body.data : []);
    } catch (err) {
      setTrends(null);
      setError(err.message || 'Failed to load country trends.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountryTrends(country, startYear, endYear);
  }, [country, startYear, endYear]);

  const countryOptions = Array.from(
    new Set(countries.map(countryRecord => countryRecord.country))
  );

  return (
    <main className="country-profile">
      <h1 className="country-profile__title">Country Profile</h1>

      <header className="country-profile__navbar">
        <div className="country-profile__control">
          <label htmlFor="country-select">Country</label>
          <select
            id="country-select"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
          >
            <option value="">Select a country</option>
            {countryOptions.map(optionName => (
              <option key={optionName} value={optionName}>
                {optionName}
              </option>
            ))}
          </select>
        </div>

        <div className="country-profile__control">

          
          <label htmlFor="start-year-input">Start Year</label>
          <input
            id="start-year-input"
            type="number"
            value={startYear}
            placeholder="e.g. 2000"
            onChange={(event) => setStartYear(event.target.value)}
          />
        </div>

        <div className="country-profile__control">
          <label htmlFor="end-year-input">End Year</label>
          <input
            id="end-year-input"
            type="number"
            value={endYear}
            placeholder="e.g. 2022"
            onChange={(event) => setEndYear(event.target.value)}
          />
        </div>
      </header>

      <section className="country-profile__status">
        <p>
          <strong>Selected:</strong> {country || 'None'}
        </p>
        <p>
          <strong>Years:</strong> {startYear || '—'} – {endYear || '—'}
        </p>
        <p>
          <strong>Countries loaded:</strong> {countries.length}
        </p>
        {loading && <p>Loading trends…</p>}
        {error && <p role="alert">Error: {error}</p>}
      </section>
    </main>
  );
}


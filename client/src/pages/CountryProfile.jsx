import { useState, useEffect } from 'react';
import Plot from 'react-plotly.js';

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
  const hasTrendData = Array.isArray(trends) && trends.length > 0;
  const years = hasTrendData ? trends.map(point => point.year) : [];
  const co2Series = hasTrendData ? trends.map(point => point.co2 ?? null) : [];
  const co2PerCapitaSeries = hasTrendData
    ? trends.map(point => point.co2PerCapita ?? null)
    : [];
  const populationSeries = hasTrendData
    ? trends.map(point => point.population ?? null)
    : [];
  const lifeExpectancySeries = hasTrendData
    ? trends.map(point => point.lifeExpectancy ?? null)
    : [];
  const healthExpenditureSeries = hasTrendData
    ? trends.map(point => point.healthExpend ?? null)
    : [];
  const periodLabel = hasTrendData
    ? `${years[0]} – ${years[years.length - 1]}`
    : undefined;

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

      <section className="country-profile__charts">
        <article className="country-profile__card">
          <h2 className="country-profile__card-title">CO₂ Emissions Trend</h2>
          {hasTrendData ? (
            <Plot
              data={[
                {
                  x: years,
                  y: co2Series,
                  type: 'scatter',
                  mode: 'lines+markers',
                  name: 'CO₂ emissions',
                  line: { color: '#ef4444', width: 3 },
                  marker: { size: 6 }
                }
              ]}
              layout={{
                margin: { t: 40, r: 20, b: 50, l: 60 },
                title: {
                  text: `CO₂ emissions (${periodLabel ?? '—'})`,
                  font: { size: 16 }
                },
                xaxis: {
                  title: 'Year',
                  tickformat: 'd',
                  zeroline: false
                },
                yaxis: {
                  title: 'Metric tons',
                  zeroline: false,
                  rangemode: 'tozero'
                },
                paper_bgcolor: 'transparent',
                plot_bgcolor: 'transparent',
                font: { family: 'inherit' },
                height: 360
              }}
              config={{ responsive: true, displaylogo: false, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
              useResizeHandler
            />
          ) : (
            <p className="country-profile__empty">
              Select a country and year range to view CO₂ emissions.
            </p>
          )}
        </article>
      </section>
    </main>
  );
}


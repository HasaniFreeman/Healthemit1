import { useState, useEffect } from 'react';
import TrendCard from './TrendCard.jsx';
import SnapshotCard from './SnapshotCard.jsx';
import './CountryProfile.css';

export default function CountryProfile() {
  const [country, setCountry] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [countries, setCountries] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');

  const fetchCountries = async () => {
    try {
      const response = await fetch('/api/countries/names');
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const body = await response.json();
      // eslint-disable-next-line max-len
      const countryData = Array.isArray(body.data) ? body.data : Array.isArray(body) ? body.map(name => ({ country: name })) : [];
      setCountries(countryData);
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
  const selectedSnapshot = selectedYear
    ? trends?.find(point => point.year === Number(selectedYear))
    : null;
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
              <option key={`${optionName}`} value={optionName}>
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
        <TrendCard
          title="CO₂ Emissions"
          subtitle={periodLabel}
          years={years}
          series={co2Series}
          yLabel="Metric tons"
          color="#ef4444"
          loading={loading}
          error={error}
          emptyMessage="Select a country and year range to view CO₂ emissions."
        />
        <TrendCard
          title="CO₂ Per Capita"
          subtitle={periodLabel}
          years={years}
          series={co2PerCapitaSeries}
          yLabel="Metric tons per person"
          color="#f97316"
          loading={loading}
          error={error}
          emptyMessage="Select a country and year range to view CO₂ per capita trends."
        />
        <TrendCard
          title="Population"
          subtitle={periodLabel}
          years={years}
          series={populationSeries}
          yLabel="Population"
          color="#10b981"
          loading={loading}
          error={error}
          emptyMessage="Select a country and year range to view population trends."
        />
        <TrendCard
          title="Life Expectancy"
          subtitle={periodLabel}
          years={years}
          series={lifeExpectancySeries}
          yLabel="Years"
          color="#3b82f6"
          loading={loading}
          error={error}
          emptyMessage="Select a country and year range to view life expectancy trends."
        />
        <TrendCard
          title="Health Expenditure"
          subtitle={periodLabel}
          years={years}
          series={healthExpenditureSeries}
          yLabel="Health expenditure"
          color="#8b5cf6"
          loading={loading}
          error={error}
          emptyMessage="Select a country and year range to view health expenditure trends."
        />
      </section>
      <SnapshotCard
        years={years}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        snapshot={selectedSnapshot}
        hasData={hasTrendData}
      />
    </main>
  );
}


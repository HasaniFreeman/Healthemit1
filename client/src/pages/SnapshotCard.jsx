export default function SnapshotCard({
  years,
  selectedYear,
  onYearChange,
  snapshot,
  hasData
}) {
  const handleChange = (event) => {
    onYearChange(event.target.value);
  };

  return (
    <section className="country-profile__snapshot">
      <header className="country-profile__snapshot-header">
        <h2>Selected Year Snapshot</h2>
        <div className="country-profile__snapshot-picker">
          <label htmlFor="snapshot-year">Year</label>
          <select
            id="snapshot-year"
            value={selectedYear}
            onChange={handleChange}
            disabled={!hasData}
          >
            <option value="">Select a year</option>
            {years.map(year => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </header>
      {snapshot ? (
        <div className="country-profile__snapshot-grid">
          <div className="country-profile__snapshot-item">
            <span className="label">CO₂ emissions</span>
            <strong className="value">{snapshot.co2 ?? 'N/A'}</strong>
            <span className="unit">metric tons</span>
          </div>
          <div className="country-profile__snapshot-item">
            <span className="label">CO₂ per capita</span>
            <strong className="value">{snapshot.co2PerCapita ?? 'N/A'}</strong>
            <span className="unit">metric tons / person</span>
          </div>
          <div className="country-profile__snapshot-item">
            <span className="label">Population</span>
            <strong className="value">{snapshot.population ?? 'N/A'}</strong>
            <span className="unit">people</span>
          </div>
          <div className="country-profile__snapshot-item">
            <span className="label">Life expectancy</span>
            <strong className="value">{snapshot.lifeExpectancy ?? 'N/A'}</strong>
            <span className="unit">years</span>
          </div>
          <div className="country-profile__snapshot-item">
            <span className="label">Health expenditure</span>
            <strong className="value">{snapshot.healthExpend ?? 'N/A'}</strong>
            <span className="unit">currency</span>
          </div>
        </div>
      ) : (
        <p className="country-profile__empty">
          Select a year to view detailed metrics.
        </p>
      )}
    </section>
  );
}


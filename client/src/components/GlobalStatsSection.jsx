import PropTypes from 'prop-types';

function GlobalStatsSection({ year, globalStats }) {
  return (
    <section className="stats-section">
      <h2>Global Overview ({year})</h2>
      <div className="stats-grid">
        <div className="stat-card"> 
          <div className="stat-label">Global Average Life Expectancy</div>
          <div className="stat-value">{globalStats.avgLifeExpectancy} years</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Global Avg CO2 per Capita</div>
          <div className="stat-value">{globalStats.avgCo2PerCapita} tons</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Global Population</div>
          <div className="stat-value">
            {globalStats.totalPopulation}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Global CO2</div>
          <div className="stat-value">{globalStats.totalCo2} Mt</div>
        </div>
      </div>
    </section>
  );
}

GlobalStatsSection.propTypes = {
  year: PropTypes.number.isRequired,
  globalStats: PropTypes.shape({
    avgLifeExpectancy: PropTypes.string,
    avgCo2PerCapita: PropTypes.string,
    totalPopulation: PropTypes.number,
    totalCo2: PropTypes.string
  }).isRequired
};

export default GlobalStatsSection;
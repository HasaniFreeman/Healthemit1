import {useState, useEffect} from 'react';
/**
 * GlobalStatsSection Component
 * 
 * Displays global statistics overview in a grid of stat cards.
 * Shows average life expectancy, average CO2 per capita, total population,
 * and total CO2 emissions for the selected year.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} props.year - The selected year for the statistics
 * @param {Object} props.globalStats - Global statistics data object
 * @param {string} props.globalStats.avgLifeExpectancy - Average life expectancy in years
 * @param {string} props.globalStats.avgCo2PerCapita - Average CO2 per capita in tons
 * @param {number} props.globalStats.totalPopulation - Total global population
 * @param {string} props.globalStats.totalCo2 - Total CO2 emissions in megatons
 * @returns {JSX.Element} Global statistics section with stat cards
 * 
 * @example
 * const stats = {
 *   avgLifeExpectancy: "72.5",
 *   avgCo2PerCapita: "4.8",
 *   totalPopulation: 7900000000,
 *   totalCo2: "36000.50"
 * };
 * 
 * return (
 *   <GlobalStatsSection year={2022} globalStats={stats} />
 * )
 */

function GlobalStatsSection({ year }) {
  const [globalStats, setGlobalStats] = useState({
    avgLifeExpectancy: '0',
    avgCo2PerCapita: '0',
    totalPopulation: 0,
    totalCo2: '0'
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGlobalStats = async () => {
      try {
        const response = await fetch(`/api/countries/stats?year=${year}`);
        if (!response.ok) {
          throw new Error('Failed to fetch global stats');
        }
        const result = await response.json();
        if (result.success) {
          setGlobalStats(result.data);
        } else {
          throw new Error(`${result.error}. ${result.details}`);
        }
      } catch (error) {
        console.error('Error fetching statistics', error);
        setError(error.message);
      }
    };
    fetchGlobalStats();
  }, [year]);

  return (
    <section className="stats-section">
      <h2>Global Overview ({year})</h2>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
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

export default GlobalStatsSection;
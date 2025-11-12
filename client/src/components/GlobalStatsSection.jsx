<<<<<<< HEAD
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

=======
>>>>>>> 9605ae27eb5905082af7ddac0c583c6fabbe7a3c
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

export default GlobalStatsSection;
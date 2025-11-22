/**
 * IntroSection Component
 * 
 * Displays the "About This Visualization" section with introductory content
 * and instructions on how to use the application.
 * 
 * @component
 * @returns {JSX.Element} Introduction section with app description and usage instructions
 * 
 * @example
 * return (
 *   <IntroSection />
 * )
 */
function IntroSection() {
  return (
    <section className="intro-section">
      <h2>About This Visualization</h2>
      <div className="intro-content">
        <p>
          <strong>HealthEmit</strong> is an interactive data visualization 
          platform that explores the relationship between carbon dioxide 
          emissions and global health indicators worldwide. Our goal is to 
          help you understand how environmental factors correlate with health 
          outcomes.
        </p>
        <p>
          This visualization combines CO2 emission data with health metrics 
          for you to explore patterns and possible correlations between global 
          environmental statistics and our health landscape.
        </p>
      </div>
      <div className="how-to-use">
        <h3>How to Use This App</h3>
        <ul>
          <li>
            <strong>Select a Year:</strong> Use the year dropdown to view data 
            from different time periods (2000-2022)
          </li>
          <li>
            <strong>Search Countries:</strong> Type in the search box to filter 
            and find specific countries
          </li>
          <li>
            <strong>Sort Data:</strong> Click on any column header to sort 
            countries by that metric
          </li>
          <li>
            <strong>View Statistics:</strong> Check the global average displayed 
            in the cards below
          </li>
          <li>
            <strong>Explore Patterns:</strong> Compare CO2 emissions per capita 
            with life expectancy across the world
          </li>
          <li>
            <strong>Compare Countries:</strong> Compare two countries side-by-side to see their
            {' '}
            share of global population, CO₂ emissions, and how they correlate
            {' '}
            with health outcomes
          </li>
        </ul>
      </div>
    </section>
  );
}

export default IntroSection;
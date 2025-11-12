function DataAttributionSection() {
  return (
    <section className="attribution-section">
      <h3>Data Sources</h3>
      <div className="data-sources">
        <div className="source-card">
          <h4>CO2 Emissions Data</h4>
          <p>Our World in Data - CO2 and Greenhouse Gas Emissions Dataset</p>
          <a
            href="https://github.com/owid/co2-data"
            target="_blank"
            className="source-link"
          >
            View Source
          </a>
        </div>
        <div className="source-card">
          <h4>Global Health Data</h4>
          <p>World Health Indicators Dataset</p>
          <a
            href="https://www.kaggle.com/datasets/bushraqurban/world-health-indicators-dataset"
            target="_blank"
            className="source-link"
          >
            View Source
          </a>
        </div>
      </div>
    </section>
  );
}

export default DataAttributionSection;
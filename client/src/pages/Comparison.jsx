import { useState, useEffect } from 'react';
import ShareBarChart from './ShareBarChart';
import './Comparison.css';

/**
 * Comparison Component
 * 
 * Allows users to compare two countries side-by-side across multiple metrics:
 * - CO2 emissions as percentage of global total
 * - Population as percentage of global total
 * - Responsibility ratio (CO2 share / population share)
 * - Health outcomes (life expectancy, health expenditure)
 * 
 * Features:
 * - Country selection dropdowns
 * - Year selection (2000-2022)
 * - Visual bar charts for global shares
 * - Responsibility ratio calculation and interpretation
 * - Health and population statistics
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} [props.defaultYear=2022] - Initial year to display
 * @returns {JSX.Element} Side-by-side country comparison interface
 */
function Comparison({ defaultYear = 2022 }) {
  // State for selected countries and year
  const [selectedCountry1, setSelectedCountry1] = useState('');
  const [selectedCountry2, setSelectedCountry2] = useState('');
  const [selectedYear, setSelectedYear] = useState(defaultYear);

  // State for fetched data
  const [country1Data, setCountry1Data] = useState(null);
  const [country1Health, setCountry1Health] = useState(null);
  const [country2Data, setCountry2Data] = useState(null);
  const [country2Health, setCountry2Health] = useState(null);
  const [globalStats, setGlobalStats] = useState(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [allCountries, setAllCountries] = useState([]);

  /**
   * Calculate population share as percentage of global population
   * @param {number} countryPopulation - Country's population
   * @returns {string} Percentage with 2 decimal places
   */
  const calculatePopShare = (countryPopulation) => {
    if (!globalStats || !globalStats.totalPopulation) return '0.00';
    return (countryPopulation / globalStats.totalPopulation * 100).toFixed(2);
  };

  /**
   * Calculate CO2 share as percentage of global CO2 emissions
   * @param {number} countryCo2 - Country's CO2 emissions
   * @returns {string} Percentage with 2 decimal places
   */
  const calculateCo2Share = (countryCo2) => {
    if (!globalStats || !globalStats.totalCo2) return '0.00';
    const globalTotalCo2 = parseFloat(globalStats.totalCo2);
    return (countryCo2 / globalTotalCo2 * 100).toFixed(2);
  };

  /**
   * Calculate responsibility ratio (CO2 share / population share)
   * Ratio > 1.0 means country emits more than its population share
   * Ratio < 1.0 means country emits less than its population share
   * @param {string} co2Share - CO2 percentage as string
   * @param {string} popShare - Population percentage as string
   * @returns {string} Ratio with 2 decimal places
   */
  const calculateResponsibilityRatio = (co2Share, popShare) => {
    const popShareNum = parseFloat(popShare);
    return popShareNum > 0 ? (parseFloat(co2Share) / popShareNum).toFixed(2) : '0.00';
  };

  /**
   * Get human-readable description of responsibility ratio
   * @param {string} ratio - Responsibility ratio
   * @returns {string} Descriptive text explaining the ratio
   */
  const getResponsibilityDescription = (ratio) => {
    const ratioNum = parseFloat(ratio);
    if (ratioNum === 1.0) {
      return 'Emits proportionally to population';
    } else if (ratioNum > 1.0) {
      return `Emits ${ratioNum}x MORE than population share suggests (higher responsibility)`;
    } else {
      return `Emits ${ratioNum}x LESS than population share suggests (lower responsibility)`;
    }
  };

  /**
   * Get responsibility status label
   * @param {string} ratio - Responsibility ratio
   * @returns {string} Status label
   */
  const getResponsibilityStatus = (ratio) => {
    const ratioNum = parseFloat(ratio);
    if (ratioNum > 1.0) {
      return 'Above Proportional';
    } else if (ratioNum < 1.0) {
      return 'Below Proportional';
    } else {
      return 'Proportional';
    }
  };

  /**
   * Get CSS class name for styling based on ratio
   * @param {string} ratio - Responsibility ratio
   * @returns {string} CSS class name
   */
  const getResponsibilityClass = (ratio) => {
    const ratioNum = parseFloat(ratio);
    if (ratioNum > 1.0) {
      return 'higher';
    } else if (ratioNum < 1.0) {
      return 'lower';
    } else {
      return 'balanced';
    }
  };

  // Fetch list of available countries on mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch('/api/countries/names');
        const countries = await response.json();
        setAllCountries(countries);
      } catch (err) {
        console.error('Failed to fetch countries:', err);
      }
    };
    fetchCountries();
  }, []);

  // Fetch global stats when year changes
  useEffect(() => {
    const fetchGlobalStats = async () => {
      try {
        const response = await fetch(`/api/countries/stats?year=${selectedYear}`);
        const result = await response.json();
        if (result.success) {
          setGlobalStats(result.data);
        } else {
          console.error('Failed to fetch global stats:', result.error);
        }
      } catch (err) {
        console.error('Error fetching global stats:', err);
      }
    };
    fetchGlobalStats();
  }, [selectedYear]);

  // Fetch country data when selections change
  useEffect(() => {
    /**
     * Fetch data for a single country
     * @param {string} country - Country name
     * @param {Function} setData - State setter for totals data
     * @param {Function} setHealth - State setter for health data
     */
    const fetchCountryData = async (country, setData, setHealth) => {
      const totalsResponse = await fetch(`/api/countries/${country}/${selectedYear}/totals`);
      const totalsData = await totalsResponse.json();
      if (totalsData.success) {
        setData(totalsData.data);
      } else {
        throw new Error(`No data for ${country}`);
      }

      const healthResponse = await fetch(`/api/countries/${country}/${selectedYear}`);
      const healthData = await healthResponse.json();
      if (healthData.success) {
        setHealth(healthData.data);
      } else {
        throw new Error(`No health data for ${country}`);
      }
    };

    if (selectedCountry1 && selectedCountry2) {
      setLoading(true);
      setError(null);

      Promise.all([
        fetchCountryData(selectedCountry1, setCountry1Data, setCountry1Health),
        fetchCountryData(selectedCountry2, setCountry2Data, setCountry2Health),
      ]).
        catch((err) => {
          setError(err.message);
        }).
        finally(() => {
          setLoading(false);
        });
    } else {
      // Reset data if either country is not selected
      setCountry1Data(null);
      setCountry2Data(null);
      setCountry1Health(null);
      setCountry2Health(null);
    }
  }, [selectedCountry1, selectedCountry2, selectedYear]);

  // Generate year options (2000-2022)
  const yearOptions = [];
  for (let i = 2000; i <= 2022; i++) {
    yearOptions.push(i);
  }

  return (
    <div className="comparison-container">
      <div className="comparison-selectors">
        <div className="selector-group">
          <label htmlFor="country1-select">Country 1:</label>
          <select
            id="country1-select"
            value={selectedCountry1}
            onChange={(e) => setSelectedCountry1(e.target.value)}
          >
            <option value="">-- Choose a country --</option>
            {allCountries.map(country => 
              <option key={country} value={country}>
                {country}
              </option>
            )}
          </select>
        </div>

        <div className="selector-group">
          <label htmlFor="country2-select">Country 2:</label>
          <select
            id="country2-select"
            value={selectedCountry2}
            onChange={(e) => setSelectedCountry2(e.target.value)}
          >
            <option value="">-- Choose a country --</option>
            {allCountries.map(country => 
              <option key={country} value={country}>
                {country}
              </option>
            )}
          </select>
        </div>

        <div className="selector-group">
          <label htmlFor="year-select">Year:</label>
          <select
            id="year-select"
            value={selectedYear}
            onChange={e => setSelectedYear(parseInt(e.target.value))}
          >
            {yearOptions.map(year => 
              <option key={year} value={year}>
                {year}
              </option>
            )}
          </select>
        </div>
      </div>

      {loading && <div className="loading-message">Loading...</div>}
      {error && <div className="error">Error: {error}</div>}
      
      {country1Data && country2Data && country1Health && country2Health && globalStats && 
        <div className="comparison-results">
          {/* Country 1 Section */}
          <div className="country-comparison-section">
            <h3>{selectedCountry1}</h3>
            <ShareBarChart
              countryName={selectedCountry1}
              percentageValue={calculateCo2Share(country1Data.co2)}
              title="% of Global CO2 Emissions"
              color="#ef4444"
            />
            <ShareBarChart
              countryName={selectedCountry1}
              percentageValue={calculatePopShare(country1Data.population)}
              title="% of Global Population"
              color="#3b82f6"
            />
            <div className="responsibility-ratio-box">
              <h4 className="responsibility-ratio-title">Responsibility Ratio</h4>
              <div className={`responsibility-ratio-value ${getResponsibilityClass(
                calculateResponsibilityRatio(
                  calculateCo2Share(country1Data.co2),
                  calculatePopShare(country1Data.population)
                )
              )}`}>
                {calculateResponsibilityRatio(
                  calculateCo2Share(country1Data.co2),
                  calculatePopShare(country1Data.population)
                )}
              </div>
              <div className={`responsibility-ratio-status ${getResponsibilityClass(
                calculateResponsibilityRatio(
                  calculateCo2Share(country1Data.co2),
                  calculatePopShare(country1Data.population)
                )
              )}`}>
                {getResponsibilityStatus(
                  calculateResponsibilityRatio(
                    calculateCo2Share(country1Data.co2),
                    calculatePopShare(country1Data.population)
                  )
                )}
              </div>
              <div className="responsibility-ratio-explanation">
                <p>Ratio = (CO2 Share ÷ Population Share)</p>
                <p>1.0 = Emits proportionally to population</p>
                <p>&gt; 1.0 = Emits MORE than population suggests (higher responsibility)</p>
                <p>&lt; 1.0 = Emits LESS than population suggests (lower responsibility)</p>
              </div>
              <div className="responsibility-ratio-description">
                {getResponsibilityDescription(
                  calculateResponsibilityRatio(
                    calculateCo2Share(country1Data.co2),
                    calculatePopShare(country1Data.population)
                  )
                )}
              </div>
            </div>
            <div className="outcomes-section">
              <h4>Outcomes</h4>
              <div className="outcomes-item">
                <div className="outcomes-label">Life Expectancy:</div>
                <div className="outcomes-value">
                  {country1Health.lifeExpectancy ? `${country1Health.lifeExpectancy} years` : 'N/A'}
                </div>
                <p className="outcomes-description">Average years a person is expected to live</p>
              </div>
              <div className="outcomes-item">
                <div className="outcomes-label">Health Expenditure:</div>
                <div className="outcomes-value">
                  {country1Health.healthExpend ? `${country1Health.healthExpend}%` : 'N/A'}
                </div>
                <p className="outcomes-description">Percentage of GDP spent on health</p>
              </div>
              <div className="outcomes-item">
                <div className="outcomes-label">Total Population:</div>
                <div className="outcomes-value">
                  {country1Data.population
                    ? `${(country1Data.population / 1000000).toFixed(2)} million`
                    : 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {/* Country 2 Section */}
          <div className="country-comparison-section">
            <h3>{selectedCountry2}</h3>
            <ShareBarChart
              countryName={selectedCountry2}
              percentageValue={calculateCo2Share(country2Data.co2)}
              title="% of Global CO2 Emissions"
              color="#ef4444"
            />
            <ShareBarChart
              countryName={selectedCountry2}
              percentageValue={calculatePopShare(country2Data.population)}
              title="% of Global Population"
              color="#3b82f6"
            />
            <div className="responsibility-ratio-box">
              <h4 className="responsibility-ratio-title">Responsibility Ratio</h4>
              <div className={`responsibility-ratio-value ${getResponsibilityClass(
                calculateResponsibilityRatio(
                  calculateCo2Share(country2Data.co2),
                  calculatePopShare(country2Data.population)
                )
              )}`}>
                {calculateResponsibilityRatio(
                  calculateCo2Share(country2Data.co2),
                  calculatePopShare(country2Data.population)
                )}
              </div>
              <div className={`responsibility-ratio-status ${getResponsibilityClass(
                calculateResponsibilityRatio(
                  calculateCo2Share(country2Data.co2),
                  calculatePopShare(country2Data.population)
                )
              )}`}>
                {getResponsibilityStatus(
                  calculateResponsibilityRatio(
                    calculateCo2Share(country2Data.co2),
                    calculatePopShare(country2Data.population)
                  )
                )}
              </div>
              <div className="responsibility-ratio-explanation">
                <p>Ratio = (CO2 Share ÷ Population Share)</p>
                <p>1.0 = Emits proportionally to population</p>
                <p>&gt; 1.0 = Emits MORE than population suggests (higher responsibility)</p>
                <p>&lt; 1.0 = Emits LESS than population suggests (lower responsibility)</p>
              </div>
              <div className="responsibility-ratio-description">
                {getResponsibilityDescription(
                  calculateResponsibilityRatio(
                    calculateCo2Share(country2Data.co2),
                    calculatePopShare(country2Data.population)
                  )
                )}
              </div>
            </div>
            <div className="outcomes-section">
              <h4>Outcomes</h4>
              <div className="outcomes-item">
                <div className="outcomes-label">Life Expectancy:</div>
                <div className="outcomes-value">
                  {country2Health.lifeExpectancy ? `${country2Health.lifeExpectancy} years` : 'N/A'}
                </div>
                <p className="outcomes-description">Average years a person is expected to live</p>
              </div>
              <div className="outcomes-item">
                <div className="outcomes-label">Health Expenditure:</div>
                <div className="outcomes-value">
                  {country2Health.healthExpend ? `${country2Health.healthExpend}%` : 'N/A'}
                </div>
                <p className="outcomes-description">Percentage of GDP spent on health</p>
              </div>
              <div className="outcomes-item">
                <div className="outcomes-label">Total Population:</div>
                <div className="outcomes-value">
                  {country2Data.population
                    ? `${(country2Data.population / 1000000).toFixed(2)} million`
                    : 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  );
}

export default Comparison;
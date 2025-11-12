import { useState, useEffect, useCallback } from 'react';
import './HomePage.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import markerImage from '../assets/marker-icon.png';
import { Icon } from 'leaflet';
import { countryCoordinates } from '../utils/countryCoordinates';

// Custom Marker Icon, inspired by A2 MetroMarkers
const customIcon = new Icon({
  iconUrl: markerImage,
  iconSize: [38, 38,],
  iconAnchor: [19, 38],
  popupAnchor: [0, -38]
});

// Component to update map view when data changes
function MapUpdater({ countries }) {
  const map = useMap();
  
  useEffect(() => {
    if (countries.length > 0) {
      map.setView([20, 0], 2);
    }
  }, [countries, map]);
  
  return null;
}

function HomePage() {
  
  // Stores country data from our /api/countries API 
  const [countries, setCountries] = useState([]);

  // This will be used to determine whether data is fetched or not 
  const [loading, setLoading] = useState(true);

  // If data cannot be fetched error messages stored here 
  const [error, setError] = useState(null);

  // In /api/countries all the countries return the most recent year 2022
  // Hence the default to useState 2022
  const [year, setYear] = useState(2022);
  
  // sortConfig will be used to track which column is being sorted and in which direction
  // ascending or descending 
  const [sortConfig, setSortConfig] = useState({key: null, direction: 'asc'});
  
  // Stores what the user will type in the search box to be used by sortConfig later on
  const [searchTerm, setSearchTerm] = useState('');

  // Global stats variable to display each time the year changes
  const [globalStats, setGlobalStats] = useState({
    avgLifeExpectancy: '0',
    avgCo2PerCapita: '0',
    totalPopulation: 0,
    totalCo2: '0'
  });

  // Each time I change the country search it calls my API so I use debounce search for optimization
  // Refenrece: https://www.developerway.com/posts/debouncing-in-react
  // Note that I'm using manual debouncing
  // Avoid too many API calls
  // This doesn't work right now, need to debug in Phase 3
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // total count of coutnries before filtering 
  const [totalCount, setTotalCount] = useState(0);


  // Debounce search term 
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);

    return () => clearTimeout(timer);

    // Depends on search term each time that changes a debounce
    // is triggered waits 3 seconds then sets the debounced search using the
    // search term
  }, [searchTerm]);


  // Define an async function fetchStatistics when year changes
  const fetchStatistics = useCallback(async() => {
    try {
      const response = await fetch (`/api/countries/stats?year=${year}`);
      const result = await response.json();

      if (result.success) {
        setGlobalStats(result.data);
      }
    } catch (error) {
      console.error('Error fetching statistics ', error);
    }
  }, [year]);


  const fetchCountries = useCallback(async() => {
    try {
      // Year changes, start loading the data
      setLoading(true);

      // Builds the query parameters
      // Reference: https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams 
      // Need that to build our parameters since we have a lot of query params
      // We will be appending key, value pairds using .append()
      const params = new URLSearchParams({
        year: year.toString()
      });

      if (debouncedSearch) {
        params.append('search', debouncedSearch);
      }

      if (sortConfig.key) {
        params.append('sortBy', sortConfig.key);
        params.append('sortOrder', sortConfig.direction);
      }

      // toString() will convert the key paid to a string joining the pairs with &
      const response = await fetch(`/api/countries/?${params.toString()}`);
      const result = await response.json();

      // The returned json has a success attribute
      // If TRUE, setCountries called for countries
      if (result.success) {

        setCountries(result.data);
        
        // Remember we have a search parameter which will make debounce search true
        // If true the count is the total response  
        if (debouncedSearch) {
          const totalResponse = await fetch(`/api/countries/?year=$year`);
          const totalResult = await totalResponse.json();

          if (totalResult.success) {
            setTotalCount(totalResult.count);
          }
        } else {
          setTotalCount(result.count);
        }
        setError(null);
      } else {
        setError('Failed to load countries data');
      }
    } catch (error) {
      setError('Error connecting to server');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [year, debouncedSearch, sortConfig.key, sortConfig.direction]);

  // Each time the component re-renders it creates a "new" fetchCountries function
  // Should wrap it in a useCallback function that returns a cached version of the function
  // that only changes if its dependencies change
  // Fetches countries when year, search, or sort changes
  useEffect(() => {
    fetchCountries();
  }, [fetchCountries]);

  // Fetch statistics whenever year changes
  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);


  // Sorting logic, just updates the state, the server does the actual sorting 
  const handleSort = (key) => {
    // Default direction is ascending for sorting
    let direction = 'asc';

    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction }); 
  };
  
  // Quick Callback function to get sort indicator of whether to show sort by asc or desc 
  // Defined by AI 
  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return ' ↕';
    return sortConfig.direction === 'asc' ? '↑' : ' ↓';
  };

  // Get countries with coordinates for world map mapping
  // Uses the countryCoordinates util file created to get the coordinates of countries
  const countriesWithCoords = countries.filter(country => 
    countryCoordinates[country.country]
  );

  if (loading) {
    return (
      <div className="home-page">
        <div className="loading"> Loading countries data... </div>
      </div>
    );
  };

  if (error) {
    return (
      <div className="home-page">
        <div className="error">
          <h2>Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* App Description Section */}
      <div className="hero-section">
        <h1> HealthEmit: CO2 Emissions vs Global Health </h1>
        <p className="subtitle">Exploring environmental impacts of CO2 emissions on
          human health and outcomes worldwide
        </p>
      </div>

      {/* Introduction Section */}
      <section className="intro-section">
        <h2>About This Visualization</h2>
        <div className="intro-content">
          <p>
            <strong>HealthEmit</strong> is an interactive data visualization platform that
            explores the relationship between carbon dioxide emossions and global health
            indicators worldwide. Our goal is to help you understand how environmental factors
            correlate with health outcomes.
          </p>
          <p>
            This visualization combines CO2 emission data with health metrics for you
            to explore patterns and possible correlations between global environmental
            statistics and our health landscape.
          </p>
        </div>
        <div className="how-to-use">
          <h3>How to Use This App</h3>
          <ul>
            <li><strong>Select a Year:</strong> Use the year dropdown to view data from
            different time periods (2000-2022)</li>
            <li><strong>Search Countries:</strong> Type in the search box to filter and
            find specific countries</li>
            <li><strong>Sort Data:</strong> Click on any column header to sort countries by
            that metric</li>
            <li><strong>View Statistics:</strong> Check the global average displayed in the
            cards below</li>
            <li><strong>Explore Patterns:</strong> Compare CO2 emissions per capita with 
            life expectancy across nations</li>
          </ul>
        </div>
      </section>

      {/* Data Attribution Section */}
      <section className="attribution-section">
        <h3>Data Sources</h3>
        <div className="data-sources">
          <div className="source-card">
            <h4>CO2 Emissions Data</h4>
            <p> Our World in Data - CO2 and Greenhouse Gas Emissions Dataset</p>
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
              href="https://www.kaggle.com/datasets/bushraqurban
              /world-health-indicators-dataset"
              target="_blank"
              className="source-link"
            >
              View Source
            </a>
          </div>
        </div>
      </section>

      {/* Global Stats */}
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
            <div className="stat-value">{globalStats.totalPopulation}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Total Global CO2</div>
            <div className="stat-value">{globalStats.totalCo2} Mt</div>
          </div>
        </div>
      </section>

      {/* World Map Section */}
      <section className="map-section">
        <h2> World Map</h2>
        <p className="map-description">
          Click on any country marker to view statistics for {year}
        </p>

        <div className="map-container">
          <MapContainer
            center={[20, 0]}
            zoom={2}
            style={{ height: '600px', width: '100%', borderRadius: '20px' }}
            minZoom={2}
            maxBounds={[[-90, -180], [90, 180]]}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">
              OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapUpdater countries={countriesWithCoords} />

            {countriesWithCoords.map((country, index) => {
              const coordinates = countryCoordinates[country.country];
              return (
                <Marker
                  key={`${country.country}-${index}`}
                  position={coordinates}
                  icon={customIcon}
                >
                  <Popup>
                    <div className="map-popup">
                      <h3>{country.country}</h3>
                      <div className="popup-stats">
                        <p><strong>Year:</strong> {year}</p>
                        <p><strong>Population:</strong> {country.population}</p>
                        <p><strong>Total CO2:</strong> {country.co2} Mt</p>
                        <p><strong>CO2 per Capita:</strong> {country.co2PerCapita} tons</p>
                        <p><strong>Life Expectancy:</strong> {country.lifeExpectancy > 0 
                          ? `${country.lifeExpectancy} years` : 'N/A'}</p>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ); 
            })}

          </MapContainer>
        </div>

        <div className="map-legend">
          <p> 
            Each marker represents a country with data for {year}
          </p>
          <p>
            TO CHANGE YEAR PLEASE SELECT ANOTHER YEAR IN DATA EXPLORER
          </p>
        </div>
      </section>

      {/* Data Explorer Section */}
      <section>
        <h2>Country data Explorer</h2>
        <div className="filters">
          <div className="filter-group">
            <label htmlFor="year-select">Year:</label>
            <select
              id="year-select"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
            >
              {[2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 
                2012, 2011, 2010, 2009, 2008, 2007, 2006, 
                2005, 2004, 2003, 2002, 2001, 2000].map(y => 
                <option key={y} value={y}>{y}</option>
              )}
            </select>
          </div>
          
          <div className="filter-group">
            <label htmlFor="search">Search Country: </label>
            <input
              id="search"
              type="text"
              placeholder="Type to search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="results-count">
            Showing {countries.length} of {totalCount} countries
          </div>
        </div>
          
        {/* Table that gives option to sort by different metrics, just using table for now
        might use something else later on
        Reference: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/table*/}
        <div>
          <table className="table-wrapper">
            <thead>
              <tr>
                <th onClick={() => handleSort('country')} className="sortable">
                  Country{getSortIndicator('country')}
                </th>
                <th onClick={() => handleSort('population')} className="sortable">
                  Population{getSortIndicator('population')}
                </th>

                <th onClick={() => handleSort('co2')} className="sortable">
                  Total CO2 (Mt){getSortIndicator('co2')}
                </th>

                <th onClick={() => handleSort('co2PerCapita')} className="sortable">
                  CO2 per Capita (t){getSortIndicator('co2PerCapita')}
                </th>

                <th onClick={() => handleSort('lifeExpectancy')} className="sortable">
                  Life Expectancy{getSortIndicator('lifeExpectancy')}
                </th>
              </tr>
            </thead>

            <tbody>
              {countries.length === 0 ? 
                <tr>
                  <td className="no-results">
                    No Countries found matching {searchTerm}
                  </td>
                </tr>
                : 
                countries.map((country, index) => 
                  <tr key={`${country.country}-${index}`}>
                    <td className="country-name">{country.country}</td>
                    <td>{country.population}</td>
                    <td>{country.co2}</td>
                    <td>{country.co2PerCapita}</td>
                    <td>
                      {country.lifeExpectancy > 0
                        ? `${country.lifeExpectancy} years` : 'N/A'}
                    </td>
                  </tr>
                )
              }
            </tbody>
          </table>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <p className="footer-title">HealthEmit</p>
          <p className="team-names">Created by: Byron Yang, Radin Democri, Hasani Freeman</p>
          <p className="footer-note">
            Data visualization project exploring environmental and health outcomes - 2025
          </p>
        </div>
      </footer>
    </div>
  );
}


export default HomePage;
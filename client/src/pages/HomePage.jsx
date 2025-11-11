import { useState, useEffect } from 'react';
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


  // Data fetching of countires with useEffect, which triggers fetchCountries 
  // Once the year changes
  // When the component loads, fetchCountries runs
  // When year changes fetchCountries runs again
  useEffect(() => {
    fetchCountries();
  }, [year]);

  const fetchCountries = async() => {
    try {
      // Year changes, start loading the data
      setLoading(true);

      // Waits for a year parameter from the api endpoint, if none given
      // server defaults to 2022
      const response = await fetch(`/api/countries/?year=${year}`);

      // Result given in JSON
      const result = await response.json();

      // The returned json has a success attribute
      // If TRUE, setCountries called for countries
      if (result.success) {

        // Our API response contain an entry for World which combines all the countries
        const countriesOnly = result.data.filter(c => c.country !== 'World' &&
          c.country !== 'North America'
        );
    
        // Returned JSON has a data attribute containing countries
        setCountries(countriesOnly);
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
  };

  // Sorting logic defined here which takes in a key 
  // Logic here, can sort by population, CO2 and so on using metrics our endpoint returns
  // If user clicks Population and the key is currently population
  // Switches the directional sort from asc -> desc or vice-versa
  // Depending on the state of direction in the if bracket
  // If the key selected is different like CO2, resets key to a new value
  // And a new view using that filter is shown
  const handleSort = (key) => {
    // Default direction is ascending for sorting fpr the year 
    let direction = 'asc';

    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction }); 
  };


  // Data processing, filters and sorts the data
  // Here's how it works 
  // countries = [Afghanistan, Albania, Algeria ...] just all the countries
  // User searches 'al': [Albania, Algeria... ]
  // sortConfig.key is set to let's say population (desc)
  // Algeria (100), Albania (50).... 
  // Returns it to display 
  // Done using this reference and help of AI: 
  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  const getProcessedCountries = () => {

    // Copies the original countries array after handleSort sets the sort config 
    // Shallow copy, don't want to modify the original countries array
    let processed = [...countries];

    // Filters by search term, if it exists
    if (searchTerm) {
      
      // Goes into the processed array for each country, converts it to lowercase
      // Only returns those that contain the searchTerm
      processed = processed.filter(country =>
        country.country.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sorts by selected column if defined
    if (sortConfig.key) {
      // Uses the sort method on the processed array
      processed.sort((a, b) => {

        // a['population'] or a['co2'] and so on and so forth 
        // Retreives a and b value of the sortConfig.key
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];


        // Handles null/undefined values, pushes it to the bottom 
        
        // if aVal is missing return 1, a > b pushes a to the end of the list 
        // makes sure countries with valid data are grouped together at the top
        if (aVal === null || aVal === undefined) {
          return 1;
        }
        
        // if bVal is missing, returns -1 a < b, keeps a higher on the list
        if (bVal === null || bVal === undefined) {
          return -1;
        }
        
        // Compares the values 

        // if a < b then a should be before b in ascending order (-1)
        // after b in descending order (1)
        if (aVal < bVal) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        
        // if a > b, a should come after b in ascending order (1)
        // in descending order it should come before (-1)
        if (aVal > bVal) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }

        // If < or > is not true than they are ===, returns 0
        // the order does not change relative to each other 
        return 0;
      });
    }
    // Returns the filtered & sorted array
    return processed;
  };

  // Gets the processedCountries in a variable
  const processedCountries = getProcessedCountries();

  // Statistics Calculation 
  // Uses reduce to get a single value
  // Reference: https://developer.mozilla.org/en-US/docs/Web/JavaScript
  // /Reference/Global_Objects/Array/reduce 
  const globalStats = {

    // Average Life Expectancy, checks for countries length if it's > 0
    avgLifeExpectancy: countries.length > 0 
      ? (countries.reduce((sum, c) => sum + (c.lifeExpectancy || 0), 0) / 
      countries.filter(c => c.lifeExpectancy > 0).length).toFixed(1)

      // If none just displays 0
      : '0',


    avgCo2PerCapita: countries.length > 0
      ? (countries.reduce((sum, c) => sum + (c.co2PerCapita || 0), 0) / 
      countries.filter(c => c.co2PerCapita > 0).length).toFixed(2)

      // If none just displays 0
      : '0',

    // Gets the total population using .reduce ub tge array if population is undefined just adds 0
    // Initial value 0
    totalPopulation: countries.reduce((sum, c) => sum + (c.population || 0), 0),
    //  Uses .reduce of co2 is null adds 0
    // Initial value , 2 decimals 
    totalCo2: countries.reduce((sum, c) => sum + (c.co2 || 0), 0).toFixed(2)
  };


  // Quick Callback function to get sort indicator of whether to show sort by asc or desc 
  // Defined by AI 
  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return ' ↕';
    return sortConfig.direction === 'asc' ? '↑' : ' ↓';
  };

  // Get countries with coordinates for world map mapping
  // Uses the countryCoordinates util file created to get the coordinates of countries
  const countriesWithCoords = processedCountries.filter(country => 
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
            Showing {processedCountries.length} of {countries.length} countries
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
              {processedCountries.length === 0 ? 
                <tr>
                  <td className="no-results">
                    No Countries found matching {searchTerm}
                  </td>
                </tr>
                : 
                processedCountries.map((country, index) => 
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
import { useMemo, useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup  } from 'react-leaflet';
import { Icon } from 'leaflet';
import markerImage from '../assets/marker-icon.png';
import { countryCoordinates } from '../utils/countryCoordinates';
import './WorldMap.css';
import 'leaflet/dist/leaflet.css';


const customIcon = new Icon({
  iconUrl: markerImage,
  iconSize: [38, 38],
  iconAnchor: [19, 38],
  popupAnchor: [0, -38]
});


/**
 * WorldMapSection Component
 * 
 * Displays an interactive world map with markers for each country showing
 * population, CO2 emissions, and health data. Clicking a marker shows
 * detailed statistics in a popup.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} props.year - The selected year for displayed data
 * @param {Array<Object>} props.countries - Array of country data objects
 * @param {string} props.countries[].country - Country name
 * @param {number} props.countries[].population - Country population
 * @param {number} props.countries[].co2 - Total CO2 emissions in megatons
 * @param {number} props.countries[].co2PerCapita - CO2 per capita in tons
 * @param {number} props.countries[].lifeExpectancy - Average life expectancy
 * @returns {JSX.Element} Interactive world map section with country markers
 * 
 * @example
 * const countries = [
 *   {
 *     country: "Canada",
 *     population: 38000000,
 *     co2: 550.3,
 *     co2PerCapita: 14.2,
 *     lifeExpectancy: 82.9
 *   }
 * ];
 * 
 * return (
 *   <WorldMapSection year={2022} countries={countries} />
 * )
 */
function WorldMapSection({ year, countries }) {

  // Load batches 20 at a time and set a 50ms delay in between batches
  const BATCH_SIZE = 20; 
  const BATCH_DELAY = 50; 
  
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);


  // Memoize filtered countries to prevent re-rendering 
  const countriesWithCoords = useMemo(() => 
    countries.filter(country => countryCoordinates[country.country]),
  [countries]
  );

  // Reset visible count when countries change 
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [countries]);

  // Progressively load more markers
  useEffect(() => {
    if (visibleCount < countriesWithCoords.length) {
      const timer = setTimeout(() => {
        setVisibleCount(prev => Math.min(prev + BATCH_SIZE, countriesWithCoords.length));
      }, BATCH_DELAY);
      
      return () => clearTimeout(timer);
    }
  }, [visibleCount, countriesWithCoords.length]);

  // Get only the markers that should be visible
  const visibleCountries = useMemo(() => 
    countriesWithCoords.slice(0, visibleCount),
  [countriesWithCoords, visibleCount]
  );


  const isFullyLoaded = visibleCount >= countriesWithCoords.length;


  return (
    <section className="map-section">
      <h2>World Map</h2>
      <p className="map-description">
        Click on any country marker to view statistics for {year}
        {!isFullyLoaded && 
          <span style={{ marginLeft: '10px', color: '#666', fontSize: '0.9em' }}>
            (Loading {visibleCount} of {countriesWithCoords.length} markers...)
          </span>
        }
      </p>

      <div className="map-container">
        <MapContainer
          center={[20, 0]}
          zoom={2}
          style={{ height: '600px', width: '100%', borderRadius: '20px' }}
          minZoom={2}
          maxBounds={[[-90, -180], [90, 180]]}
          preferCanvas={true} 
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">
            OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {visibleCountries.map((country) => {
            const coordinates = countryCoordinates[country.country];
            return (
              <Marker
                key={country.country}
                position={coordinates}
                icon={customIcon}
              >
                <Popup>
                  <div className="map-popup">
                    <h3>{country.country}</h3>
                    <div className="popup-stats">
                      <p><strong>Year:</strong> {year}</p>
                      <p>
                        <strong>Population:</strong> 
                        {country.population?.toLocaleString()}
                      </p>
                      <p><strong>Total CO2:</strong> {country.co2} Mt</p>
                      <p>
                        <strong>CO2 per Capita:</strong> {country.co2PerCapita} tons
                      </p>
                      <p>
                        <strong>Life Expectancy:</strong> 
                        {country.lifeExpectancy > 0 
                          ? `${country.lifeExpectancy} years` 
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ); 
          })}
        </MapContainer>
      </div>

      <div className="map-legend">
        <p>Each marker represents a country with data for {year}</p>
        <p>TO CHANGE YEAR PLEASE SELECT ANOTHER YEAR IN DATA EXPLORER</p>
      </div>
    </section>
  );
}

export default WorldMapSection;
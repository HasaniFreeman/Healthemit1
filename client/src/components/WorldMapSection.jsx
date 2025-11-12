import { useEffect } from 'react';
import PropTypes from 'prop-types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import markerImage from '../../assets/marker-icon.png';
import { countryCoordinates } from '../../utils/countryCoordinates';

// Custom Marker Icon
const customIcon = new Icon({
  iconUrl: markerImage,
  iconSize: [38, 38],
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

MapUpdater.propTypes = {
  countries: PropTypes.array.isRequired
};

function WorldMapSection({ year, countries }) {
  // Filter countries that have coordinates
  const countriesWithCoords = countries.filter(country => 
    countryCoordinates[country.country]
  );

  return (
    <section className="map-section">
      <h2>World Map</h2>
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

WorldMapSection.propTypes = {
  year: PropTypes.number.isRequired,
  countries: PropTypes.arrayOf(PropTypes.shape({
    country: PropTypes.string,
    population: PropTypes.number,
    co2: PropTypes.number,
    co2PerCapita: PropTypes.number,
    lifeExpectancy: PropTypes.number
  })).isRequired
};

export default WorldMapSection;
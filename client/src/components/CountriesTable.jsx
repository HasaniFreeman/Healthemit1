<<<<<<< HEAD
/**
 * CountriesTable Component
 * 
 * Displays a sortable table of country data with columns for country name,
 * population, total CO2, CO2 per capita, and life expectancy. Clicking column
 * headers triggers sorting. Shows a "no results" message when the countries
 * array is empty.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Array<Object>} props.countries - Array of country data objects to display
 * @param {string} props.countries[].country - Country name
 * @param {number} props.countries[].population - Country population
 * @param {number} props.countries[].co2 - Total CO2 emissions in megatons
 * @param {number} props.countries[].co2PerCapita - CO2 per capita in tons
 * @param {number} props.countries[].lifeExpectancy - Average life expectancy in years
 * @param {string} props.searchTerm - Current search term (displayed in no-results message)
 * @param {Object} props.sortConfig - Current sort configuration
 * @param {string} props.sortConfig.key - Column currently being sorted
 * @param {string} props.sortConfig.direction - Sort direction ('asc' or 'desc')
 * @param {Function} props.onSort - Callback function called with column key when header is clicked
 * @returns {JSX.Element} Sortable table of country data
 * 
 * @example
 * const countries = [
 *   { country: "Canada", population: 38000000, 
 *     co2: 550.3, co2PerCapita: 14.2, lifeExpectancy: 82.9 }
 * ];
 * 
 * return (
 *   <CountriesTable
 *     countries={countries}
 *     searchTerm="canada"
 *     sortConfig={{ key: 'population', direction: 'desc' }}
 *     onSort={(key) => console.log('Sort by', key)}
 *   />
 * )
 */
=======
>>>>>>> 9605ae27eb5905082af7ddac0c583c6fabbe7a3c
function CountriesTable({ countries, searchTerm, sortConfig, onSort }) {
  
  
  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return ' ↕';
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  return (
    <div className="table-container">
      <table className="table-wrapper">
        <thead>
          <tr>
            <th onClick={() => onSort('country')} className="sortable">
              Country{getSortIndicator('country')}
            </th>
            <th onClick={() => onSort('population')} className="sortable">
              Population{getSortIndicator('population')}
            </th>
            <th onClick={() => onSort('co2')} className="sortable">
              Total CO2 (Mt){getSortIndicator('co2')}
            </th>
            <th onClick={() => onSort('co2PerCapita')} className="sortable">
              CO2 per Capita (t){getSortIndicator('co2PerCapita')}
            </th>
            <th onClick={() => onSort('lifeExpectancy')} className="sortable">
              Life Expectancy{getSortIndicator('lifeExpectancy')}
            </th>
          </tr>
        </thead>

        <tbody>
          {countries.length === 0 ? 
            <tr>
              <td className="no-results">
                No Countries found matching {searchTerm};
              </td>
            </tr>
            : 
            countries.map((country, index) => 
              <tr key={`${country.country}-${index}`}>
                <td className="country-name">{country.country}</td>
                <td>{country.population?.toLocaleString()}</td>
                <td>{country.co2}</td>
                <td>{country.co2PerCapita}</td>
                <td>
                  {country.lifeExpectancy > 0
                    ? `${country.lifeExpectancy} years`
                    : 'N/A'}
                </td>
              </tr>
            )
          }
        </tbody>
      </table>
    </div>
  );
}

export default CountriesTable;
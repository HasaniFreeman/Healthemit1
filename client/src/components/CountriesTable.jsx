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
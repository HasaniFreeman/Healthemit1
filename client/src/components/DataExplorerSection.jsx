import PropTypes from 'prop-types';
import YearSelector from './YearSelector';
import SearchBar from './SearchBar';
import CountriesTable from './CountriesTable';

function DataExplorerSection({
  year,
  countries,
  totalCount,
  searchTerm,
  sortConfig,
  onYearChange,
  onSearchChange,
  onSort
}) {
  return (
    <section>
      <h2>Country Data Explorer</h2>
      
      <div className="filters">
        <YearSelector 
          selectedYear={year} 
          onYearChange={onYearChange} 
        />
        
        <SearchBar 
          searchTerm={searchTerm} 
          onSearchChange={onSearchChange} 
        />
        
        <div className="results-count">
          Showing {countries.length} of {totalCount} countries
        </div>
      </div>

      <CountriesTable
        countries={countries}
        searchTerm={searchTerm}
        sortConfig={sortConfig}
        onSort={onSort}
      />
    </section>
  );
}

DataExplorerSection.propTypes = {
  year: PropTypes.number.isRequired,
  countries: PropTypes.array.isRequired,
  totalCount: PropTypes.number.isRequired,
  searchTerm: PropTypes.string.isRequired,
  sortConfig: PropTypes.shape({
    key: PropTypes.string,
    direction: PropTypes.string
  }).isRequired,
  onYearChange: PropTypes.func.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  onSort: PropTypes.func.isRequired
};

export default DataExplorerSection;
import YearSelector from './YearSelector';
import SearchBar from './SearchBar';
import CountriesTable from './CountriesTable';

<<<<<<< HEAD

/**
 * DataExplorerSection Component
 * 
 * Container component for the data exploration interface. Includes year selection,
 * search functionality, and a sortable table of country data. Displays the number
 * of filtered results vs total countries.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} props.year - Currently selected year
 * @param {Array<Object>} props.countries - Filtered array of country data
 * @param {number} props.totalCount - Total count of countries before filtering
 * @param {string} props.searchTerm - Current search term
 * @param {Object} props.sortConfig - Current sort configuration
 * @param {string} props.sortConfig.key - Column being sorted
 * @param {string} props.sortConfig.direction - Sort direction ('asc' or 'desc')
 * @param {Function} props.onYearChange - Callback when year is changed
 * @param {Function} props.onSearchChange - Callback when search term changes
 * @param {Function} props.onSort - Callback when table column is clicked for sorting
 * @returns {JSX.Element} Data explorer section with filters and table
 * 
 * @example
 * return (
 *   <DataExplorerSection
 *     year={2022}
 *     countries={filteredCountries}
 *     totalCount={195}
 *     searchTerm="canada"
 *     sortConfig={{ key: 'population', direction: 'desc' }}
 *     onYearChange={handleYear}
 *     onSearchChange={handleSearch}
 *     onSort={handleSort}
 *   />
 * )
 */
=======
>>>>>>> 9605ae27eb5905082af7ddac0c583c6fabbe7a3c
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

export default DataExplorerSection;
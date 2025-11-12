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

export default DataExplorerSection;
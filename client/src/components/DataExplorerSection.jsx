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
  onSearch,
  onSort
}) {

  // Show top 5 only table too long 
  const displayedCountries = countries.slice(0, 5);


  return (
    <section>
      <h2>Country Data Explorer</h2>
      
      <div className="filters">
        <YearSelector 
          selectedYear={year} 
          onYearChange={onYearChange} 
        />
        
        <SearchBar 
          onSearch={onSearch} 
        />
        
        <div className="results-count">
          Showing {countries.length} of {totalCount} countries
        </div>
      </div>

      <CountriesTable
        countries={displayedCountries}
        searchTerm={searchTerm}
        sortConfig={sortConfig}
        onSort={onSort}
      />
    </section>
  );
}

export default DataExplorerSection;
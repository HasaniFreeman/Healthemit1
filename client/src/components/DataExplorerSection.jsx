import { useState } from 'react';
import YearSelector from './YearSelector';
import SearchBar from './SearchBar';
import CountriesTable from './CountriesTable';

/**
 * DataExplorerSection Component
 * 
 * Self-contained data exploration interface with year selection, search functionality,
 * and a sortable table of country data. Manages its own search state since search
 * is only relevant to this section.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} props.year - Currently selected year (from parent)
 * @param {Array<Object>} props.countries - Array of country data to display
 * @param {Object} props.sortConfig - Current sort configuration
 * @param {string} props.sortConfig.key - Column being sorted
 * @param {string} props.sortConfig.direction - Sort direction ('asc' or 'desc')
 * @param {Function} props.onYearChange - Callback when year is changed
 * @param {Function} props.onSort - Callback when table column is clicked for sorting
 * @returns {JSX.Element} Data explorer section with filters and table
 * 
 * @example
 * return (
 *   <DataExplorerSection
 *     year={2022}
 *     countries={countries}
 *     sortConfig={{ key: 'population', direction: 'desc' }}
 *     onYearChange={handleYear}
 *     onSort={handleSort}
 *   />
 * )
 */
function DataExplorerSection({
  year,
  countries,
  sortConfig,
  onYearChange,
  onSort
}) {
  // Search only relevant to this component
  const [searchTerm, setSearchTerm] = useState('');

  /**
   * Filter countries based on search term
   * @param {Array} countries - Array of country objects
   * @returns {Array} Filtered countries
   */
  const filteredCountries = countries.filter(country => {
    if (!searchTerm) return true;
    return country.country.toLowerCase().includes(searchTerm.toLowerCase());
  });

  /**
   * Handle search input change
   * @param {string} term - Search term
   */
  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  return (
    <section className="data-explorer-section">
      <h2>Country Data Explorer</h2>
      
      <div className="filters">
        <YearSelector 
          selectedYear={year} 
          onYearChange={onYearChange} 
        />
        
        <SearchBar 
          searchTerm={searchTerm}
          onSearch={handleSearch} 
        />
      </div>
      
      <CountriesTable
        countries={filteredCountries}
        sortConfig={sortConfig}
        onSort={onSort}
      />
    </section>
  );
}

export default DataExplorerSection;
import { useState } from 'react';

/**
 * SearchBar Component
 * 
 * Text input for filtering countries by name. Supports real-time search
 * with debouncing handled by the parent component.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Function} props.onSearch - Value of search when button is clicked
 * @returns {JSX.Element} Search input field with label
 * 
 * @example
 * return (
 *   <SearchBar 
 *      onSearch={onSearch}
 *   />
 * )
 */
function SearchBar({ onSearch }) {
  const [searchValue, setSearchValue] = useState('');

  const handleSearchClick = () => {
    onSearch(searchValue);
  };

  return (
    <div className="filter-group search-group">
      <label htmlFor="search">Search Country:</label>
      <div className="search-container">
        <input
          id="search"
          type="text"
          placeholder="Type to search"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
        />
        
        <button 
          onClick={handleSearchClick}
          className="search-button"
          type="button"
        >
          Search
        </button>
      </div>
    </div>
  );
}

export default SearchBar;
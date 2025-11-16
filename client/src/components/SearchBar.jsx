import { useRef, useCallback } from 'react';


/**
 * SearchBar Component
 * 
 * Text input for filtering countries by name. Supports real-time search
 * with Search/Clear buttons. User can type whatever he/she wants and when ready
 * he can click on Search to trigger an API call. onSearch is only called when Search button
 * is clicked
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} props.searchTerm - Current search term value
 * @param {Function} props.onSearch - Callback function called 
 * with current value of the input field
 * @returns {JSX.Element} Search input field with label
 * 
 * @example
 * return (
 *   <SearchBar 
 *     searchTerm="canada" 
 *     onSearch={(term) => setSearch(term)} 
 *   />
 * )
 */
function SearchBar({ onSearch }) {

  const inputRef = useRef(null);

  const handleSearchClick = useCallback(() => {
    const value = inputRef.current.value;
    onSearch(value);
  }, [onSearch]);

  return (
    <div className="filter-group search-group">
      <label htmlFor="search">Search Country:</label>
      <div className="search-container">
        <input
          id="search"
          ref={inputRef}
          type="text"
          placeholder="Type to search"
          defaultValue=""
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
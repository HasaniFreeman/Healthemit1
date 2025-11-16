import { useCallback } from 'react';

function SearchBar({ onSearch }) {

  const handleSearchClick = useCallback((e) => {
    // Sibling of button, input
    const input = e.currentTarget.parentElement.querySelector('input');
    const value = input.value;
    onSearch(value);
  }, [onSearch]);

  return (
    <div className="filter-group search-group">
      <label htmlFor="search">Search Country:</label>
      <div className="search-container">
        <input
          id="search"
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
import { useCallback, useRef } from 'react';

function SearchBar({ onSearch }) {
  
  // Ref instead of directly accessing the DOM
  const inputRef = useRef(null);

  const handleSearchClick = useCallback(() => {
    if (inputRef.current) {
      onSearch(inputRef.current.value);
    }
  }, [onSearch]);

  return (
    <div className="filter-group search-group">
      <label htmlFor="search">Search Country:</label>
      <div className="search-container">
        <input
          ref={inputRef}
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
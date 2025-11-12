<<<<<<< HEAD
/**
 * SearchBar Component
 * 
 * Text input for filtering countries by name. Supports real-time search
 * with debouncing handled by the parent component.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} props.searchTerm - Current search term value
 * @param {Function} props.onSearchChange - Callback function called 
 * with new search term on input change
 * @returns {JSX.Element} Search input field with label
 * 
 * @example
 * return (
 *   <SearchBar 
 *     searchTerm="canada" 
 *     onSearchChange={(term) => setSearch(term)} 
 *   />
 * )
 */
=======
>>>>>>> 9605ae27eb5905082af7ddac0c583c6fabbe7a3c
function SearchBar({ searchTerm, onSearchChange }) {
  return (
    <div className="filter-group">
      <label htmlFor="search">Search Country:</label>
      <input
        id="search"
        type="text"
        placeholder="Type to search"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}

export default SearchBar;
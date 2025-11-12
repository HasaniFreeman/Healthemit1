import PropTypes from 'prop-types';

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

SearchBar.propTypes = {
  searchTerm: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired
};

export default SearchBar;
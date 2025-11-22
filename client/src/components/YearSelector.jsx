
/**
 * YearSelector Component
 * 
 * Dropdown selector for choosing a year between 2000 and 2022.
 * Triggers the onYearChange callback when a new year is selected.
 * 
 * @component
 * @param {number} props.selectedYear - Currently selected year
 * @param {Function} props.onYearChange - Callback function called with new year value when changed
 * @returns {JSX.Element} Year selection dropdown
 * 
 * @example
 * return (
 *   <YearSelector 
 *     selectedYear={2022} 
 *     onYearChange={onYearChange} 
 *   />
 * )
 */
function YearSelector({ validYears, selectedYear, onYearChange }) {
  const years = validYears || [];
  return (
    <div className="year-selector-sidebar">
      <p className="year-selector-text">
        <span className="emoji">📅</span> Select to see global results{' '}
        <span className="emoji">🌍</span>
      </p>
      <label htmlFor="year-select">Year:</label>
      <select
        id="year-select"
        value={selectedYear}
        onChange={(e) => onYearChange(e.target.value)}
      >
        {years.length === 0 && 
          <option value="">No years available</option>
        }
        {years.map((year) => 
          <option key={year} value={year}>
            {year}
          </option>
        )}
      </select>
    </div>
  );
}

export default YearSelector;
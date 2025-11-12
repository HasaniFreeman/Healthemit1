<<<<<<< HEAD
/**
 * Available years for data selection (2000-2022)
 * @constant {Array<number>}
 */
=======
>>>>>>> 9605ae27eb5905082af7ddac0c583c6fabbe7a3c
const AVAILABLE_YEARS = [
  2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 
  2012, 2011, 2010, 2009, 2008, 2007, 2006, 2005, 2004, 2003, 
  2002, 2001, 2000
];

<<<<<<< HEAD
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
 *     onYearChange={(year) => console.log(year)} 
 *   />
 * )
 */
=======
>>>>>>> 9605ae27eb5905082af7ddac0c583c6fabbe7a3c
function YearSelector({ selectedYear, onYearChange }) {
  return (
    <div className="filter-group">
      <label htmlFor="year-select">Year:</label>
      <select
        id="year-select"
        value={selectedYear}
        onChange={(e) => onYearChange(e.target.value)}
      >
        {AVAILABLE_YEARS.map(year => 
          <option key={year} value={year}>{year}</option>
        )}
      </select>
    </div>
  );
}

export default YearSelector;
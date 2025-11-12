import PropTypes from 'prop-types';

const AVAILABLE_YEARS = [
  2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 
  2012, 2011, 2010, 2009, 2008, 2007, 2006, 2005, 2004, 2003, 
  2002, 2001, 2000
];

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

YearSelector.propTypes = {
  selectedYear: PropTypes.number.isRequired,
  onYearChange: PropTypes.func.isRequired
};

export default YearSelector;
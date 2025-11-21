import './CountryYearSelector.css';
import { useState, useEffect } from 'react';
/* eslint-disable max-len */
/**
 * CountryYearSelector Component
 * 
 * A dropdown selector component that allows users to select a country and a year (or a range of years).
 * The component fetches available countries from the API on mount and renders dropdowns for the user 
 * to select a country and year(s). When the user selects a country and/or year, the component updates 
 * its state and calls the `onSelectionChange` callback with the selected country and year range.
 * 
 * The valid years range from 2000 to 2022.
 * 
 * @component
 * @param {Function} props.onSelectionChange - A callback function that is triggered when the selection changes.
 *   The callback receives an object containing:
 *   - `selectedCountry` (string) - The country selected by the user.
 *   - `startYear` (string) - The start year selected by the user.
 *   - `endYear` (string) - The end year selected by the user (optional).
 * 
 * @returns {JSX.Element} The CountryYearSelector component with country and year selection dropdowns.
 * 
 * @example
 * // Example usage of the CountryYearSelector component
 * function handleSelectionChange(selection) {
 *   console.log(selection); // { selectedCountry: 'USA', startYear: '2020', endYear: '2022' }
 * }
 * return <CountryYearSelector onSelectionChange={handleSelectionChange} />;
 */

export default function CountryYearSelector({ countryNames, validYears, onSelectionChange, allowRange = true, defaultYear}) {
  const allCountries  = countryNames || [];
  const years = validYears || [];  
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');


  useEffect(() => {
    if (defaultYear) {
      setStartYear(defaultYear);
    }
  }, [defaultYear]);
  const handleCountryChange = async (event) => {
    const selectedCountry = allCountries.find(c => c === event.target.value);
    setSelectedCountry(selectedCountry);
    updateParent(selectedCountry, startYear, endYear);
  };

  const handleYearChange = (event) => {
    const { name, value } = event.target;
    let newStart = startYear;
    let newEnd = endYear;

    if (name === 'start') {
      newStart = value;
    }
    if (name === 'end'){
      newEnd = value;
    }

    setStartYear(newStart);
    setEndYear(newEnd);
    updateParent(selectedCountry, newStart, newEnd);
  };

  const updateParent = (country, start, end) => {
    if (!allowRange) {
      onSelectionChange({
        selectedCountry: country || '',
        year: start || ''
      });
    } else {
      onSelectionChange({
        selectedCountry: country,
        startYear: start,
        endYear: end
      });
    }
  };
  return (
    <div className="country-year-selector">
      <label htmlFor="country-select">Select a country:</label>
      <select id="country-select"value={selectedCountry || ''} onChange={handleCountryChange}>
        <option>-- Choose a country --</option>
        {allCountries.map(c =>
          <option key = {c} value={c}>
            {c}
          </option>
        )}
      </select>
      <label>Year:</label>
      <select name="start" value={startYear} onChange={handleYearChange}>
        <option value="">
          {defaultYear ? defaultYear : '-- Start Year --'}
        </option>
        {years.map(y => <option key={y} value={y}>{y}</option>)}
      </select>

      <span>–</span>
      { allowRange &&
        <select name="end" value={endYear} onChange={handleYearChange}>
          <option value="">-- End Year (optional) --</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      }
    </div>
  );
}

import '../CountryYearSelector.css';
import { useState, useEffect } from 'react';

export default function CountryYearSelector({ onSelectionChange }) {
  const [allCountries, setAllCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');

  // const [error, setError] = useState(null);

  const validYears = [];
  for(var i = 2000; i <= 2022; i++){
    validYears.push(i);
  }

  useEffect(() => {
    fetch('/api/countries/names').
      then(res => {
        if(!res.ok){
          throw new Error(`Error: ${res.status} ${res.statusText}`);
        }
        return res.json();
      }).
      then(data => {
        setAllCountries(data);
        // setError(null);
      }).
      catch(err => {
        console.error('Failed to fetch countries:', err);
        // setError(err.message);
      });
  }, []);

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
    onSelectionChange({
      selectedCountry: country,
      startYear: start,
      endYear: end
    });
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
      <label>Year (or range):</label>
      <select name="start" value={startYear} onChange={handleYearChange}>
        <option value="">-- Start Year --</option>
        {validYears.map(y => <option key={y} value={y}>{y}</option>)}
      </select>

      <span>–</span>

      <select name="end" value={endYear} onChange={handleYearChange}>
        <option value="">-- End Year (optional) --</option>
        {validYears.map(y => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}

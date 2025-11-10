import { useState, useEffect } from 'react';
import './HomePage.css';

function HomePage() {
  
  // Stores country data from our /api/countries API 
  const [countries, setCountries] = useState([]);

  // This will be used to determine whether data is fetched or not 
  const [loading, setLoading] = useState(true);

  // If data cannot be fetched error messages stored here 
  const [error, setError] = useState(null);

  // In /api/countries all the countries return the most recent year 2022
  // Hence the default to useState 2022
  const [year, setYear] = useState(2022);
  
  // sortConfig will be used to track which column is being sorted and in which direction
  // ascending or descending 
  const [sortConfig, setSortConfig] = useState({key: null, direction: 'asc'});
  
  // Stores what the user will type in the search box to be used by sortConfig later on
  const [searchTerm, setSearchTerm] = useState('');


  // Data fetching of countires with useEffect, which triggers fetchCountries 
  // Once the year changes
  // When the component loads, fetchCountries runs
  // When year changes fetchCountries runs again
  useEffect(() => {
    fetchCountries();
  }, [year]);

  const fetchCountries = async() => {
    try {
      // Year changes, start loading the data
      setLoading(true);

      // Waits for a year parameter from the api endpoint, if none given
      // server defaults to 2022
      const response = await fetch(`/api/countries/?year=${year}`);

      // Result given in JSON
      const result = await response.json();

      // The returned json has a success attribute
      // If TRUE, setCountries called for countries
      if (result.sucess) {
        // Returned JSON has a data attribute containing countries
        setCountries(result.data);
        setError(null);
      } else {
        setError('Failed to load countries data');
      }
    } catch (error) {
      setError('Error conneting to server');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Sorting logic defined here which takes in a key 
  // Logic here, can sort by population, CO2 and so on using metrics our endpoint returns
  // If user clicks Population and the key is currently population
  // Switches the directional sort from asc -> desc or vice-versa
  // Depending on the state of direction in the if bracket
  // If the key selected is different like CO2, resets key to a new value
  // And a new view using that filter is shown
  const handleSort = (key) => {
    // Default direction is ascending for sorting fpr the year 
    let direction = 'asc';

    if (sortConfig.key === key && sortConfig.direction === 'asc' {
      direction = 'desc';
    }
    setSortConfig({ key, direction }); 
  };

}

export default HomePage;
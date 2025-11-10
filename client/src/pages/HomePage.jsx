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
    
    } catch (error) {

    } finally {

    }
  };

}

export default HomePage;
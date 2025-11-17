import { useState, useEffect, useCallback } from 'react';

export function useCountriesData() {
  // State
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [year, setYear] = useState(2022);
  const [sortConfig, setSortConfig] = useState({key: null, direction: 'asc'});

  // Search term is supposed to only update when the button associated is clicked
  const [searchTerm, setSearchTerm] = useState('');
  const [globalStats, setGlobalStats] = useState({
    avgLifeExpectancy: '0',
    avgCo2PerCapita: '0',
    totalPopulation: 0,
    totalCo2: '0'
  });
  const [totalCount, setTotalCount] = useState(0);

  // API Calls
  const fetchStatistics = useCallback(async() => {
    try {
      const response = await fetch(`/api/countries/stats?year=${year}`);
      const result = await response.json();
      if (result.success) {
        setGlobalStats(result.data);
      }
    } catch (error) {
      console.error('Error fetching statistics', error);
    }
  }, [year]);

  const fetchCountries = useCallback(async() => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        year: year.toString()
      });

      if (searchTerm) {
        params.append('search', searchTerm);
      }

      if (sortConfig.key) {
        params.append('sortBy', sortConfig.key);
        params.append('sortOrder', sortConfig.direction);
      }

      const response = await fetch(`/api/countries/?${params.toString()}`);
      const result = await response.json();

      if (result.success) {
        setCountries(result.data);
        
        if (searchTerm) {
          const totalResponse = await fetch(`/api/countries/?year=${year}`);
          const totalResult = await totalResponse.json();
          if (totalResult.success) {
            setTotalCount(totalResult.count);
          }
        } else {
          setTotalCount(result.count);
        }
        setError(null);
      } else {
        setError('Failed to load countries data');
      }
    } catch (error) {
      setError('Error connecting to server');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [year, searchTerm, sortConfig.key, sortConfig.direction]);

  // Effects 
  useEffect(() => {
    fetchCountries();
  }, [fetchCountries]);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  // Handlers 
  const handleSort = useCallback((key) => {
    setSortConfig(prevConfig => {
      let direction = 'asc';
      if (prevConfig.key === key && prevConfig.direction === 'asc') {
        direction = 'desc';
      }
      return { key, direction };
    });
  }, []);

  const handleYearChange = useCallback((newYear) => {
    setYear(parseInt(newYear));
  }, []);

  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  // Returns the Data
  return {
    countries,
    loading,
    error,
    year,
    searchTerm,
    sortConfig,
    globalStats,
    totalCount,
    
    // Handlers
    handleSort,
    handleYearChange,
    handleSearch
  };
}
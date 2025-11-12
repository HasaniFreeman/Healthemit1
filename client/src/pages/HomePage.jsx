
// Homepage was separated into multiple components to faciliate integration
import { useState, useEffect, useCallback } from 'react';
import './HomePage.css';
import HeroSection from '../components/HeroSection';
import IntroSection from '../components/IntroSection';
import DataAttributionSection from '../components/DataAttributionSection';
import GlobalStatsSection from '../components/GlobalStatsSection';
import WorldMapSection from '../components/WorldMapSection';
import DataExplorerSection from '../components/DataExplorerSection';
import Footer from '../components/Footer';

function HomePage() {

  // States
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [year, setYear] = useState(2022);
  const [sortConfig, setSortConfig] = useState({key: null, direction: 'asc'});
  const [searchTerm, setSearchTerm] = useState('');
  const [globalStats, setGlobalStats] = useState({
    avgLifeExpectancy: '0',
    avgCo2PerCapita: '0',
    totalPopulation: 0,
    totalCo2: '0'
  });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [totalCount, setTotalCount] = useState(0);

  // Debounce, doesn't work for now need to refactor this for Phase 3
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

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

      if (debouncedSearch) {
        params.append('search', debouncedSearch);
      }

      if (sortConfig.key) {
        params.append('sortBy', sortConfig.key);
        params.append('sortOrder', sortConfig.direction);
      }

      const response = await fetch(`/api/countries/?${params.toString()}`);
      const result = await response.json();

      if (result.success) {
        setCountries(result.data);
        
        if (debouncedSearch) {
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
  }, [year, debouncedSearch, sortConfig.key, sortConfig.direction]);

  useEffect(() => {
    fetchCountries();
  }, [fetchCountries]);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  // Handlers 
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction }); 
  };

  const handleYearChange = (newYear) => {
    setYear(parseInt(newYear));
  };

  const handleSearchChange = (term) => {
    setSearchTerm(term);
  };

  // Loading state
  if (loading) {
    return (
      <div className="home-page">
        <div className="loading">Loading countries data...</div>
      </div>
    );
  }

  // Error state 
  if (error) {
    return (
      <div className="home-page">
        <div className="error">
          <h2>Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <HeroSection />
      
      <IntroSection />
      
      <DataAttributionSection />
      
      <GlobalStatsSection 
        year={year} 
        globalStats={globalStats} 
      />
      
      <WorldMapSection 
        year={year} 
        countries={countries} 
      />
      
      <DataExplorerSection
        year={year}
        countries={countries}
        totalCount={totalCount}
        searchTerm={searchTerm}
        sortConfig={sortConfig}
        onYearChange={handleYearChange}
        onSearchChange={handleSearchChange}
        onSort={handleSort}
      />
      
      <Footer />
    </div>
  );
}

export default HomePage;
import { useState, useEffect, useCallback } from 'react'; 
import './HomePage.css';
import HeroSection from '../components/HeroSection';
import IntroSection from '../components/IntroSection';
import DataAttributionSection from '../components/DataAttributionSection';
import GlobalStatsSection from '../components/GlobalStatsSection';
import WorldMapSection from '../components/WorldMapSection';
import DataExplorerSection from '../components/DataExplorerSection';
import ComparisonChart from '../components/ComparisonChart';
import Footer from '../components/Footer';
import Comparison from './Comparison';

/**
 * HomePage Component
 * 
 * Main landing page for the HealthEmit application. Displays CO2 emissions
 * and global health data visualization with interactive filtering, sorting,
 * and searching capabilities.
 * 
 * Features:
 * - Hero banner with app title
 * - Introduction and usage instructions
 * - Data source attribution
 * - Global statistics overview
 * - Interactive world map with country markers
 * - Searchable and sortable country data table
 * - Year selection (2000-2022)
 * - Country profile view
 * - Country comparison chart
 * 
 * @component
 * @returns {JSX.Element} Complete home page with all sections
 */
function HomePage() {

  // Shared state, used by multiple components 
  // World Map, Data Explorer Section, Global Stats Section
  const [year, setYear] = useState(2022);
  const [countries, setCountries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // UI state (error, loading states)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetch countries data based on current filters
   */
  const fetchCountries = useCallback(async () => {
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

  // Fetch countries when filters change
  useEffect(() => {
    fetchCountries();
  }, [fetchCountries]);

  /**
   * Handle column sorting in table
   * @param {string} key - Column key to sort by
   */
  const handleSort = useCallback((key) => {
    setSortConfig(prevConfig => {
      let direction = 'asc';
      if (prevConfig.key === key && prevConfig.direction === 'asc') {
        direction = 'desc';
      }
      return { key, direction };
    });
  }, []);

  /**
   * Handle year selection change
   * @param {number|string} newYear - Selected year
   */
  const handleYearChange = useCallback((newYear) => {
    setYear(parseInt(newYear));
  }, []);

  /**
   * Handle search term change
   * @param {string} term - Search term
   */
  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  return (
    <div className="home-page">
      <HeroSection />

      <IntroSection />

      <DataAttributionSection />

      {/* Sends a shared year state */}
      <GlobalStatsSection year={year} />

      {/* Receives shared state of year and countries */}
      <WorldMapSection year={year} countries={countries} />

      <DataExplorerSection
        year={year}
        countries={countries}
        searchTerm={searchTerm}
        sortConfig={sortConfig}
        onYearChange={handleYearChange}
        onSearch={handleSearch}
        onSort={handleSort}
      />

      <ComparisonChart />
      <Comparison />

      <Footer />
    </div>
  );
}

export default HomePage;
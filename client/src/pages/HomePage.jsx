import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import './HomePage.css';
import HeroSection from '../components/HeroSection';
import IntroSection from '../components/IntroSection';
import DataAttributionSection from '../components/DataAttributionSection';
import GlobalStatsSection from '../components/GlobalStatsSection';
import DataExplorerSection from '../components/DataExplorerSection';
import ComparisonChart from '../components/ComparisonChart';
import Footer from '../components/Footer';
import Comparison from '../components/Comparison';
import YearSelector from '../components/YearSelector';

const WorldMap = lazy(() => import('../components/WorldMapSection'));
/**
 * HomePage Component
 * 
 * Main landing page for the HealthEmit application. Displays CO2 emissions
 * and global health data visualization with interactive filtering, sorting,
 * and searching capabilities.
 * 
 * Manages shared state across multiple child components:
 * - Year selection (affects GlobalStats, WorldMap, DataExplorer)
 * - Countries data (affects WorldMap, DataExplorer)
 * - Sort configuration (affects DataExplorer table)
 * 
 * Features:
 * - Hero banner with app title
 * - Introduction and usage instructions
 * - Data source attribution
 * - Global statistics overview
 * - Interactive world map with country markers
 * - Searchable and sortable country data table
 * - Year selection (2000-2022)
 * - Country comparison interface
 * 
 * @component
 * @returns {JSX.Element} Complete home page with all sections
 */
function HomePage() {
  // Shared state year, countries and sortConfig
  const [validYears, setValidYears] = useState([]);
  const [countryNames, setCountryNames] = useState([]); 
  const [year, setYear] = useState(2022);

  const [countries, setCountries] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/countries/names').
      then(res => {
        if(!res.ok){
          throw new Error(`Error: ${res.status} ${res.statusText}`);
        }
        return res.json();
      }).
      then(result => {
        setCountryNames(result.data);
      }).
      catch(err => {
        console.error('Failed to fetch countries:', err);
      });
  }, []);

  useEffect(() => {
    fetch('/api/countries/years').
      then(res => {
        if(!res.ok){ 
          throw new Error(`Error: ${res.status} ${res.statusText}`);
        }
        return res.json();
      }).
      then(result => {
        setValidYears(result.data);
      }).
      catch(err => {
        console.error('Failed to fetch years:', err);
      });
  }, []);



  /**
   * Fetch countries data based on current year and sort configuration
   */
  const fetchCountries = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        year: year.toString()
      });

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
  }, [year, sortConfig]);

  // Fetch countries when year or sort changes
  useEffect(() => {
    fetchCountries();
  }, [fetchCountries]);

  /**
   * Handle column sort in table
   * @param {string} key - Column key to sort by
   */
  const handleSort = (key) => {
    setSortConfig(prevConfig => {
      let direction = 'asc';
      if (prevConfig.key === key && prevConfig.direction === 'asc') {
        direction = 'desc';
      }
      return { key, direction };
    });
  };

  /**
   * Handle year selection change
   * @param {number|string} newYear - Selected year
   */
  const handleYearChange = newYear => {
    setYear(parseInt(newYear));
  };


  return (
    <div className="home-page">
      <HeroSection />

      <IntroSection />

      <DataAttributionSection />

      {/* Made the loading indicator inline when fetching data */}
      {loading && 
        <div className="inline-loading">
          Updating data...
        </div>
      }

      {/* Made the error inline when there's an error */}
      {error && 
        <div className="inline-error">
          Error: {error} 
        </div>
      }

      <YearSelector   
        validYears={validYears}
        selectedYear={year}
        onYearChange={handleYearChange}
      />

      {!loading && !error && 
        <GlobalStatsSection year={year} />
      }

      {!loading && !error && 
        <DataExplorerSection
          year={year}
          countries={countries}
          sortConfig={sortConfig}
          onYearChange={handleYearChange}
          onSort={handleSort}
        />
      }

      {!loading && !error && 
        <Suspense fallback={<div className="error-container">Loading map…</div>}>
          <WorldMap year={year} countries={countries} />
        </Suspense>
      }

      <ComparisonChart countryNames={countryNames} validYears={validYears} />

      <Comparison countryNames={countryNames} validYears={validYears}/>

      <Footer />
    </div>
  );
}

export default HomePage;
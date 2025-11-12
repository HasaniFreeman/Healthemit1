import './HomePage.css';
import { useCountriesData } from '../hooks/useCountriesData';
import HeroSection from '../components/HeroSection';
import IntroSection from '../components/IntroSection';
import DataAttributionSection from '../components/DataAttributionSection';
import GlobalStatsSection from '../components/GlobalStatsSection';
import WorldMapSection from '../components/WorldMapSection';
import DataExplorerSection from '../components/DataExplorerSection';
import Footer from '../components/Footer';

/**
 * HomePage zero state variables
 * All state and logic is handled by the useCountriesData custom hook
 */
function HomePage() {
  // Get all data and handlers from custom hook
  const data = useCountriesData();

  // Loading state
  if (data.loading) {
    return (
      <div className="home-page">
        <div className="loading">Loading countries data...</div>
      </div>
    );
  }

  // Error state
  if (data.error) {
    return (
      <div className="home-page">
        <div className="error">
          <h2>Error</h2>
          <p>{data.error}</p>
        </div>
      </div>
    );
  }

  // Main content
  return (
    <div className="home-page">
      <HeroSection />
      
      <IntroSection />
      
      <DataAttributionSection />
      
      <GlobalStatsSection 
        year={data.year} 
        globalStats={data.globalStats} 
      />
      
      <WorldMapSection 
        year={data.year} 
        countries={data.countries} 
      />
      
      <DataExplorerSection
        year={data.year}
        countries={data.countries}
        totalCount={data.totalCount}
        searchTerm={data.searchTerm}
        sortConfig={data.sortConfig}
        onYearChange={data.handleYearChange}
        onSearchChange={data.handleSearchChange}
        onSort={data.handleSort}
      />
      
      <Footer />
    </div>
  );
}

export default HomePage;
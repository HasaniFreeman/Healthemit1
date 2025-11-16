import './HomePage.css';
import { useState, useEffect } from 'react';
import { useCountriesData } from '../hooks/useCountriesData';
import HeroSection from '../components/HeroSection';
import IntroSection from '../components/IntroSection';
import DataAttributionSection from '../components/DataAttributionSection';
import GlobalStatsSection from '../components/GlobalStatsSection';
import WorldMapSection from '../components/WorldMapSection';
import DataExplorerSection from '../components/DataExplorerSection';
import CountryProfile from './CountryProfile.jsx';
import CountryYearSelector from '../components/CountryYearSelector';
import ComparisonChart from '../components/ComparisonChart';
import Footer from '../components/Footer';
import { memo } from 'react';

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


// Memoize dynamic component of world map, and data explorer section
const MemoizedWorldMapSection = memo(WorldMapSection);
const MemoizedDataExplorerSection = memo(DataExplorerSection);



function HomePage() {
  const data = useCountriesData();
  const [selection, setSelection] = useState({
    selectedCountry: '',
    startYear: '',
    endYear: ''
  });
  const [chartData, setChartData] = useState([]);

  // Fetch data when selection changes
  useEffect(() => {
    const { selectedCountry, startYear, endYear } = selection;

    if (!selectedCountry || !startYear) return;

    const fetchData = async () => {
      try {
        let response;
        if (!endYear) {
          // Single year → fetch one document
          response = await fetch(`/api/countries/${selectedCountry}/${startYear}`);
          const json = await response.json();
          if (json.success) {
            setChartData([json.data]);
          }
        } else {
          // Year range → fetch multiple
          // eslint-disable-next-line max-len
          response = await fetch(`/api/countries/${selectedCountry}?startYear=${startYear}&endYear=${endYear}`);
          const json = await response.json();
          if (json.success){
            setChartData(json.data);
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [selection]);


  if (data.loading) {
    return (
      <div className="home-page">
        <div className="loading">Loading countries data...</div>
      </div>
    );
  }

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

  return (
    <div className="home-page">
      <HeroSection />

      <IntroSection />

      <DataAttributionSection />

      <GlobalStatsSection
        year={data.year}
        globalStats={data.globalStats}
      />

      <MemoizedWorldMapSection
        year={data.year}
        countries={data.countries}
      />

      <MemoizedDataExplorerSection
        year={data.year}
        countries={data.countries}
        totalCount={data.totalCount}
        searchTerm={data.searchTerm}
        sortConfig={data.sortConfig}
        onYearChange={data.handleYearChange}
        onSearchChange={data.handleSearchChange}
        onSort={data.handleSort}
      />

      <CountryProfile />

      <CountryYearSelector onSelectionChange={setSelection} />
      <ComparisonChart data={chartData}/>

      <Footer />
    </div>
  );
}

export default HomePage;
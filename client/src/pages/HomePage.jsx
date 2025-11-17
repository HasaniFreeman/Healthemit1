import './HomePage.css';
import { useState, useEffect } from 'react';
import { useCountriesData } from '../hooks/useCountriesData';
import HeroSection from '../components/HeroSection';
import IntroSection from '../components/IntroSection';
import DataAttributionSection from '../components/DataAttributionSection';
import GlobalStatsSection from '../components/GlobalStatsSection';
import WorldMapSection from '../components/WorldMapSection';
import DataExplorerSection from '../components/DataExplorerSection';
import CountryYearSelector from '../components/CountryYearSelector';
import ComparisonChart from '../components/ComparisonChart';
import Footer from '../components/Footer';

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
  const data = useCountriesData();

  return (
    <div className="home-page">
      <HeroSection />

      <IntroSection />

      <DataAttributionSection />

      <GlobalStatsSection
        year={data.year}
      />

      <WorldMapSection
        year={data.year}
        countries={data.countries}
      />

      <DataExplorerSection
        year={data.year}
        countries={data.countries}
        searchTerm={data.searchTerm}
        sortConfig={data.sortConfig}
        onYearChange={data.handleYearChange}
        onSearch={data.handleSearch}
        onSort={data.handleSort}
      />
      
      <ComparisonChart />

      <Footer />
    </div>
  );
}

export default HomePage;
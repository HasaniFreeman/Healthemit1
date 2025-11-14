import { useState, useEffect } from 'react';
import { useCountriesData } from '../hooks/useCountriesData';

function Comparison({ country1, year }) {
  const { globalStats, year: currentYear } = useCountriesData();
  // State for selected countries - initialize from props or defaults
  const [selectedCountry1, setSelectedCountry1] = useState(country1 || '');
  const [selectedCountry2, setSelectedCountry2] = useState('');
  const [selectedYear, setSelectedYear] = useState(year || currentYear);

  // State for fetched data
  const [country1Data, setCountry1Data] = useState(null);
  const [country1Health, setCountry1Health] = useState(null);
  const [country2Data, setCountry2Data] = useState(null);
  const [country2Health, setCountry2Health] = useState(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [allCountries, setAllCountries] = useState([]);
  // Global stats for the year 
  const globalTotalPopulation = globalStats.totalPopulation;
  const globalTotalCo2 = parseFloat(globalStats.totalCo2);

  const calculatePopShare = (countryPopulation) => {
    return ((countryPopulation / globalTotalPopulation) * 100).toFixed(2);
  };



  // Fetch list of available countries
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch('/api/countries/names');
        const countries = await response.json();
        setAllCountries(countries);
      } catch (err) {
        console.error('Failed to fetch countries:', err);
      }
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    
    const fetchCountryData = async (country, setData, setHealth) => {
      try {
        const totalsResponse = await fetch(`/api/countries/${country}/${selectedYear}/totals`);
        const totalsData = await totalsResponse.json();
        if (totalsData.success) {
          setData(totalsData.data);
        }else{
          throw new Error(`No data for ${country}`);
        }
        const healthResponse = await fetch(`/api/countries/${country}/${selectedYear}`);
        const healthData = await healthResponse.json();
        if (healthData.success) {
          setHealth(healthData.data);
        }else{
          throw new Error(`No data Health Data for ${country}`);
        }
      } catch (err) {
        throw err;
      }
    };

    if(selectedCountry1 && selectedCountry2){
      setLoading(true);
      setError(null);

      Promise.all([
        fetchCountryData(selectedCountry1, setCountry1Data, setCountry1Health),
        fetchCountryData(selectedCountry2, setCountry2Data, setCountry2Health),
      ]).catch((err)=>{
        setError(err.message);
      }).finally(()=>{
        setLoading(false);
      });
    }else{
      setCountry1Data(null);
      setCountry2Data(null);
      setCountry1Health(null);
      setCountry2Health(null);
    }
  }, [selectedCountry1, selectedCountry2, selectedYear]);
  // Handel country selection and year change
  // Generate year options
  const yearOptions = [];
  for (let i = 2000; i <= 2022; i++) {
    yearOptions.push(i);
  }

}
    
    

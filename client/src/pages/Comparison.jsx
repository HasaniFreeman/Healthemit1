import { useState, useEffect } from 'react';
import { useCountriesData } from '../hooks/useCountriesData';

function Comparison({ country1, year }) {
  const { globalStats, year: currentYear } = useCountriesData();
  // State for selected countries - initialize from props or defaults
  const [selectedCountry1, setSelectedCountry1] = useState(country1 || '');
  const [selectedCountry2, setSelectedCountry2] = useState('');
  const [selectedYear, setSelectedYear] = useState(year || currentYear);

// UI state
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [allCountries, setAllCountries] = useState([]);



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
            const totalsResposnse = await fetch(`/api/countries/${country}/${selectedYear}/totals`);
            const totalsData = await totalsResponse.json();
            if (totalsData.sucess) {
                setData(totalsData.data);
            }else{
                throw new Error('No data for ${country}}');
            }
            const healthResponse = await fetch(`/api/countries/${country}/${selectedYear}`);
            const healthData = await healthResponse.json();
            if (healthData.sucess) {
                setHealth(healthData.data);
            }else{
                throw new Error('No data for ${country}}');
            }
        } catch (e) {
            // em
        }
    };
        
        })
    }
    

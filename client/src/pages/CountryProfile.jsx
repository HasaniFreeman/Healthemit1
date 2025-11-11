import { useState, useEffect } from 'react';

export default function CountryProfile() {
  const [country, setCountry] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [countries, setCountries] = useState([]);

  const fetchCountries = async () => {
    try {
      const response = await fetch('/api/countries');
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const body = await response.json();
      setCountries(Array.isArray(body.data) ? body.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load countries.');
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountryTrends = async (selectedCountry, selectedStart, selectedEnd) => {
    if (!selectedCountry || !selectedStart || !selectedEnd) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const queryParams =
        `startYear=${encodeURIComponent(selectedStart)}` +
        `&endYear=${encodeURIComponent(selectedEnd)}`;

      const response = await fetch(
        `/api/countries/${encodeURIComponent(selectedCountry)}?${queryParams}`
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const body = await response.json();
      setTrends(Array.isArray(body.data) ? body.data : []);
    } catch (err) {
      setTrends(null);
      setError(err.message || 'Failed to load country trends.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountryTrends(country, startYear, endYear);
  }, [country, startYear, endYear]);

 

  return (
    <main>
      <h1>Country Profile</h1>
      <section>
        <p>getting started...</p>
      </section>
    </main>
  );
}


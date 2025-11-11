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

  return (
    <main>
      <h1>Country Profile</h1>
      <section>
        <p>getting started...</p>
        <p>Countries loaded: {countries.length}</p>
      </section>
    </main>
  );
}


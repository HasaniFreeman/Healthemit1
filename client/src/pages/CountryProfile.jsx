import { useState, useEffect } from 'react';

export default function CountryProfile() {
  const [country, setCountry] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 
  }, []);

  return (
    <main>
      <h1>Country Profile</h1>
      <section>
        <p>getting started...</p>
      </section>
    </main>
  );
}


import { useState, useEffect } from 'react';

function CountryData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3000/api/countries/Canada/2020').
      then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }
        return response.json();
<<<<<<< HEAD
      })
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
=======
      }).
      then((json) => {
        setData(json);
        setLoading(false);
      }).
      catch((err) => {
>>>>>>> 962464e8d5776350f7bcee6107da4ad78cc1fd40
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!data || !data.success) {
    return <div>No data available</div>;
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h2>Country Data</h2>
      <p><strong>Country:</strong> {data.data.country}</p>
      <p><strong>Year:</strong> {data.data.year}</p>
      <p><strong>CO2:</strong> {data.data.co2}</p>
      <p><strong>Life Expectancy:</strong> {data.data.life_expectancy}</p>
    </div>
  );
}

export default CountryData;

import reactLogo from './assets/react.svg';
import healthLogo from '/healthicon.svg';
import './App.css';
import CountryData from './CountryData';
import { useState, useEffect } from 'react';
function App() {
  const [selection, setSelection] = useState({
    selectedCountry: '',
    startYear: '',
    endYear: ''
  });

  const [chartData, setChartData] = useState([]);

  // Fetch data when selection changes
  useEffect(() => {
    const { selectedCountry, startYear, endYear } = selection;
    if (!selectedCountry || !startYear) return; // not enough info yet

    const fetchData = async () => {
      try {
        let response;
        if (!endYear) {
          // Single year → fetch one document
          response = await fetch(`/api/${selectedCountry}/${startYear}`);
          const json = await response.json();
          if (json.success) {
            setChartData([
              {
                year: json.data.year,
                lifeExpectancy: json.data.lifeExpectancy,
                co2: json.data.co2
              }
            ]);
          }
        } else {
          // Year range → fetch multiple
          response = await fetch(`/api/${selectedCountry}/${startYear}-${endYear}`);
          const json = await response.json();
          if (json.success) setChartData(json.data);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [selection]);
  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={healthLogo} className="logo" alt="Health logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Health Emit</h1>
      <div className="card">
      
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
      
      {/* Stub component to demonstrate full-stack connection */}
      <CountryData />
    </>
  );
}

export default App;

import './App.css';
import HomePage from './pages/HomePage';
import { useState, useEffect } from 'react';
// I think it would be easier to do just like A2 for our App and add components after another
// Like TripPlanner, RouteData, Map and so on... 
// I don't think we ever learned navigation within React anyways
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
    <div className="app">
      <HomePage />
    </div>
  );
}

export default App;
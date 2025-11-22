import ReactApexChart from 'react-apexcharts';
import CountryYearSelector from './CountryYearSelector';
import { useState, useEffect } from 'react';
import './ComparisonChart.css';
/* eslint-disable max-len */
/**
 * ComparisonChart Component
 *
 * Displays a comparison chart of life expectancy, CO₂ emissions, and population
 * for a selected country and year (single year) or a range of years.
 *
 * The user chooses a country and either:
 *  - a **single year**, which produces a **bar chart** with three bars:
 *      • Life Expectancy  
 *      • CO₂ Emissions  
 *      • Population (scaled)
 *
 *  - a **range of years**, which produces a **line chart** with three lines:
 *      • Life Expectancy over time  
 *      • CO₂ Emissions over time  
 *      • Population over time
 *
 * Data is fetched dynamically from:
 *   - `/api/countries/:country/:year` for a single year
 *   - `/api/countries/:country?startYear=x&endYear=y` for ranges
 *
 * Population is converted to millions (single year) or millions/line series (range).
 *
 * @component
 * @returns {JSX.Element} A comparison chart with life expectancy, CO₂ emissions, and population.
 *
 * @example
 * // Single-year data example (returned by API)
 * {
 *   country: 'USA',
 *   year: 2020,
 *   lifeExpectancy: 78.5,
 *   co2: 5000,
 *   population: 331002651
 * }
 *
 * @example
 * // Multiple-year data example
 * [
 *   { country: 'USA', year: 2010, lifeExpectancy: 78.2, co2: 4700, population: 309000000 },
 *   { country: 'USA', year: 2015, lifeExpectancy: 78.7, co2: 4850, population: 321000000 },
 *   { country: 'USA', year: 2020, lifeExpectancy: 78.5, co2: 5000, population: 331000000 }
 * ]
 */

export default function ComparisonChart({countryNames, validYears}) {
  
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



  if (chartData.length === 0) {
    return(
      <div>
        <div className="section-info-box">
          <p className="section-info-text">
            <span className="emoji">🔍</span> See how life expectancy, population & CO₂ emissions correlate with each other! <span className="emoji">📊</span>
          </p>
        </div>
        <CountryYearSelector countryNames={countryNames} validYears={validYears} onSelectionChange={setSelection} />
      </div>
    );
  }

  // SINGLE YEAR → two bars
  if (chartData.length === 1) {
    const r = chartData[0];
    const series = [
      { name: 'Life Expectancy (yrs)', type: 'column', data: [Number(r.lifeExpectancy).toFixed(2)] },
      { name: 'CO₂ Emission (Tonnes)', type: 'column', data: [Number(r.co2).toFixed(2)] },
      { name: 'Population ', type: 'column', data: [Number(r.population / 10000000).toFixed(2)]}
    ];
    const options = {
      chart: { type: 'line', stacked: false },
      xaxis: { categories: [String(r.year)] },
      yaxis: [
        { title: { text: 'Life Expectancy' } },
        { opposite: true, title: { text: 'CO₂ Emission, Population (Million)' }},
      ],
      legend: { position: 'top' },
      title: { text: `${r.country} — ${r.year}` },
      dataLabels: { enabled: false },
    };
    return (
      <div>
        <div className="section-info-box">
          <p className="section-info-text">
            <span className="emoji">🔍</span> See how life expectancy, population & CO₂ emissions correlate with each other! <span className="emoji">📊</span>
          </p>
        </div>
        <CountryYearSelector countryNames = {countryNames} validYears={validYears} onSelectionChange={setSelection} />
        <div className="chart-container">
          <ReactApexChart options={options} series={series} type="line" height={600} width={900}/>
        </div>
      </div>
    );
  }
  // YEAR RANGE → two lines
  const categories = chartData.map(x => String(x.year));
  const series = [
    { name: 'Life Expectancy (yrs)', type: 'line', data: chartData.map(x => Number(x.lifeExpectancy).toFixed(2)) },
    { name: 'CO₂ Emission (tonnes)', type: 'line', data: chartData.map(x => Number(x.co2).toFixed(2)) },
    { name: 'Population ', type: 'line', data: chartData.map(x => [Number(x.population / 1000000).toFixed(2)])}
  ];
  const options = {
    chart: { type: 'line' },
    xaxis: { categories },
    yaxis: [
      { title: { text: 'Life Expectancy' } },
      { opposite: true, title: { text: 'CO₂ Emission, Population (Million)' } },
    ],
    legend: { position: 'top' },
    title: { text: `${chartData[0].country} — ${categories[0]}–${categories[categories.length - 1]}` },
    dataLabels: { enabled: false },
  };
  return (
    <div>
      <div className="section-info-box">
        <p className="section-info-text">
          <span className="emoji">🔍</span> See how life expectancy, population & CO₂ emissions correlate with each other! <span className="emoji">📊</span>
        </p>
      </div>
      <CountryYearSelector  countryNames={countryNames} validYears={validYears} onSelectionChange={setSelection} />
      <div className="chart-container">
        <ReactApexChart options={options} series={series} type="line" height={600} width={900}/>
      </div>
    </div>
  );
}
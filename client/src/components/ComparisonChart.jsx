import ReactApexChart from 'react-apexcharts';
import CountryYearSelector from './CountryYearSelector';
import { useState, useEffect } from 'react';
/* eslint-disable max-len */
/**
 * ComparisonChart Component
 * 
 * Displays a comparison chart of life expectancy and CO₂ emission data for a given country
 * and year (or range of years). The chart uses a mixed chart type with multiple Y-axes to 
 * show life expectancy and CO₂ emissions on separate scales.
 *
 * The chart adjusts based on whether a **single year** or a **range of years** is provided.
 * For a **single year**, it renders a bar chart with two bars (one for life expectancy and one 
 * for CO₂ emissions). For a **range of years**, it renders a line chart with two lines (one for 
 * each metric).
 * 
 * Guides used:
 * - https://apexcharts.com/react-chart-demos/mixed-charts/multiple-yaxis/
 * - https://apexcharts.com/react-chart-demos/column-charts/basic/
 *
 * @component
 * @param {Array} props.data - The data array containing the life expectancy and CO₂ emission data.
 *   Each object in the array should contain:
 *   - `country`: The country name (string).
 *   - `year`: The year of the data (number or string).
 *   - `lifeExpectancy`: The life expectancy in years (number).
 *   - `co2`: The CO₂ emissions in million tonnes (number).
 *
 * @returns {JSX.Element} A comparison chart (ApexCharts) with life expectancy and CO₂ emissions data.
 * 
 * @example
 * // Single year data
 * const singleYearData = [{
 *   country: 'USA',
 *   year: 2020,
 *   lifeExpectancy: 78.5,
 *   co2: 5000
 *   population: 100000
 * }];
 * return <ComparisonChart data={singleYearData} />;
 * 
 * // Multiple years data
 * const rangeData = [
 *   { country: 'USA', year: 2010, lifeExpectancy: 78.2, co2: 4700, population: 100000 },
 *   { country: 'USA', year: 2015, lifeExpectancy: 78.7, co2: 4850, population: 100023 },
 *   { country: 'USA', year: 2020, lifeExpectancy: 78.5, co2: 5000, population: 100032 },
 * ];
 * return <ComparisonChart data={rangeData} />;
 */

export default function ComparisonChart() {
  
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
      <div style={{ padding: 12, opacity: 0.7 }}>
        <CountryYearSelector onSelectionChange={setSelection} />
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
        <CountryYearSelector onSelectionChange={setSelection} />
        <ReactApexChart options={options} series={series} type="line" height={600} width={900}/>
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
      <CountryYearSelector onSelectionChange={setSelection} />
      <ReactApexChart options={options} series={series} type="line" height={600} width={900}/>
    </div>
  );
}
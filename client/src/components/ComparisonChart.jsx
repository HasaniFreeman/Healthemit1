/* eslint-disable max-len */
/* usingapexcharts to create comparison bar chart
 * & double axis line chart for life expectancy & CO2 data.
 * guides used to aid me: 
 * https://apexcharts.com/react-chart-demos/mixed-charts/multiple-yaxis/
 * https://apexcharts.com/react-chart-demos/column-charts/basic/
*/
import ReactApexChart from 'react-apexcharts';
export default function ComparisonChart({ data = [] }) {
  const items = Array.isArray(data) ? data : [];
  if (items.length === 0) {
    return <div style={{ padding: 12, opacity: 0.7 }}>Select a country and year(s)…</div>;
  }

  // SINGLE YEAR → two bars
  if (items.length === 1) {
    const r = items[0];
    const series = [
      { name: 'Life Expectancy (yrs)', type: 'column', data: [Number(r.lifeExpectancy).toFixed(2)] },
      { name: 'CO₂ Emission (million tonnes)', type: 'column', data: [Number(r.co2).toFixed(2)] },
    ];
    const options = {
      chart: { type: 'line', stacked: false },
      xaxis: { categories: [String(r.year)] },
      yaxis: [
        { title: { text: 'Life Expectancy' } },
        { opposite: true, title: { text: 'CO₂ Emission' } },
      ],
      legend: { position: 'top' },
      title: { text: `${r.country} — ${r.year}` },
      dataLabels: { enabled: false },
    };
    return <ReactApexChart options={options} series={series} type="line" height={340} width={520}/>;
  }
  // YEAR RANGE → two lines
  const categories = items.map(x => String(x.year));
  const series = [
    { name: 'Life Expectancy (yrs)', type: 'line', data: items.map(x => Number(x.lifeExpectancy).toFixed(2)) },
    { name: 'CO₂ Emission (million tonnes)', type: 'line', data: items.map(x => Number(x.co2).toFixed(2)) },
  ];
  const options = {
    chart: { type: 'line' },
    xaxis: { categories },
    yaxis: [
      { title: { text: 'Life Expectancy' } },
      { opposite: true, title: { text: 'CO₂ Emission' } },
    ],
    legend: { position: 'top' },
    title: { text: `${items[0].country} — ${categories[0]}–${categories[categories.length - 1]}` },
    dataLabels: { enabled: false },
  };
  return <ReactApexChart options={options} series={series} type="line" height={340} width={520} />;

}
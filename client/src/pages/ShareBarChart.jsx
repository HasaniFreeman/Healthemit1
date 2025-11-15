import Plot from 'react-plotly.js';
export default function ShareBarChart({
  country1Name,
  country2Name,
  country1Value,
  country2Value,
  color= 'orange',
}) {
  const data = [{
    type : 'bar',
    orientation: 'h',
    x: [parseFloat(country1Value) || 0,
      parseFloat(country2Value) || 0
    ],
    y: [country1Name, country2Name],
    marker: {
      color: color,
      line: {
        width: 0
      }
    },
    text: [
      `${country1Value}%`,
      `${country2Value}%`
    ],
    textposition: 'auto',
    name: title,
    showlegend: false
  ];
  
}
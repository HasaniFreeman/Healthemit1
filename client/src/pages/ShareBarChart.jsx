import Plot from 'react-plotly.js';

export default function ShareBarChart({
  countryName,
  percentageValue,
  title,
  color = '#3b82f6'
}) {
  const data = [{
    type: 'bar',
    orientation: 'h',
    x: [parseFloat(percentageValue) || 0],
    y: [''], 
    marker: {
      color: color,
      line: {
        width: 0
      }
    },
    text: [`${percentageValue}%`],
    textposition: 'auto',
    showlegend: false
  }];

  const layout = {
    title: {
      text: `${title}: ${percentageValue}%`,
      font: { 
        size: 14, 
        color: '#111827' 
      }
    },
    margin: {
      t: 50,
      r: 20,
      b: 30,
      l: 0 
    },
    height: 120,
    xaxis: {
      title: {
        text: 'Percentage (%)',
        font: { 
          size: 12, 
          color: '#111827' 
        }
      },
      range: [
        0, 
        Math.max(parseFloat(percentageValue) || 0, 10) * 1.2 
      ],
      tickfont: { 
        size: 11, 
        color: '#1f2937' 
      },
      showgrid: true,
      gridcolor: '#e5e7eb',
      zeroline: false
    },
    yaxis: {
      showticklabels: false,
      showgrid: false,
      showline: false,
      zeroline: false
    },
    // eslint-disable-next-line camelcase
    paper_bgcolor: 'transparent',
    // eslint-disable-next-line camelcase
    plot_bgcolor: 'transparent',
    font: { 
      family: 'inherit'
    },
    hovermode: 'closest'
  };

  const config = {
    responsive: true,
    displaylogo: false,
    displayModeBar: false,
    staticPlot: false
  };

  return (
    <div className="share-bar-chart">
      <Plot
        data={data}
        layout={layout}
        config={config}
        style={{ width: '100%', height: '100%' }}
        useResizeHandler
      />
    </div>
  );
}
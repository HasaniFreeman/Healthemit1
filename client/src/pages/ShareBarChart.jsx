import Plot from 'react-plotly.js';

export default function ShareBarChart({
  countryName,
  percentageValue,
  title,
  color = '#3b82f6'
}) {
  const data = [
    {
      type: 'bar',
      orientation: 'h',
      x: [100],
      y: [''], 
      marker: {
        color: '#e5e7eb',
        line: {
          width: 0
        },
      },
      text: [],
      textposition: 'none',
      showlegend: false
    },
    {
      type: 'bar',
      orientation: 'h',
      x: [parseFloat(percentageValue) || 0],
      y: [''], 
      marker: {
        color: color,
        line: {
          width: 0
        },
      },
      text: [],
      textposition: 'none',
      showlegend: false
    }
  ];

  const layout = {
    margin: {
      t: 10,
      r: 20,
      b: 30,
      l: 0 
    },
    height: 100,
    xaxis: {
      range: [
        0, 100
      ],
      tickfont: { 
        size: 11, 
        color: '#1f2937' 
      },
      showgrid: false,
      gridcolor: 'transparent',
      zeroline: false,
      showticklabels: false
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
    barmode: 'overlay',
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
      <div className="share-bar-chart-header">
        <div className="share-bar-chart-percentage">{percentageValue}%</div>
        <div className="share-bar-chart-title">{title}</div>
      </div>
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
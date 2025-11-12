import Plot from 'react-plotly.js';

export default function TrendCard({
  title,
  subtitle,
  years,
  series,
  yLabel,
  color,
  loading,
  error,
  emptyMessage
}) {
  const hasSeries =
    Array.isArray(years) &&
    Array.isArray(series) &&
    years.length > 0 &&
    series.some(value => value !== null && value !== undefined);

  const periodText =
    subtitle ??
    (hasSeries && years.length > 1
      ? `${years[0]} – ${years[years.length - 1]}`
      : undefined);

  let content;

  if (loading) {
    content = <p className="country-profile__empty">Loading…</p>;
  } else if (error) {
    content = (
      <p className="country-profile__empty" role="alert">
        {error}
      </p>
    );
  } else if (hasSeries) {
    content = (
      <Plot
        data={[
          {
            x: years,
            y: series,
            type: 'scatter',
            mode: 'lines+markers',
            name: title,
            line: { color, width: 3 },
            marker: { size: 6, color }
          }
        ]}
        layout={{
          margin: { t: 10, r: 20, b: 50, l: 60 },
          xaxis: {
            title: {
              text: 'Year',
              font: { color: '#111827', size: 12 }
            },
            tickformat: 'd',
            tickfont: { color: '#1f2937', size: 11 },
            zeroline: false
          },
          yaxis: {
            title: {
              text: yLabel,
              font: { color: '#111827', size: 12 }
            },
            tickfont: { color: '#1f2937', size: 11 },
            zeroline: false,
            rangemode: 'tozero'
          },
          hovermode: 'x unified',
          // eslint-disable-next-line camelcase
          paper_bgcolor: 'transparent',
          // eslint-disable-next-line camelcase
          plot_bgcolor: 'transparent',
          font: { family: 'inherit' },
          height: 320
        }}
        config={{ responsive: true, displaylogo: false, displayModeBar: false }}
        style={{ width: '100%', height: '100%' }}
        useResizeHandler
      />
    );
  } else {
    content = <p className="country-profile__empty">{emptyMessage}</p>;
  }

  return (
    <article className="country-profile__card">
      <header className="country-profile__card-header">
        <h2 className="country-profile__card-title">{title}</h2>
        {periodText && (
          <p className="country-profile__card-subtitle">{periodText}</p>
        )}
      </header>
      {content}
    </article>
  );
}



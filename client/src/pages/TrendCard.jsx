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
    }
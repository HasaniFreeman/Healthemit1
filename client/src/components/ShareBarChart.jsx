import ReactApexChart from 'react-apexcharts';


/**
 * A horizontal bar chart component that displays a percentage 
 * value with a visual bar representation.
 * Uses ApexCharts to render a single horizontal bar showing progress from 0-100%.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string|number} props.percentageValue - The percentage value to display (0-100)
 * @param {string} props.title - The title/label to display below the percentage
 * @param {string} [props.color='#3b82f6'] - The color of the progress bar (default: blue)
 * 
 * @example
 * // Basic usage
 * <ShareBarChart 
 *   percentageValue="75.5" 
 *   title="Market Share" 
 * />
 * 
 * @example
 * // With custom color
 * <ShareBarChart 
 *   percentageValue={42} 
 *   title="Completion Rate" 
 *   color="#10b981" 
 * />
 * 
 * @returns {JSX.Element} A bar chart visualization with percentage display
 */
export default function ShareBarChart({
  
  percentageValue,
  title,
  color = '#3b82f6'
}) {
  const series = [{
    name: 'Percentage',
    data: [parseFloat(percentageValue) || 0]
  }];

  const options = {
    chart: {
      type: 'bar',
      height: 100,
      toolbar: {
        show: false      
      },
      sparkline: {
        enabled: false
      }
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '60%',
        colors: {
          backgroundBarColors: ['#e5e7eb'],
          backgroundBarOpcity: 1,
        }
      }
    },
    colors: [color],
    dataLabels: {
      enabled: false
    },
    xaxis: {
      min: 0,
      max: 100,
      labels: {
        show: false
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    grid: {
      show: false,
      padding: {
        top: -10,
        bottom: -10,
        left: 0,
        right: 0
      }
    },
    tooltip: {
      enabled: true,
      y: {
        formatted: (val) => `${val.toFixed(2)}`
      }
    }
  };

  return (
    <div className="share-bar-chart">
      <div className="share-bar-chart-header">
        <div className="share-bar-chart-percentage">{percentageValue}%</div>
        <div className="share-bar-chart-title">{title}</div>
      </div>
      <ReactApexChart
        options={options}
        series={series}
        type="bar"
        height={100}
      />
    </div>
  );
}
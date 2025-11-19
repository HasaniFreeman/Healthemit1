import ReactApexChart from 'react-apexcharts';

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
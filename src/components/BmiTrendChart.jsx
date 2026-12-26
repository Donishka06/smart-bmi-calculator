import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatDisplayDate, formatShortDate } from '../utils/bmiCalculator';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler, Legend);

export default function BmiTrendChart({ records }) {
  // Chart reads left-to-right chronologically (oldest -> newest)
  const chronological = useMemo(
    () => [...records].sort((a, b) => a.date.localeCompare(b.date)),
    [records]
  );

  const chartData = useMemo(
    () => ({
      labels: chronological.map((r) => formatShortDate(r.date)),
      datasets: [
        {
          label: 'BMI Value',
          data: chronological.map((r) => r.bmi),
          borderColor: '#6d28d9',
          borderWidth: 3,
          tension: 0.36,
          fill: true,
          backgroundColor: (context) => {
            const { chart } = context;
            const { ctx, chartArea } = chart;
            if (!chartArea) {
              return 'rgba(124, 58, 237, 0.14)';
            }
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(124, 58, 237, 0.28)');
            gradient.addColorStop(0.65, 'rgba(30, 58, 138, 0.08)');
            gradient.addColorStop(1, 'rgba(30, 58, 138, 0.0)');
            return gradient;
          },
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#0f2557',
          pointBorderWidth: 2.5,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: '#7c3aed',
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 2.5,
        },
        {
          label: 'Healthy Upper Limit (24.9)',
          data: chronological.map(() => 24.9),
          borderColor: 'rgba(5, 150, 105, 0.55)',
          borderWidth: 1.5,
          borderDash: [6, 6],
          pointRadius: 0,
          pointHoverRadius: 0,
          fill: false,
        },
      ],
    }),
    [chronological]
  );

  const yBounds = useMemo(() => {
    const values = chronological.map((r) => r.bmi);
    if (values.length === 0) return { min: 18, max: 30 };
    const min = Math.floor(Math.min(...values, 20) - 1.5);
    const max = Math.ceil(Math.max(...values, 26) + 1.5);
    return { min: Math.max(12, min), max };
  }, [chronological]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            boxHeight: 8,
            padding: 16,
            color: '#475569',
            font: {
              family: 'Inter, system-ui, sans-serif',
              size: 12,
              weight: 600,
            },
          },
        },
        tooltip: {
          backgroundColor: '#0f2557',
          titleColor: '#ffffff',
          bodyColor: '#e2e8f0',
          padding: 12,
          cornerRadius: 10,
          displayColors: false,
          filter: (item) => item.datasetIndex === 0,
          callbacks: {
            title: (items) => {
              const rec = chronological[items[0]?.dataIndex];
              return rec ? formatDisplayDate(rec.date) : '';
            },
            label: (item) => {
              const rec = chronological[item.dataIndex];
              if (!rec) return '';
              return [
                `BMI: ${rec.bmi.toFixed(1)} (${rec.category})`,
                `Weight: ${rec.weight} kg  •  Height: ${rec.height} cm`,
              ];
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: '#64748b',
            font: {
              family: 'Inter, system-ui, sans-serif',
              size: 12,
              weight: 500,
            },
          },
        },
        y: {
          min: yBounds.min,
          max: yBounds.max,
          grid: {
            color: 'rgba(203, 213, 225, 0.5)',
            drawBorder: false,
          },
          ticks: {
            color: '#64748b',
            font: {
              family: 'Inter, system-ui, sans-serif',
              size: 12,
              weight: 500,
            },
          },
        },
      },
    }),
    [chronological, yBounds]
  );

  return (
    <div className="chart-container">
      <Line data={chartData} options={options} />
    </div>
  );
}

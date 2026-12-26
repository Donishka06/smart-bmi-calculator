import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Calculator,
  Calendar,
  Filter,
  History as HistoryIcon,
  RotateCcw,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { formatDisplayDate, toIsoDate } from '../utils/bmiCalculator';
import BmiBadge from '../components/BmiBadge';
import BmiTrendChart from '../components/BmiTrendChart';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';

const PRESET_FILTERS = [
  { key: 'all', label: 'All Time', days: null },
  { key: '7', label: 'Last 7 Days', days: 7 },
  { key: '30', label: 'Last 30 Days', days: 30 },
  { key: '90', label: 'Last 90 Days', days: 90 },
];

export default function History() {
  const { records, removeRecord, clearRecords, resetSampleRecords } = useAppData();

  const [preset, setPreset] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const handlePresetClick = (item) => {
    setPreset(item.key);
    if (item.days === null) {
      setFromDate('');
      setToDate('');
      return;
    }

    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - item.days);
    setFromDate(toIsoDate(start));
    setToDate(toIsoDate(end));
  };

  const handleDateChange = (type, value) => {
    setPreset('custom');
    if (type === 'from') setFromDate(value);
    if (type === 'to') setToDate(value);
  };

  const clearFilters = () => {
    setPreset('all');
    setFromDate('');
    setToDate('');
  };

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (fromDate && rec.date < fromDate) return false;
      if (toDate && rec.date > toDate) return false;
      return true;
    });
  }, [records, fromDate, toDate]);

  const summary = useMemo(() => {
    if (filteredRecords.length === 0) {
      return { avg: '—', min: '—', max: '—', delta: null };
    }
    const bmis = filteredRecords.map((r) => r.bmi);
    const avg = (bmis.reduce((sum, v) => sum + v, 0) / bmis.length).toFixed(1);
    const min = Math.min(...bmis).toFixed(1);
    const max = Math.max(...bmis).toFixed(1);

    const chronological = [...filteredRecords].sort((a, b) => a.date.localeCompare(b.date));
    const delta =
      chronological.length > 1
        ? Number((chronological[chronological.length - 1].bmi - chronological[0].bmi).toFixed(1))
        : null;

    return { avg, min, max, delta };
  }, [filteredRecords]);

  const hasActiveFilter = Boolean(fromDate || toDate || preset !== 'all');

  const handleConfirmDelete = async () => {
    if (!recordToDelete) return;
    await removeRecord(recordToDelete.id);
    setRecordToDelete(null);
  };

  const handleConfirmClearAll = async () => {
    await clearRecords();
    setConfirmClearAll(false);
  };

  return (
    <div className="history-stack">
      {/* Header */}
      <header className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">BMI History</h1>
          <p className="page-subtitle">
            Review past calculations, analyze your trend line, and filter records by date range.
          </p>
        </div>

        <div className="page-header-actions">
          {records.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmClearAll(true)}
            >
              <Trash2 size={15} />
              Clear All
            </button>
          )}
          <Link to="/" className="btn btn-primary btn-sm">
            <Calculator size={15} />
            New Calculation
          </Link>
        </div>
      </header>

      {/* Complete Empty State */}
      {records.length === 0 ? (
        <section className="card">
          <EmptyState
            icon={HistoryIcon}
            title="No BMI History Yet"
            description="You don't have any saved BMI measurements right now. Calculate your BMI on the Dashboard to start tracking your health trend over time."
            actions={
              <>
                <Link to="/" className="btn btn-primary">
                  <Calculator size={16} />
                  Go to BMI Calculator
                </Link>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={resetSampleRecords}
                >
                  <RotateCcw size={16} />
                  Restore Sample Data
                </button>
              </>
            }
          />
        </section>
      ) : (
        <>
          {/* Date Filter Card */}
          <section className="card" aria-label="Filter BMI history by date">
            <div className="filter-bar">
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 7,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: 'var(--navy-900)',
                    marginBottom: 10,
                  }}
                >
                  <Filter size={14} style={{ color: 'var(--purple-600)' }} />
                  Quick Date Range
                </div>
                <div className="preset-pills">
                  {PRESET_FILTERS.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`preset-pill${preset === item.key ? ' active' : ''}`}
                      onClick={() => handlePresetClick(item)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="date-range-group">
                <div className="date-input-field">
                  <label htmlFor="filter-from-date">From</label>
                  <input
                    id="filter-from-date"
                    type="date"
                    value={fromDate}
                    max={toDate || undefined}
                    onChange={(e) => handleDateChange('from', e.target.value)}
                  />
                </div>
                <div className="date-input-field">
                  <label htmlFor="filter-to-date">To</label>
                  <input
                    id="filter-to-date"
                    type="date"
                    value={toDate}
                    min={fromDate || undefined}
                    onChange={(e) => handleDateChange('to', e.target.value)}
                  />
                </div>
                {hasActiveFilter && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={clearFilters}
                    style={{ height: 38 }}
                  >
                    <RotateCcw size={14} />
                    Reset Filter
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Filtered Summary Stats */}
          <section className="stats-grid" style={{ marginBottom: 0 }}>
            <StatCard
              label="Matching Records"
              value={String(filteredRecords.length)}
              helper={`Of ${records.length} total saved`}
              icon={Calendar}
            />
            <StatCard
              label="Average BMI"
              value={summary.avg}
              helper="Across selected dates"
              icon={Activity}
              tone="purple"
            />
            <StatCard
              label="Lowest / Highest"
              value={filteredRecords.length > 0 ? `${summary.min} / ${summary.max}` : '—'}
              helper="BMI range in period"
              icon={TrendingDown}
              tone="green"
            />
            <StatCard
              label="Overall Change"
              value={
                summary.delta === null
                  ? '—'
                  : `${summary.delta > 0 ? '+' : ''}${summary.delta.toFixed(1)}`
              }
              helper={
                summary.delta === null
                  ? 'Need 2+ records'
                  : summary.delta < 0
                  ? 'Decreased over period'
                  : summary.delta > 0
                  ? 'Increased over period'
                  : 'Remained steady'
              }
              icon={summary.delta !== null && summary.delta <= 0 ? TrendingDown : TrendingUp}
              tone="blue"
            />
          </section>

          {filteredRecords.length === 0 ? (
            <section className="card">
              <EmptyState
                icon={Calendar}
                title="No Records in Selected Range"
                description="No BMI measurements match your current date filter. Try expanding the date window or clearing your filters."
                actions={
                  <button type="button" className="btn btn-primary" onClick={clearFilters}>
                    <RotateCcw size={16} />
                    Show All Records
                  </button>
                }
              />
            </section>
          ) : (
            <>
              {/* Chart.js Trend Card */}
              <section className="card" aria-labelledby="trend-chart-title">
                <div className="card-header">
                  <div>
                    <h2 id="trend-chart-title" className="card-title">
                      <span className="card-icon-badge purple">
                        <Activity size={18} />
                      </span>
                      BMI Trend Chart
                    </h2>
                    <p className="card-subtitle">
                      Visual progression of your Body Mass Index over the selected timeframe.
                    </p>
                  </div>
                </div>
                <BmiTrendChart records={filteredRecords} />
              </section>

              {/* Records Table (Desktop) + Cards (Mobile) */}
              <section className="card" aria-labelledby="history-table-title">
                <div className="card-header">
                  <div>
                    <h2 id="history-table-title" className="card-title">
                      <span className="card-icon-badge">
                        <HistoryIcon size={18} />
                      </span>
                      Recorded Measurements
                    </h2>
                    <p className="card-subtitle">
                      Sorted from most recent to oldest calculation.
                    </p>
                  </div>
                </div>

                {/* Desktop Table */}
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Weight</th>
                        <th>Height</th>
                        <th>BMI Value</th>
                        <th>Category</th>
                        <th style={{ textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRecords.map((rec) => (
                        <tr key={rec.id}>
                          <td style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                            {formatDisplayDate(rec.date)}
                          </td>
                          <td className="tabular-nums">{rec.weight} kg</td>
                          <td className="tabular-nums">{rec.height} cm</td>
                          <td>
                            <span className="bmi-table-value tabular-nums">
                              {Number(rec.bmi).toFixed(1)}
                            </span>
                          </td>
                          <td>
                            <BmiBadge bmi={rec.bmi} category={rec.category} />
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn btn-danger-ghost"
                              onClick={() => setRecordToDelete(rec)}
                              aria-label={`Delete record from ${formatDisplayDate(rec.date)}`}
                            >
                              <Trash2 size={15} />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="mobile-history-cards">
                  {filteredRecords.map((rec) => (
                    <div key={rec.id} className="history-mobile-card">
                      <div className="history-mobile-top">
                        <span style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: 14 }}>
                          {formatDisplayDate(rec.date)}
                        </span>
                        <BmiBadge bmi={rec.bmi} category={rec.category} />
                      </div>
                      <div className="history-mobile-metrics">
                        <div>
                          <div className="result-meta-label">BMI</div>
                          <div className="bmi-table-value tabular-nums">
                            {Number(rec.bmi).toFixed(1)}
                          </div>
                        </div>
                        <div>
                          <div className="result-meta-label">Weight</div>
                          <div className="result-meta-value tabular-nums">{rec.weight} kg</div>
                        </div>
                        <div>
                          <div className="result-meta-label">Height</div>
                          <div className="result-meta-value tabular-nums">{rec.height} cm</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => setRecordToDelete(rec)}
                        >
                          <Trash2 size={14} />
                          Delete Record
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </>
      )}

      {/* Confirm Single Delete */}
      <ConfirmDialog
        open={Boolean(recordToDelete)}
        title="Delete BMI Record?"
        message={
          recordToDelete
            ? `Are you sure you want to permanently remove the record from ${formatDisplayDate(
                recordToDelete.date
              )} (BMI ${Number(recordToDelete.bmi).toFixed(1)})?`
            : ''
        }
        confirmLabel="Delete Record"
        onConfirm={handleConfirmDelete}
        onCancel={() => setRecordToDelete(null)}
      />

      {/* Confirm Clear All */}
      <ConfirmDialog
        open={confirmClearAll}
        title="Clear All History?"
        message="This will remove all saved BMI records from your local history. You can restore sample data or add new calculations anytime."
        confirmLabel="Clear All Records"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
}

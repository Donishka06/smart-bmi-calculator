import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Calculator,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Ruler,
  Scale,
  Target,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import {
  calculateBmi,
  getBmiCategory,
  getHealthyWeightRange,
  toIsoDate,
  validateBmiInputs,
} from '../utils/bmiCalculator';
import StatCard from '../components/StatCard';
import LatestResultCard from '../components/LatestResultCard';
import HealthInfoCard from '../components/HealthInfoCard';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { profile, records, latestRecord, previousRecord, addRecord } = useAppData();

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState(profile?.height ? String(profile.height) : '');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [calculatedResult, setCalculatedResult] = useState(null);

  // Sync default height from profile when profile finishes loading or changes
  useEffect(() => {
    if (profile?.height && !height) {
      setHeight(String(profile.height));
    }
  }, [profile?.height]); // eslint-disable-line react-hooks/exhaustive-deps

  const firstName = profile?.fullName ? profile.fullName.trim().split(/\s+/)[0] : 'there';
  const activeResult = calculatedResult || latestRecord;
  const activeCategory = activeResult ? getBmiCategory(activeResult.bmi) : null;
  const referenceHeight = activeResult?.height || profile?.height || 168;
  const healthyRange = getHealthyWeightRange(referenceHeight);

  const handleCalculate = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validateBmiInputs(weight, height);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const bmiValue = calculateBmi(weight, height);
    if (bmiValue === null) {
      setSubmitError('Unable to calculate BMI from the provided values.');
      return;
    }

    try {
      setSubmitting(true);
      const saved = await addRecord({
        weight: Number(weight),
        height: Number(height),
        date: toIsoDate(),
      });
      setCalculatedResult(saved);
    } catch (err) {
      setSubmitError(err.message || 'Could not save BMI record. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setWeight('');
    setHeight(profile?.height ? String(profile.height) : '');
    setErrors({});
    setSubmitError('');
    setCalculatedResult(null);
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div>
      {/* Welcome Banner */}
      <section className="welcome-banner" aria-label="Welcome summary">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="welcome-eyebrow">
            <CalendarDays size={13} />
            {todayFormatted}
          </span>
          <h1 className="welcome-title">
            {getGreeting()}, {firstName}
          </h1>
          <p className="welcome-text">
            Monitor your Body Mass Index, log new measurements in seconds, and stay informed on your
            healthy weight range with clear clinical guidance.
          </p>
        </div>

        <div className="welcome-metrics">
          <div className="welcome-mini-stat">
            <div className="welcome-mini-label">Latest BMI</div>
            <div className="welcome-mini-value tabular-nums">
              {activeResult ? activeResult.bmi.toFixed(1) : '—'}
            </div>
          </div>
          <div className="welcome-mini-stat">
            <div className="welcome-mini-label">Target Range</div>
            <div className="welcome-mini-value tabular-nums">18.5–24.9</div>
          </div>
        </div>
      </section>

      {/* Summary KPI Row */}
      <section className="stats-grid" aria-label="Key health metrics">
        <StatCard
          label="Latest BMI"
          value={activeResult ? activeResult.bmi.toFixed(1) : '—'}
          helper={activeCategory ? activeCategory.label : 'Calculate to begin'}
          icon={Activity}
          tone="purple"
        />
        <StatCard
          label="Current Weight"
          value={activeResult ? `${activeResult.weight} kg` : '—'}
          helper={activeResult ? `At ${activeResult.height} cm height` : 'No weight recorded'}
          icon={Scale}
          tone="blue"
        />
        <StatCard
          label="Healthy Weight Goal"
          value={healthyRange ? `${healthyRange.min}–${healthyRange.max}` : '—'}
          helper={`kg for ${referenceHeight} cm height`}
          icon={Target}
          tone="green"
        />
        <StatCard
          label="Saved Records"
          value={String(records.length)}
          helper={
            <Link
              to="/history"
              style={{
                color: 'var(--purple-600)',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              View BMI History <ArrowRight size={13} />
            </Link>
          }
          icon={ClipboardList}
        />
      </section>

      {/* Main Calculator + Result Grid */}
      <section className="dashboard-grid">
        {/* BMI Calculator Form */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <span className="card-icon-badge">
                  <Calculator size={18} />
                </span>
                BMI Calculator
              </h2>
              <p className="card-subtitle">
                Enter your current measurements to compute and log your BMI.
              </p>
            </div>
          </div>

          {submitError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleCalculate} noValidate>
            <div className="form-grid">
              <div className="form-group full-width">
                <label htmlFor="weight-input" className="form-label">
                  <span>Weight</span>
                  <span className="form-label-optional">Range: 20 – 300 kg</span>
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Scale size={17} />
                  </span>
                  <input
                    id="weight-input"
                    type="number"
                    step="0.1"
                    min="20"
                    max="300"
                    inputMode="decimal"
                    placeholder="e.g. 64.5"
                    className={`form-input with-icon with-unit tabular-nums${
                      errors.weight ? ' has-error' : ''
                    }`}
                    value={weight}
                    onChange={(e) => {
                      setWeight(e.target.value);
                      if (errors.weight) setErrors((prev) => ({ ...prev, weight: '' }));
                    }}
                    aria-invalid={Boolean(errors.weight)}
                    aria-describedby={errors.weight ? 'weight-error' : undefined}
                  />
                  <span className="input-unit">kg</span>
                </div>
                {errors.weight && (
                  <span id="weight-error" className="form-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.weight}
                  </span>
                )}
              </div>

              <div className="form-group full-width">
                <label htmlFor="height-input" className="form-label">
                  <span>Height</span>
                  <span className="form-label-optional">Range: 80 – 250 cm</span>
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Ruler size={17} />
                  </span>
                  <input
                    id="height-input"
                    type="number"
                    step="0.1"
                    min="80"
                    max="250"
                    inputMode="decimal"
                    placeholder="e.g. 168"
                    className={`form-input with-icon with-unit tabular-nums${
                      errors.height ? ' has-error' : ''
                    }`}
                    value={height}
                    onChange={(e) => {
                      setHeight(e.target.value);
                      if (errors.height) setErrors((prev) => ({ ...prev, height: '' }));
                    }}
                    aria-invalid={Boolean(errors.height)}
                    aria-describedby={errors.height ? 'height-error' : undefined}
                  />
                  <span className="input-unit">cm</span>
                </div>
                {errors.height ? (
                  <span id="height-error" className="form-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.height}
                  </span>
                ) : (
                  profile?.height && (
                    <span className="form-hint">
                      Pre-filled from your{' '}
                      <Link to="/profile" style={{ color: 'var(--purple-600)', fontWeight: 600 }}>
                        profile height ({profile.height} cm)
                      </Link>
                      . You can adjust it anytime.
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={{ flex: 1, minWidth: 160 }}
              >
                <Calculator size={17} />
                {submitting ? 'Calculating…' : 'Calculate BMI'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleReset}>
                <RotateCcw size={16} />
                Reset
              </button>
            </div>
          </form>

          {calculatedResult && (
            <div
              className="alert alert-success"
              style={{ marginTop: 18, marginBottom: 0 }}
              role="status"
            >
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Calculation complete! Your BMI of{' '}
                <strong className="tabular-nums">{calculatedResult.bmi.toFixed(1)}</strong> (
                {calculatedResult.category}) has been added to your{' '}
                <Link to="/history" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                  BMI History
                </Link>
                .
              </span>
            </div>
          )}
        </div>

        {/* Latest / Calculated Result Card */}
        <LatestResultCard
          result={activeResult}
          previousResult={calculatedResult ? latestRecord : previousRecord}
          isFreshCalculation={Boolean(calculatedResult)}
        />
      </section>

      {/* Health Reference Section */}
      <HealthInfoCard activeCategoryKey={activeCategory?.key} />
    </div>
  );
}

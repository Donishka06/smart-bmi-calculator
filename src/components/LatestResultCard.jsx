import { ArrowDownRight, ArrowUpRight, Calendar, Minus, Scale, Sparkles } from 'lucide-react';
import {
  formatDisplayDate,
  getBmiCategory,
  getHealthyWeightRange,
} from '../utils/bmiCalculator';
import BmiBadge from './BmiBadge';
import BmiRangeIndicator from './BmiRangeIndicator';

export default function LatestResultCard({ result, previousResult, isFreshCalculation }) {
  if (!result) {
    return (
      <section className="card" aria-labelledby="latest-result-title">
        <div className="card-header">
          <div>
            <h2 id="latest-result-title" className="card-title">
              <span className="card-icon-badge purple">
                <Sparkles size={18} />
              </span>
              Latest BMI Result
            </h2>
            <p className="card-subtitle">Your calculated score and visual range will appear here.</p>
          </div>
        </div>

        <div className="result-card-empty">
          <div className="empty-state-icon" style={{ width: 54, height: 54 }}>
            <Scale size={24} />
          </div>
          <h3>No BMI Calculation Yet</h3>
          <p>
            Enter your weight in kilograms and height in centimetres, then click{' '}
            <strong>Calculate BMI</strong> to view your result and category.
          </p>
        </div>

        <div style={{ marginTop: 18 }}>
          <BmiRangeIndicator bmi={null} />
        </div>
      </section>
    );
  }

  const category = getBmiCategory(result.bmi);
  const healthyRange = getHealthyWeightRange(result.height);
  const delta =
    previousResult && previousResult.id !== result.id
      ? Number((result.bmi - previousResult.bmi).toFixed(1))
      : null;

  return (
    <section className="card" aria-labelledby="latest-result-title">
      <div className="card-header">
        <div>
          <h2 id="latest-result-title" className="card-title">
            <span className="card-icon-badge purple">
              <Sparkles size={18} />
            </span>
            {isFreshCalculation ? 'Calculated BMI Result' : 'Latest BMI Result'}
          </h2>
          <p className="card-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={13} />
            Recorded on {formatDisplayDate(result.date)}
          </p>
        </div>
        <BmiBadge bmi={result.bmi} category={category.label} />
      </div>

      <div className="result-score-box">
        <div>
          <div className="result-score-label">Body Mass Index</div>
          <div className="result-score-value tabular-nums">
            {Number(result.bmi).toFixed(1)}
            <span className="result-score-unit">kg/m²</span>
          </div>
        </div>

        {delta !== null && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 12px',
              borderRadius: 999,
              background: '#fff',
              border: '1px solid var(--border-color)',
              fontSize: 12.5,
              fontWeight: 700,
              color:
                delta < 0 ? 'var(--cat-normal)' : delta > 0 ? 'var(--cat-overweight)' : 'var(--text-secondary)',
            }}
          >
            {delta < 0 ? (
              <ArrowDownRight size={15} />
            ) : delta > 0 ? (
              <ArrowUpRight size={15} />
            ) : (
              <Minus size={15} />
            )}
            <span className="tabular-nums">
              {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} vs previous
            </span>
          </div>
        )}
      </div>

      <BmiRangeIndicator bmi={result.bmi} />

      <div className="result-meta-grid">
        <div className="result-meta-item">
          <div className="result-meta-label">Weight</div>
          <div className="result-meta-value tabular-nums">{result.weight} kg</div>
        </div>
        <div className="result-meta-item">
          <div className="result-meta-label">Height</div>
          <div className="result-meta-value tabular-nums">{result.height} cm</div>
        </div>
        <div className="result-meta-item">
          <div className="result-meta-label">Healthy Range</div>
          <div className="result-meta-value tabular-nums">
            {healthyRange ? `${healthyRange.min}–${healthyRange.max} kg` : '—'}
          </div>
        </div>
      </div>

      <div className="bmi-guidance-box">
        <strong>Insight:</strong> {category.guidance}
      </div>
    </section>
  );
}

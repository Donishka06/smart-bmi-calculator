import { HeartPulse, Info } from 'lucide-react';
import { BMI_CATEGORIES } from '../utils/bmiCalculator';

export default function HealthInfoCard({ activeCategoryKey }) {
  return (
    <section className="card" aria-labelledby="health-info-title">
      <div className="card-header">
        <div>
          <h2 id="health-info-title" className="card-title">
            <span className="card-icon-badge purple">
              <HeartPulse size={18} />
            </span>
            BMI Health Guide
          </h2>
          <p className="card-subtitle">
            World Health Organization (WHO) adult Body Mass Index classification reference.
          </p>
        </div>
      </div>

      <div className="health-info-grid">
        {BMI_CATEGORIES.map((cat) => {
          const isActive = activeCategoryKey === cat.key;
          return (
            <div
              key={cat.key}
              className={`health-cat-card${isActive ? ' active' : ''}`}
            >
              <span className={`bmi-badge ${cat.key}`}>
                <span className="bmi-badge-dot" aria-hidden="true" />
                {cat.label}
              </span>
              <span className="health-cat-range tabular-nums">{cat.rangeLabel}</span>
              <p className="health-cat-desc">{cat.description}</p>
            </div>
          );
        })}
      </div>

      <div className="disclaimer-note">
        <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: 'var(--navy-800)' }} />
        <span>
          <strong>Health note:</strong> BMI is a helpful screening indicator calculated as weight (kg)
          divided by height (m)². It does not directly measure body fat percentage or muscle mass.
          Consult a qualified healthcare professional for personalized medical advice.
        </span>
      </div>
    </section>
  );
}

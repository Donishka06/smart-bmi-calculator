import {
  BMI_SCALE_MAX,
  BMI_SCALE_MIN,
  getBmiCategory,
  getBmiScalePosition,
} from '../utils/bmiCalculator';

const SPAN = BMI_SCALE_MAX - BMI_SCALE_MIN;

const SEGMENTS = [
  { key: 'underweight', label: 'Underweight', width: ((18.5 - BMI_SCALE_MIN) / SPAN) * 100, color: '#0284c7' },
  { key: 'normal', label: 'Normal', width: ((25 - 18.5) / SPAN) * 100, color: '#059669' },
  { key: 'overweight', label: 'Overweight', width: ((30 - 25) / SPAN) * 100, color: '#d97706' },
  { key: 'obese', label: 'Obese', width: ((BMI_SCALE_MAX - 30) / SPAN) * 100, color: '#dc2626' },
];

export default function BmiRangeIndicator({ bmi }) {
  const hasValue = bmi !== null && bmi !== undefined && Number.isFinite(Number(bmi));
  const numericBmi = hasValue ? Number(bmi) : 0;
  const markerPos = hasValue ? getBmiScalePosition(numericBmi) : 0;
  const category = hasValue ? getBmiCategory(numericBmi) : null;

  const tick185 = ((18.5 - BMI_SCALE_MIN) / SPAN) * 100;
  const tick25 = ((25 - BMI_SCALE_MIN) / SPAN) * 100;
  const tick30 = ((30 - BMI_SCALE_MIN) / SPAN) * 100;

  return (
    <div className="bmi-range" role="region" aria-label="BMI visual range indicator">
      <div className="bmi-range-header">
        <span>BMI Range Scale</span>
        <span style={{ color: category ? category.color : 'var(--text-muted)' }}>
          {hasValue ? `${numericBmi.toFixed(1)} — ${category.label}` : 'Awaiting calculation'}
        </span>
      </div>

      <div className="bmi-range-track-wrap">
        {hasValue && (
          <div
            className="bmi-range-marker"
            style={{ left: `${markerPos}%` }}
            aria-label={`Your BMI is ${numericBmi.toFixed(1)}`}
          >
            <span className="bmi-marker-pill tabular-nums">{numericBmi.toFixed(1)}</span>
            <span className="bmi-marker-pin" />
          </div>
        )}

        <div className="bmi-range-track">
          {SEGMENTS.map((seg) => (
            <div
              key={seg.key}
              className={`bmi-seg ${seg.key}`}
              style={{ width: `${seg.width}%` }}
              title={seg.label}
            />
          ))}
        </div>

        <div className="bmi-range-ticks tabular-nums" aria-hidden="true">
          <span className="bmi-tick start">{BMI_SCALE_MIN}</span>
          <span className="bmi-tick" style={{ left: `${tick185}%` }}>18.5</span>
          <span className="bmi-tick" style={{ left: `${tick25}%` }}>25</span>
          <span className="bmi-tick" style={{ left: `${tick30}%` }}>30</span>
          <span className="bmi-tick end">{BMI_SCALE_MAX}+</span>
        </div>
      </div>

      <div className="bmi-range-legend">
        {SEGMENTS.map((seg) => (
          <div key={seg.key} className="bmi-legend-item">
            <span className="bmi-legend-swatch" style={{ backgroundColor: seg.color }} />
            <span>{seg.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

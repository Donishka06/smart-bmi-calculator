import { getBmiCategory } from '../utils/bmiCalculator';

export default function BmiBadge({ bmi, category }) {
  const meta = category
    ? getBmiCategory(
        category === 'Underweight'
          ? 17
          : category === 'Normal Weight'
          ? 22
          : category === 'Overweight'
          ? 27
          : 33
      )
    : getBmiCategory(bmi);

  return (
    <span className={`bmi-badge ${meta.key}`}>
      <span className="bmi-badge-dot" aria-hidden="true" />
      {category || meta.label}
    </span>
  );
}

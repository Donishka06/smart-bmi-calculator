export default function StatCard({ label, value, helper, icon: Icon, tone = '' }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className={`stat-icon ${tone}`} aria-hidden="true">
            <Icon size={17} />
          </span>
        )}
      </div>
      <div className="stat-value tabular-nums">{value}</div>
      {helper && <div className="stat-helper">{helper}</div>}
    </div>
  );
}

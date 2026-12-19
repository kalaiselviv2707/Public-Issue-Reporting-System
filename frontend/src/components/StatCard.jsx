export default function StatCard({ label, value, icon: Icon, tone = 'blue' }) {
  return (
    <div className={`stat-card ${tone}`}>
      <div>
        <p className="stat-label">{label}</p>
        <p className={`stat-value ${tone}`}>{value}</p>
      </div>
      {Icon && (
        <div className={`stat-icon ${tone}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}

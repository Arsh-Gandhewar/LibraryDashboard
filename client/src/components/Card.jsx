export function Card({ children, className = '' }) {
  return (
    <div className={`glass-panel ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  color = 'var(--primary-color)',
  bgColor = 'var(--primary-soft)',
}) {
  return (
    <div className="glass-panel stat-card" style={{ borderTopColor: color }}>
      <div className="flex justify-between items-center gap-sm">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div className="stat-icon-wrap" style={{ backgroundColor: bgColor }}>
            <Icon size={24} color={color} />
          </div>
        )}
      </div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

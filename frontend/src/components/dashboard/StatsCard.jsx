const StatsCard = ({ icon: Icon, label, value, color, bgColor, change, trend }) => (
  <div className={`glass-card stat-card stat-card-${label.toLowerCase().replace(/\s/g, '')}`}>
    <div className="stat-icon" style={{ background: bgColor, color }}>
      <Icon size={20} />
    </div>
    <div className="stat-number" style={{ color }}>{value ?? 0}</div>
    <div className="stat-label">{label}</div>
    {change !== undefined && (
      <div className={`stat-change ${trend === 'up' ? 'up' : 'down'}`}>
        {trend === 'up' ? '↑' : '↓'} {Math.abs(change)}% vs last week
      </div>
    )}
  </div>
);

export default StatsCard;

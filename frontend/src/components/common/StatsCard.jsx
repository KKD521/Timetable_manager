// src/components/common/StatsCard.jsx
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

export function StatsCard({ title, value, icon: Icon, color, trend, subtitle }) {
  const colors = {
    blue: { bg: 'bg-blue-50', icon: 'text-blue-600', ring: 'ring-blue-100' },
    indigo: { bg: 'bg-indigo-50', icon: 'text-indigo-600', ring: 'ring-indigo-100' },
    green: { bg: 'bg-green-50', icon: 'text-green-600', ring: 'ring-green-100' },
    purple: { bg: 'bg-purple-50', icon: 'text-purple-600', ring: 'ring-purple-100' },
    orange: { bg: 'bg-orange-50', icon: 'text-orange-600', ring: 'ring-orange-100' },
    teal: { bg: 'bg-teal-50', icon: 'text-teal-600', ring: 'ring-teal-100' },
  };
  const c = colors[color] || colors.blue;

  return (
    <div className="card p-5 hover:shadow-card-hover transition-shadow duration-200 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl ${c.bg} ring-4 ${c.ring} flex items-center justify-center flex-shrink-0`}>
          <Icon className={c.icon} style={{ fontSize: 22 }} />
        </div>
      </div>
      {trend !== undefined && (
        <div className="mt-3 flex items-center gap-1.5 pt-3 border-t border-gray-50">
          <TrendingUpIcon className="text-green-500" style={{ fontSize: 14 }} />
          <span className="text-xs text-green-600 font-medium">+{trend}%</span>
          <span className="text-xs text-gray-400">from last semester</span>
        </div>
      )}
    </div>
  );
}

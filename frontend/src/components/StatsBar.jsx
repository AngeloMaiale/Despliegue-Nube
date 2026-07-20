import { Activity, CheckCircle2, XCircle, Zap } from 'lucide-react';

function StatsBar({ total, online, offline, avgLatency }) {
  const stats = [
    {
      label: 'Total Monitores',
      value: total,
      icon: Activity,
      color: 'text-accent-blue',
      bg: 'bg-blue-500/10 border-blue-500/20',
    },
    {
      label: 'Online',
      value: online,
      icon: CheckCircle2,
      color: 'text-green-400',
      bg: 'bg-green-500/10 border-green-500/20',
    },
    {
      label: 'Offline',
      value: offline,
      icon: XCircle,
      color: 'text-red-400',
      bg: 'bg-red-500/10 border-red-500/20',
    },
    {
      label: 'Latencia Promedio',
      value: avgLatency > 0 ? `${avgLatency}ms` : '--',
      icon: Zap,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat) => (
        <div key={stat.label} className="card flex items-center gap-4 py-4">
          <div className={`p-2.5 rounded-lg border ${stat.bg}`}>
            <stat.icon className={`w-5 h-5 ${stat.color}`} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatsBar;

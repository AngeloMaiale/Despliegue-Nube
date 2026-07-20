import {
  Globe,
  Clock,
  Zap,
  CheckCircle2,
  XCircle,
  Loader2,
  Trash2,
  ExternalLink,
} from 'lucide-react';

function formatTimestamp(isoString) {
  if (!isoString) return 'Nunca';
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);

  if (diffSec < 5) return 'Ahora';
  if (diffSec < 60) return `hace ${diffSec}s`;
  if (diffMin < 60) return `hace ${diffMin}m`;
  if (diffHr < 24) return `hace ${diffHr}h`;
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getLatencyColor(ms) {
  if (ms === null || ms === undefined) return 'text-gray-500';
  if (ms < 200) return 'text-green-400';
  if (ms < 500) return 'text-yellow-400';
  if (ms < 1000) return 'text-orange-400';
  return 'text-red-400';
}

function StatusBadge({ status }) {
  if (status === 'online') {
    return (
      <span className="badge-online glow-green">
        <CheckCircle2 className="w-3 h-3" />
        Online
      </span>
    );
  }
  if (status === 'offline') {
    return (
      <span className="badge-offline glow-red">
        <XCircle className="w-3 h-3" />
        Offline
      </span>
    );
  }
  return (
    <span className="badge-pending">
      <Loader2 className="w-3 h-3 animate-spin" />
      Pendiente
    </span>
  );
}

function MonitorCard({ monitor, onDelete }) {
  const latencyColor = getLatencyColor(monitor.latency_ms);

  return (
    <div
      className={`card group ${
        monitor.status === 'online'
          ? 'border-green-500/10 hover:border-green-500/30'
          : monitor.status === 'offline'
          ? 'border-red-500/10 hover:border-red-500/30'
          : ''
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`p-2 rounded-lg shrink-0 ${
              monitor.status === 'online'
                ? 'bg-green-500/10 border border-green-500/20'
                : monitor.status === 'offline'
                ? 'bg-red-500/10 border border-red-500/20'
                : 'bg-dark-600 border border-dark-500'
            }`}
          >
            <Globe
              className={`w-5 h-5 ${
                monitor.status === 'online'
                  ? 'text-green-400'
                  : monitor.status === 'offline'
                  ? 'text-red-400'
                  : 'text-gray-500'
              }`}
            />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-white truncate">{monitor.name}</h3>
            <p
              className="text-xs text-gray-500 truncate max-w-[200px]"
              title={monitor.url}
            >
              {monitor.url}
            </p>
          </div>
        </div>

        <StatusBadge status={monitor.status} />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-dark-700/50 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
            <Zap className="w-3 h-3" />
            Latencia
          </div>
          <p className={`text-xl font-bold ${latencyColor}`}>
            {monitor.latency_ms !== null ? (
              <>
                {monitor.latency_ms}
                <span className="text-sm font-normal text-gray-500 ml-0.5">
                  ms
                </span>
              </>
            ) : (
              <span className="text-gray-500 text-base">--</span>
            )}
          </p>
        </div>

        <div className="bg-dark-700/50 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
            <Clock className="w-3 h-3" />
            Última verificación
          </div>
          <p className="text-sm font-medium text-gray-300">
            {formatTimestamp(monitor.last_checked)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-dark-600">
        <span className="text-xs text-gray-500">
          Cada {monitor.interval_seconds}s
        </span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <a
            href={monitor.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-md hover:bg-dark-600 text-gray-500 hover:text-accent-blue transition-all"
            title="Abrir URL"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-md hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-all"
            title="Eliminar monitor"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default MonitorCard;

import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import AddMonitorForm from './components/AddMonitorForm';
import MonitorCard from './components/MonitorCard';
import StatsBar from './components/StatsBar';
import { Activity, RefreshCw } from 'lucide-react';

const API_BASE = '/api/v1';

function App() {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchMonitors = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/monitors`);
      if (!res.ok) throw new Error('Error al obtener monitores');
      const data = await res.json();
      setMonitors(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMonitors();
    const interval = setInterval(fetchMonitors, 5000);
    return () => clearInterval(interval);
  }, [fetchMonitors]);

  const addMonitor = async (monitor) => {
    try {
      const res = await fetch(`${API_BASE}/monitors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(monitor),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Error al crear monitor');
      }
      await fetchMonitors();
      setShowForm(false);
    } catch (err) {
      throw err;
    }
  };

  const deleteMonitor = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/monitors/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Error al eliminar monitor');
      await fetchMonitors();
    } catch (err) {
      setError(err.message);
    }
  };

  const onlineCount = monitors.filter((m) => m.status === 'online').length;
  const offlineCount = monitors.filter((m) => m.status === 'offline').length;
  const avgLatency =
    monitors.filter((m) => m.latency_ms !== null).length > 0
      ? Math.round(
          monitors
            .filter((m) => m.latency_ms !== null)
            .reduce((acc, m) => acc + m.latency_ms, 0) /
            monitors.filter((m) => m.latency_ms !== null).length
        )
      : 0;

  return (
    <div className="min-h-screen bg-dark-900">
      <Header onAddClick={() => setShowForm(!showForm)} showForm={showForm} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <StatsBar
          total={monitors.length}
          online={onlineCount}
          offline={offlineCount}
          avgLatency={avgLatency}
        />

        {showForm && (
          <AddMonitorForm
            onSubmit={addMonitor}
            onCancel={() => setShowForm(false)}
          />
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-accent-blue animate-spin" />
            <span className="ml-3 text-gray-400">Cargando monitores...</span>
          </div>
        ) : monitors.length === 0 ? (
          <div className="text-center py-20">
            <Activity className="w-16 h-16 text-dark-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              Sin monitores
            </h3>
            <p className="text-gray-500">
              Agrega tu primera URL para comenzar el monitoreo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {monitors.map((monitor) => (
              <MonitorCard
                key={monitor.id}
                monitor={monitor}
                onDelete={() => deleteMonitor(monitor.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

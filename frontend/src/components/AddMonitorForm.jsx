import { useState } from 'react';
import { Globe, Timer, Tag, Loader2 } from 'lucide-react';

function AddMonitorForm({ onSubmit, onCancel }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [interval, setInterval_] = useState(30);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!name.trim()) {
      setValidationError('El nombre es requerido.');
      return;
    }

    let finalUrl = url.trim();
    if (!finalUrl) {
      setValidationError('La URL es requerida.');
      return;
    }

    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'https://' + finalUrl;
    }

    try {
      new URL(finalUrl);
    } catch {
      setValidationError('La URL ingresada no es válida.');
      return;
    }

    if (interval < 10 || interval > 3600) {
      setValidationError('El intervalo debe estar entre 10 y 3600 segundos.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        url: finalUrl,
        interval_seconds: interval,
      });
      setName('');
      setUrl('');
      setInterval_(30);
    } catch (err) {
      setValidationError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card mb-8 animate-in">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Globe className="w-5 h-5 text-accent-blue" />
        Nuevo Monitor
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">
              <Tag className="w-3.5 h-3.5 inline mr-1" />
              Nombre
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mi API Principal"
              className="input-field w-full"
              disabled={submitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">
              <Globe className="w-3.5 h-3.5 inline mr-1" />
              URL
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/health"
              className="input-field w-full"
              disabled={submitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">
              <Timer className="w-3.5 h-3.5 inline mr-1" />
              Intervalo (seg)
            </label>
            <input
              type="number"
              value={interval}
              onChange={(e) => setInterval_(Number(e.target.value))}
              min={10}
              max={3600}
              className="input-field w-full"
              disabled={submitting}
            />
          </div>
        </div>

        {validationError && (
          <p className="text-sm text-red-400 bg-red-500/10 px-3 py-2 rounded-lg">
            {validationError}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm"
            disabled={submitting}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn-primary flex items-center gap-2 text-sm"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Registrando...
              </>
            ) : (
              <>
                <Globe className="w-4 h-4" />
                Registrar Monitor
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddMonitorForm;

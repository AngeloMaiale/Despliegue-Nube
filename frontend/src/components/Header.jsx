import { Cloud, Plus, X } from 'lucide-react';

function Header({ onAddClick, showForm }) {
  return (
    <header className="bg-dark-800 border-b border-dark-600 sticky top-0 z-50 backdrop-blur-sm bg-opacity-90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-blue/15 rounded-lg border border-accent-blue/20">
              <Cloud className="w-6 h-6 text-accent-blue" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                CloudMetrics Hub
              </h1>
              <p className="text-xs text-gray-500 -mt-0.5">
                Monitoreo de Uptime & Latencia
              </p>
            </div>
          </div>

          <button
            onClick={onAddClick}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            {showForm ? (
              <>
                <X className="w-4 h-4" />
                Cancelar
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Agregar URL
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;

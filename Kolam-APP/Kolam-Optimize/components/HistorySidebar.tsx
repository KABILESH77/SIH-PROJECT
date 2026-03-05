import React, { useEffect, useState } from 'react';
import { KolamRecord } from '../lib/supabase';
import { fetchKolamHistory, deleteKolamFromHistory } from '../services/supabaseService';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectKolam: (record: KolamRecord) => void;
}

export default function HistorySidebar({ isOpen, onClose, onSelectKolam }: HistorySidebarProps) {
  const [history, setHistory] = useState<KolamRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
        
  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen]);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const records = await fetchKolamHistory(50);
      setHistory(records);
    } catch (err) {
      setError('Failed to load history');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this kolam from history?')) return;

    const success = await deleteKolamFromHistory(id);
    if (success) {
      setHistory(prev => prev.filter(record => record.id !== id));
    } else {
      alert('Failed to delete kolam');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getAiEngineIcon = (engine: string) => {
    switch (engine) {
      case 'mistral': return '🔮';
      case 'gemini': return '🤖';
      case 'python': return '🐍';
      default: return '✨';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className={`
        fixed top-0 right-0 h-full w-80 bg-gradient-to-br from-purple-50 to-pink-50 
        shadow-2xl z-50 transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        flex flex-col
      `}>
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span>📜</span> Kolam History
          </h2>
          <button
            onClick={onClose}
            className="text-white/90 hover:text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            aria-label="Close sidebar"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full" />
              <p className="mt-2 text-gray-600">Loading history...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
              {error}
            </div>
          )}

          {!loading && !error && history.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-6xl mb-4">🎨</div>
              <p>No kolams generated yet</p>
              <p className="text-sm mt-2">Start creating kolams to see history!</p>
            </div>
          )}

          {!loading && !error && history.map((record) => (
            <div
              key={record.id}
              onClick={() => onSelectKolam(record)}
              className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden group"
            >
              {/* Thumbnail */}
              <div className="relative aspect-square bg-gray-100">
                <img
                  src={record.result_image_url}
                  alt={`${record.kolam_type} kolam`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Info */}
              <div className="p-3">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-800 text-sm capitalize">
                    {record.kolam_type.replace(/_/g, ' ')}
                  </h3>
                  <button
                    onClick={(e) => handleDelete(record.id, e)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-1 transition-colors"
                    aria-label="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <p className="text-xs text-gray-500">
                  {formatDate(record.created_at)}
                </p>

                {/* Field Summary */}
                {Object.keys(record.field_values).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {Object.entries(record.field_values).slice(0, 3).map(([key, value]) => (
                      <span key={key} className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                        {key}: {String(value)}
                      </span>
                    ))}
                    {Object.keys(record.field_values).length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{Object.keys(record.field_values).length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ContentHistory = ({ onSelectContent }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/extracted-content?limit=10`);
      setHistory(response.data);
      setError('');
    } catch (err) {
      setError('Error al cargar el historial');
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteContent = async (contentId) => {
    try {
      await axios.delete(`${API}/extracted-content/${contentId}`);
      setHistory(prev => prev.filter(item => item.id !== contentId));
    } catch (err) {
      console.error('Error deleting content:', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('es-ES', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateText = (text, maxLength = 80) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Historial de Extracciones</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Cargando historial...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Historial de Extracciones</h3>
        <button
          onClick={fetchHistory}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          Actualizar
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}

      {history.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No hay extracciones guardadas</p>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {history.map((item) => (
            <div
              key={item.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition duration-200"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1 cursor-pointer" onClick={() => onSelectContent(item)}>
                  <h4 className="font-medium text-gray-800 text-sm mb-1">
                    {item.title || 'Sin título'}
                  </h4>
                  <p className="text-xs text-gray-600 mb-2 break-all">
                    {truncateText(item.url)}
                  </p>
                  {item.description && (
                    <p className="text-xs text-gray-500 mb-2 italic">
                      {truncateText(item.description)}
                    </p>
                  )}
                  <div className="flex justify-between items-center text-xs text-gray-400">
                    <span>{formatDate(item.timestamp)}</span>
                    <span>{item.content_length.toLocaleString()} caracteres</span>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('¿Estás seguro de eliminar este contenido?')) {
                      deleteContent(item.id);
                    }
                  }}
                  className="ml-3 text-red-500 hover:text-red-700 p-1"
                  title="Eliminar"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContentHistory;
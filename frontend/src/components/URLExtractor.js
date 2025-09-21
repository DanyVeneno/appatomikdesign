import React, { useState } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const URLExtractor = ({ onContentExtracted }) => {
  const [url, setUrl] = useState('');
  const [extractImages, setExtractImages] = useState(true);
  const [extractLinks, setExtractLinks] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!url.trim()) {
      setError('Por favor ingresa una URL válida');
      return;
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch {
      setError('Por favor ingresa una URL válida (debe incluir http:// o https://)');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API}/extract-url`, {
        url: url.trim(),
        extract_images: extractImages,
        extract_links: extractLinks
      });

      onContentExtracted(response.data);
      setUrl('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al extraer el contenido de la URL');
      console.error('Error extracting URL:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Extraer Contenido de URL</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
            URL a procesar
          </label>
          <input
            type="text"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://ejemplo.com/pagina"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={loading}
          />
        </div>

        <div className="flex gap-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={extractImages}
              onChange={(e) => setExtractImages(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              disabled={loading}
            />
            <span className="ml-2 text-sm text-gray-700">Extraer imágenes</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={extractLinks}
              onChange={(e) => setExtractLinks(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              disabled={loading}
            />
            <span className="ml-2 text-sm text-gray-700">Extraer enlaces</span>
          </label>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-md transition duration-200 flex items-center justify-center"
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Extrayendo contenido...
            </>
          ) : (
            'Extraer Contenido'
          )}
        </button>
      </form>
    </div>
  );
};

export default URLExtractor;
import React, { useState } from 'react';

const ContentDisplay = ({ content }) => {
  const [activeTab, setActiveTab] = useState('content');

  if (!content) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateContent = (text, maxLength = 1000) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="border-b border-gray-200 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {content.title || 'Sin título'}
            </h3>
            <p className="text-sm text-gray-600 mb-2">
              <strong>URL:</strong> <a href={content.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">{content.url}</a>
            </p>
            <p className="text-xs text-gray-500">
              Extraído el {formatDate(content.timestamp)} • {content.content_length.toLocaleString()} caracteres
            </p>
          </div>
        </div>

        {content.description && (
          <div className="bg-gray-50 p-3 rounded-md mb-4">
            <p className="text-sm text-gray-700 italic">"{content.description}"</p>
          </div>
        )}
        
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('content')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'content'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Contenido
          </button>
          
          {content.images && content.images.length > 0 && (
            <button
              onClick={() => setActiveTab('images')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'images'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Imágenes ({content.images.length})
            </button>
          )}
          
          {content.links && content.links.length > 0 && (
            <button
              onClick={() => setActiveTab('links')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'links'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Enlaces ({content.links.length})
            </button>
          )}
        </nav>
      </div>

      <div className="mt-6">
        {activeTab === 'content' && (
          <div className="prose max-w-none">
            <h4 className="text-lg font-medium text-gray-800 mb-3">Contenido Extraído</h4>
            <div className="bg-gray-50 p-4 rounded-md border">
              <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
                {truncateContent(content.content)}
              </pre>
              {content.content.length > 1000 && (
                <p className="text-xs text-gray-500 mt-2 italic">
                  Contenido truncado para mejor visualización. Total: {content.content_length.toLocaleString()} caracteres.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'images' && content.images && (
          <div>
            <h4 className="text-lg font-medium text-gray-800 mb-3">
              Imágenes Encontradas ({content.images.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {content.images.map((imageUrl, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3">
                  <img
                    src={imageUrl}
                    alt={`Imagen ${index + 1}`}
                    className="w-full h-32 object-cover rounded-md mb-2"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                  <div className="hidden bg-gray-200 h-32 rounded-md flex items-center justify-center mb-2">
                    <span className="text-gray-500 text-sm">No se pudo cargar</span>
                  </div>
                  <a
                    href={imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline break-all"
                  >
                    {imageUrl}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'links' && content.links && (
          <div>
            <h4 className="text-lg font-medium text-gray-800 mb-3">
              Enlaces Encontrados ({content.links.length})
            </h4>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {content.links.map((link, index) => (
                <div key={index} className="bg-gray-50 p-3 rounded-md">
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-all text-sm"
                  >
                    {link}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContentDisplay;
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ComponentLibrary = () => {
  const [components, setComponents] = useState([]);
  const [filteredComponents, setFilteredComponents] = useState([]);
  const [selectedType, setSelectedType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const componentTypes = [
    { id: 'all', name: 'Todos los Componentes', icon: '🧩', color: 'gray' },
    { id: 'atom', name: 'Átomos', icon: '⚛️', color: 'red' },
    { id: 'molecule', name: 'Moléculas', icon: '🧬', color: 'orange' },
    { id: 'organism', name: 'Organismos', icon: '🦠', color: 'green' },
    { id: 'template', name: 'Plantillas', icon: '📋', color: 'blue' },
    { id: 'page', name: 'Páginas', icon: '📄', color: 'purple' }
  ];

  useEffect(() => {
    fetchComponents();
  }, []);

  useEffect(() => {
    filterComponents();
  }, [components, selectedType, searchTerm]);

  const fetchComponents = async () => {
    try {
      const response = await axios.get(`${API}/components`);
      setComponents(response.data);
    } catch (error) {
      console.error('Error fetching components:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterComponents = () => {
    let filtered = components;

    // Filter by type
    if (selectedType !== 'all') {
      filtered = filtered.filter(comp => comp.type === selectedType);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(comp => 
        comp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        comp.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredComponents(filtered);
  };

  const getTypeColor = (type) => {
    const typeInfo = componentTypes.find(t => t.id === type);
    return typeInfo ? typeInfo.color : 'gray';
  };

  const getTypeIcon = (type) => {
    const typeInfo = componentTypes.find(t => t.id === type);
    return typeInfo ? typeInfo.icon : '🧩';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando biblioteca de componentes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Biblioteca de Componentes
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explora ejemplos de cada nivel de la metodología de diseño atómico. 
            Desde átomos básicos hasta páginas completas.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Buscar componentes
              </label>
              <input
                type="text"
                id="search"
                placeholder="Buscar por nombre o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Type Filter */}
            <div className="flex flex-wrap gap-2">
              {componentTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    selectedType === type.id
                      ? `bg-${type.color}-100 text-${type.color}-800 border-${type.color}-300 border`
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                  }`}
                >
                  <span>{type.icon}</span>
                  <span>{type.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Results count */}
          <div className="mt-4 text-sm text-gray-600">
            Mostrando {filteredComponents.length} de {components.length} componentes
          </div>
        </div>

        {/* Components Grid */}
        {filteredComponents.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              No se encontraron componentes
            </h3>
            <p className="text-gray-600">
              {searchTerm 
                ? `No hay componentes que coincidan con "${searchTerm}"`
                : 'No hay componentes disponibles para este filtro'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredComponents.map((component) => (
              <div key={component.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-200 overflow-hidden">
                {/* Component Header */}
                <div className="p-6 pb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg bg-${getTypeColor(component.type)}-100 flex items-center justify-center`}>
                        <span className="text-lg">{getTypeIcon(component.type)}</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {component.name}
                        </h3>
                        <span className={`text-xs px-2 py-1 rounded-full bg-${getTypeColor(component.type)}-100 text-${getTypeColor(component.type)}-800`}>
                          {component.type}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4">
                    {component.description}
                  </p>

                  {/* Parent Components */}
                  {component.parent_components && component.parent_components.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                        Componentes incluidos
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {component.parent_components.map((parent, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full"
                          >
                            {parent}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Properties */}
                  {component.properties && Object.keys(component.properties).length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                        Propiedades
                      </h4>
                      <div className="space-y-1">
                        {Object.entries(component.properties).map(([key, value]) => (
                          <div key={key} className="flex justify-between text-xs">
                            <span className="text-gray-600 capitalize">{key}:</span>
                            <span className="text-gray-900 font-medium">
                              {typeof value === 'boolean' ? (value ? 'Sí' : 'No') : value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Code Example */}
                {component.example_code && (
                  <div className="border-t border-gray-100">
                    <div className="p-4 bg-gray-50">
                      <h4 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                        Código de ejemplo
                      </h4>
                      <div className="bg-white rounded border p-3 overflow-x-auto">
                        <pre className="text-xs text-gray-800 whitespace-pre-wrap">
                          <code>{component.example_code}</code>
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Hierarchy Explanation */}
        <div className="mt-16 bg-white rounded-xl p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            Jerarquía del Diseño Atómico
          </h2>
          
          <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8">
            {componentTypes.slice(1).map((type, index) => (
              <React.Fragment key={type.id}>
                <div className="text-center">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br from-${type.color}-400 to-${type.color}-600 flex items-center justify-center text-white text-2xl mx-auto mb-2`}>
                    {type.icon}
                  </div>
                  <h4 className="font-semibold text-gray-900">{type.name}</h4>
                </div>
                
                {index < componentTypes.length - 2 && (
                  <div className="hidden md:block text-2xl text-gray-400">→</div>
                )}
              </React.Fragment>
            ))}
          </div>
          
          <p className="text-center text-gray-600 mt-6 max-w-2xl mx-auto">
            Cada nivel se construye sobre el anterior, creando una jerarquía clara y escalable 
            desde los elementos más básicos hasta las páginas completas.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ComponentLibrary;
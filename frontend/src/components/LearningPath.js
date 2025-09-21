import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LearningPath = ({ userSession }) => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const stages = [
    {
      id: 'atoms',
      name: 'Átomos',
      icon: '⚛️',
      color: 'from-red-400 to-red-600',
      description: 'Aprende sobre los bloques fundamentales de la interfaz de usuario',
      concepts: ['Elementos HTML básicos', 'Propiedades únicas', 'Estilos base del sistema', 'No se pueden descomponer más'],
      estimatedTime: '15 min'
    },
    {
      id: 'molecules',
      name: 'Moléculas',
      icon: '🧬',
      color: 'from-orange-400 to-orange-600',
      description: 'Descubre cómo los átomos se combinan para formar componentes funcionales',
      concepts: ['Grupos simples de átomos', 'Responsabilidad única', 'Reutilización', 'Propiedades tangibles'],
      estimatedTime: '20 min'
    },
    {
      id: 'organisms',
      name: 'Organismos',
      icon: '🦠',
      color: 'from-green-400 to-green-600',
      description: 'Explora componentes complejos formados por múltiples moléculas',
      concepts: ['Componentes complejos', 'Secciones autónomas', 'Patrones reutilizables', 'Contexto más amplio'],
      estimatedTime: '25 min'
    },
    {
      id: 'templates',
      name: 'Plantillas',
      icon: '📋',
      color: 'from-blue-400 to-blue-600',
      description: 'Comprende la estructura de páginas sin contenido final',
      concepts: ['Objetos a nivel de página', 'Esqueleto sin contenido', 'Propiedades de contenido', 'Contexto para componentes'],
      estimatedTime: '15 min'
    },
    {
      id: 'pages',
      name: 'Páginas',
      icon: '📄',
      color: 'from-purple-400 to-purple-600',
      description: 'Aplica todo el conocimiento con contenido real y casos de uso',
      concepts: ['Instancias específicas', 'Contenido real', 'Pruebas de efectividad', 'Validación del sistema'],
      estimatedTime: '20 min'
    }
  ];

  useEffect(() => {
    if (userSession) {
      fetchProgress();
    }
  }, [userSession]);

  const fetchProgress = async () => {
    try {
      const response = await axios.get(`${API}/progress/${userSession}`);
      setProgress(response.data);
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStageProgress = (stageId) => {
    if (!progress) return { completed: 0, total: 2 }; // Default assumption: 2 exercises per stage
    
    const completedInStage = progress.completed_exercises.filter(exercise => 
      exercise.startsWith(stageId)
    ).length;
    
    return { completed: completedInStage, total: 2 }; // Assuming 2 exercises per stage
  };

  const isStageUnlocked = (stageIndex) => {
    if (stageIndex === 0) return true; // First stage always unlocked
    if (!progress) return false;
    
    const previousStage = stages[stageIndex - 1];
    const previousProgress = getStageProgress(previousStage.id);
    return previousProgress.completed >= previousProgress.total;
  };

  const getStageStatus = (stageId, stageIndex) => {
    const stageProgress = getStageProgress(stageId);
    const unlocked = isStageUnlocked(stageIndex);
    
    if (!unlocked) return 'locked';
    if (stageProgress.completed >= stageProgress.total) return 'completed';
    if (stageProgress.completed > 0) return 'in-progress';
    return 'available';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando tu progreso...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Ruta de Aprendizaje
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Domina la metodología de diseño atómico paso a paso. Cada etapa se construye 
            sobre la anterior, creando una comprensión completa del sistema.
          </p>
        </div>

        {/* Progress Overview */}
        {progress && (
          <div className="bg-white rounded-xl p-6 mb-8 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Tu Progreso</h2>
              <div className="text-sm text-gray-600">
                <span className="font-medium">Puntos totales:</span>
                <span className="ml-2 text-green-600 font-semibold text-lg">{progress.score}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-5 gap-4">
              {stages.map((stage, index) => {
                const stageProgress = getStageProgress(stage.id);
                const percentage = Math.round((stageProgress.completed / stageProgress.total) * 100);
                
                return (
                  <div key={stage.id} className="text-center">
                    <div className="text-2xl mb-1">{stage.icon}</div>
                    <div className="text-xs font-medium text-gray-700 mb-1">{stage.name}</div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full bg-gradient-to-r ${stage.color}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{percentage}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Learning Stages */}
        <div className="space-y-6">
          {stages.map((stage, index) => {
            const status = getStageStatus(stage.id, index);
            const stageProgress = getStageProgress(stage.id);
            const isUnlocked = isStageUnlocked(index);
            
            return (
              <div
                key={stage.id}
                className={`bg-white rounded-xl p-6 shadow-sm transition-all duration-200 ${
                  isUnlocked 
                    ? 'hover:shadow-lg cursor-pointer' 
                    : 'opacity-60 cursor-not-allowed'
                }`}
                onClick={() => isUnlocked && navigate(`/stage/${stage.id}`)}
              >
                <div className="flex items-start space-x-4">
                  {/* Stage Icon */}
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${stage.color} flex items-center justify-center text-white text-2xl flex-shrink-0`}>
                    {stage.icon}
                  </div>

                  {/* Stage Content */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                        <span>{stage.name}</span>
                        {status === 'completed' && (
                          <span className="text-green-500">✅</span>
                        )}
                        {status === 'in-progress' && (
                          <span className="text-blue-500">🔄</span>
                        )}
                        {status === 'locked' && (
                          <span className="text-gray-400">🔒</span>
                        )}
                      </h3>
                      <div className="text-sm text-gray-500 flex items-center space-x-2">
                        <span>⏱️ {stage.estimatedTime}</span>
                      </div>
                    </div>

                    <p className="text-gray-600 mb-4">{stage.description}</p>

                    {/* Concepts */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                      {stage.concepts.map((concept, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>

                    {/* Progress Bar */}
                    <div className="flex items-center justify-between">
                      <div className="flex-1 mr-4">
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                          <span>Progreso</span>
                          <span>{stageProgress.completed}/{stageProgress.total} ejercicios</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full bg-gradient-to-r ${stage.color}`}
                            style={{ 
                              width: `${Math.round((stageProgress.completed / stageProgress.total) * 100)}%` 
                            }}
                          ></div>
                        </div>
                      </div>

                      {isUnlocked ? (
                        <button 
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                            status === 'completed'
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : status === 'in-progress'
                              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/stage/${stage.id}`);
                          }}
                        >
                          {status === 'completed' ? 'Revisar' : status === 'in-progress' ? 'Continuar' : 'Comenzar'}
                        </button>
                      ) : (
                        <div className="text-xs text-gray-400 px-4 py-2">
                          Completa la etapa anterior
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="mt-12 text-center bg-white rounded-xl p-8 shadow-sm">
          <h3 className="text-2xl font-semibold text-gray-900 mb-4">
            ¿Listo para dominar el Diseño Atómico?
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Cada etapa incluye teoría, ejemplos visuales y ejercicios prácticos. 
            Avanza a tu ritmo y construye una base sólida en sistemas de diseño.
          </p>
          
          {progress && progress.completed_exercises.length === 0 ? (
            <button
              onClick={() => navigate('/stage/atoms')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl text-lg font-semibold hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
            >
              🚀 Comenzar con Átomos
            </button>
          ) : (
            <button
              onClick={() => navigate('/progress')}
              className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-8 py-3 rounded-xl text-lg font-semibold hover:from-green-600 hover:to-blue-600 transform hover:scale-105 transition-all duration-200 shadow-lg"
            >
              📊 Ver Mi Progreso Detallado
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LearningPath;
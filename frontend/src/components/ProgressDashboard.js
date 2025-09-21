import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProgressDashboard = ({ userSession }) => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const stages = [
    { id: 'atoms', name: 'Átomos', icon: '⚛️', color: 'red' },
    { id: 'molecules', name: 'Moléculas', icon: '🧬', color: 'orange' },
    { id: 'organisms', name: 'Organismos', icon: '🦠', color: 'green' },
    { id: 'templates', name: 'Plantillas', icon: '📋', color: 'blue' },
    { id: 'pages', name: 'Páginas', icon: '📄', color: 'purple' }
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
    if (!progress) return { completed: 0, total: 2 };
    
    const completedInStage = progress.completed_exercises.filter(exercise => 
      exercise.startsWith(stageId)
    ).length;
    
    return { completed: completedInStage, total: 2 };
  };

  const getTotalProgress = () => {
    if (!progress) return { completed: 0, total: 10 };
    
    return {
      completed: progress.completed_exercises.length,
      total: 10 // 2 exercises per stage * 5 stages
    };
  };

  const getCurrentStage = () => {
    if (!progress) return stages[0];
    
    for (const stage of stages) {
      const stageProgress = getStageProgress(stage.id);
      if (stageProgress.completed < stageProgress.total) {
        return stage;
      }
    }
    
    return stages[stages.length - 1]; // All completed
  };

  const getNextRecommendation = () => {
    const currentStage = getCurrentStage();
    const stageProgress = getStageProgress(currentStage.id);
    
    if (stageProgress.completed < stageProgress.total) {
      return {
        action: 'continue',
        stage: currentStage,
        message: `Continúa con ${currentStage.name}`
      };
    }
    
    return {
      action: 'completed',
      stage: null,
      message: '¡Has completado todos los ejercicios!'
    };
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

  const totalProgress = getTotalProgress();
  const overallPercentage = Math.round((totalProgress.completed / totalProgress.total) * 100);
  const recommendation = getNextRecommendation();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Mi Progreso de Aprendizaje
          </h1>
          <p className="text-xl text-gray-600">
            Seguimiento detallado de tu avance en la metodología de diseño atómico
          </p>
        </div>

        {/* Overall Progress */}
        <div className="bg-white rounded-xl p-8 shadow-sm mb-8">
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">
              {overallPercentage === 100 ? '🎉' : '📊'}
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {overallPercentage}% Completado
            </h2>
            <p className="text-gray-600">
              {totalProgress.completed} de {totalProgress.total} ejercicios completados
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${overallPercentage}%` }}
            ></div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{progress?.score || 0}</div>
              <div className="text-sm text-blue-800">Puntos Totales</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {stages.filter(stage => {
                  const stageProgress = getStageProgress(stage.id);
                  return stageProgress.completed >= stageProgress.total;
                }).length}
              </div>
              <div className="text-sm text-green-800">Etapas Completadas</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {progress?.last_activity ? 
                  new Date(progress.last_activity).toLocaleDateString('es-ES') : 
                  'Hoy'
                }
              </div>
              <div className="text-sm text-purple-800">Última Actividad</div>
            </div>
          </div>
        </div>

        {/* Recommendation */}
        <div className={`rounded-xl p-6 shadow-sm mb-8 ${
          recommendation.action === 'completed' 
            ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white' 
            : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
        }`}>
          <div className="text-center">
            <div className="text-4xl mb-3">
              {recommendation.action === 'completed' ? '🏆' : '🎯'}
            </div>
            <h3 className="text-xl font-semibold mb-2">
              {recommendation.action === 'completed' ? '¡Felicitaciones!' : 'Próximo Paso'}
            </h3>
            <p className="mb-4">{recommendation.message}</p>
            
            {recommendation.action === 'continue' && (
              <button
                onClick={() => navigate(`/stage/${recommendation.stage.id}`)}
                className="bg-white text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors duration-200"
              >
                Continuar con {recommendation.stage.name} {recommendation.stage.icon}
              </button>
            )}
            
            {recommendation.action === 'completed' && (
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/components')}
                  className="bg-white text-green-600 px-6 py-2 rounded-lg font-medium hover:bg-green-50 transition-colors duration-200 mr-4"
                >
                  🧩 Explorar Componentes
                </button>
                <button
                  onClick={() => navigate('/learning')}
                  className="bg-white bg-opacity-20 text-white px-6 py-2 rounded-lg font-medium hover:bg-opacity-30 transition-colors duration-200"
                >
                  📚 Revisar Contenido
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stage Progress */}
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">
            Progreso por Etapa
          </h3>
          
          <div className="space-y-6">
            {stages.map((stage, index) => {
              const stageProgress = getStageProgress(stage.id);
              const percentage = Math.round((stageProgress.completed / stageProgress.total) * 100);
              const isCompleted = percentage === 100;
              const isInProgress = percentage > 0 && percentage < 100;
              
              return (
                <div key={stage.id} className="flex items-center space-x-4">
                  {/* Stage Icon */}
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br from-${stage.color}-400 to-${stage.color}-600 flex items-center justify-center text-white text-xl flex-shrink-0`}>
                    {stage.icon}
                  </div>
                  
                  {/* Stage Info */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                        <span>{stage.name}</span>
                        {isCompleted && <span className="text-green-500">✅</span>}
                        {isInProgress && <span className="text-blue-500">🔄</span>}
                      </h4>
                      <span className="text-sm text-gray-600">
                        {stageProgress.completed}/{stageProgress.total} ejercicios
                      </span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full bg-gradient-to-r from-${stage.color}-400 to-${stage.color}-600 transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Action */}
                  <div className="flex-shrink-0">
                    <button
                      onClick={() => navigate(`/stage/${stage.id}`)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                        isCompleted
                          ? `bg-${stage.color}-100 text-${stage.color}-700 hover:bg-${stage.color}-200`
                          : isInProgress
                          ? `bg-blue-100 text-blue-700 hover:bg-blue-200`
                          : `bg-gray-100 text-gray-700 hover:bg-gray-200`
                      }`}
                    >
                      {isCompleted ? 'Revisar' : isInProgress ? 'Continuar' : 'Comenzar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievement Section */}
        {overallPercentage >= 50 && (
          <div className="mt-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-6 text-white shadow-sm">
            <div className="text-center">
              <div className="text-4xl mb-3">🏅</div>
              <h3 className="text-xl font-semibold mb-2">
                ¡Logro Desbloqueado!
              </h3>
              <p>
                {overallPercentage >= 100 
                  ? 'Maestro del Diseño Atómico - Has completado toda la metodología'
                  : overallPercentage >= 75
                  ? 'Experto en Componentes - Dominas la mayoría de conceptos'
                  : 'Aprendiz Avanzado - Ya tienes una base sólida'
                }
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressDashboard;
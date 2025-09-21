import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StageDetail = ({ userSession }) => {
  const { stageId } = useParams();
  const navigate = useNavigate();
  const [components, setComponents] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [progress, setProgress] = useState(null);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [answerResult, setAnswerResult] = useState(null);
  const [loading, setLoading] = useState(true);

  const stageInfo = {
    atoms: {
      name: 'Átomos',
      icon: '⚛️',
      color: 'from-red-400 to-red-600',
      description: 'Los bloques fundamentales de la interfaz de usuario',
      definition: 'Los átomos son elementos HTML básicos como etiquetas, botones e inputs. No se pueden descomponer más y establecen la base visual y funcional de toda la interfaz.',
      keyPoints: [
        'Elementos HTML básicos (botón, input, label)',
        'No se pueden descomponer más',
        'Cada átomo tiene propiedades únicas',
        'Sirven como referencia para todos los estilos base',
        'Establecen la base visual y funcional'
      ]
    },
    molecules: {
      name: 'Moléculas',
      icon: '🧬',
      color: 'from-orange-400 to-orange-600',
      description: 'Grupos simples de átomos que funcionan juntos como una unidad',
      definition: 'Las moléculas son grupos simples de átomos que funcionan juntos. Adquieren nuevas propiedades y un propósito tangible siguiendo el principio de responsabilidad única.',
      keyPoints: [
        'Grupos simples de átomos que funcionan juntos',
        'Adquieren nuevas propiedades y propósito tangible',
        'Siguen el principio de responsabilidad única',
        'Facilitan las pruebas y promueven reutilización',
        'Ejemplo clásico: formulario de búsqueda'
      ]
    },
    organisms: {
      name: 'Organismos',
      icon: '🦠',
      color: 'from-green-400 to-green-600',
      description: 'Componentes complejos formados por grupos de moléculas y/o átomos',
      definition: 'Los organismos son componentes complejos formados por grupos de moléculas y/o átomos. Forman secciones distintas y autónomas de una interfaz.',
      keyPoints: [
        'Componentes complejos formados por moléculas y átomos',
        'Forman secciones distintas y autónomas',
        'Demuestran cómo funcionan los componentes simples',
        'Sirven como patrones distintos y reutilizables',
        'Ejemplo: encabezado de sitio web'
      ]
    },
    templates: {
      name: 'Plantillas',
      icon: '📋',
      color: 'from-blue-400 to-blue-600',
      description: 'Objetos a nivel de página que posicionan componentes',
      definition: 'Las plantillas son objetos a nivel de página que posicionan componentes. Se centran en el esqueleto, no en el contenido final.',
      keyPoints: [
        'Objetos a nivel de página que posicionan componentes',
        'Se centran en el esqueleto, no en el contenido',
        'Definen propiedades como tamaños y longitudes',
        'Proporcionan contexto crucial para moléculas y organismos',
        'Separación clara entre estructura y contenido'
      ]
    },
    pages: {
      name: 'Páginas',
      icon: '📄',
      color: 'from-purple-400 to-purple-600',
      description: 'Instancias específicas de plantillas con contenido real',
      definition: 'Las páginas son instancias específicas de plantillas con contenido real. Son la etapa más concreta y esencial para probar la efectividad del sistema.',
      keyPoints: [
        'Instancias específicas de plantillas con contenido real',
        'La etapa más concreta de la metodología',
        'Esenciales para probar efectividad del sistema',
        'Permiten evaluar patrones con contenido real',
        'Articulan variaciones dentro de una plantilla'
      ]
    }
  };

  useEffect(() => {
    fetchData();
  }, [stageId, userSession]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch components for this stage
      const componentsResponse = await axios.get(`${API}/components?component_type=${stageId}`);
      setComponents(componentsResponse.data);
      
      // Fetch exercises for this stage
      const exercisesResponse = await axios.get(`${API}/exercises/${stageId}`);
      setExercises(exercisesResponse.data);
      
      // Fetch user progress
      if (userSession) {
        const progressResponse = await axios.get(`${API}/progress/${userSession}`);
        setProgress(progressResponse.data);
      }
    } catch (error) {
      console.error('Error fetching stage data:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!selectedAnswer || !exercises[currentExercise]) return;

    const exercise = exercises[currentExercise];
    const isCorrect = selectedAnswer === exercise.correct_answer;

    try {
      const answer = {
        exercise_id: exercise.id,
        user_session: userSession,
        answer: selectedAnswer,
        is_correct: isCorrect,
      };

      await axios.post(`${API}/submit-answer`, answer);
      
      setAnswerResult({
        isCorrect,
        explanation: exercise.explanation
      });
      setShowResult(true);

      // Refresh progress
      if (userSession) {
        const progressResponse = await axios.get(`${API}/progress/${userSession}`);
        setProgress(progressResponse.data);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  };

  const nextExercise = () => {
    if (currentExercise < exercises.length - 1) {
      setCurrentExercise(currentExercise + 1);
      setSelectedAnswer('');
      setShowResult(false);
      setAnswerResult(null);
    }
  };

  const isExerciseCompleted = (exerciseId) => {
    return progress?.completed_exercises.includes(exerciseId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando contenido...</p>
        </div>
      </div>
    );
  }

  const stage = stageInfo[stageId];
  if (!stage) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Etapa no encontrada</h1>
          <button
            onClick={() => navigate('/learning')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Volver al aprendizaje
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className={`bg-gradient-to-br ${stage.color} text-white`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center space-x-4 mb-6">
            <button
              onClick={() => navigate('/learning')}
              className="text-white hover:text-gray-200 transition-colors duration-200"
            >
              ← Volver al aprendizaje
            </button>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="text-6xl">{stage.icon}</div>
            <div>
              <h1 className="text-4xl font-bold mb-2">{stage.name}</h1>
              <p className="text-xl opacity-90">{stage.description}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Theory Section */}
        <section className="mb-12">
          <div className="bg-white rounded-xl p-8 shadow-sm mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              ¿Qué son los {stage.name}?
            </h2>
            <p className="text-lg text-gray-700 mb-6 leading-relaxed">
              {stage.definition}
            </p>
            
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Puntos Clave:</h3>
            <ul className="space-y-2">
              {stage.keyPoints.map((point, index) => (
                <li key={index} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-gray-700">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Examples Section */}
        {components.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Ejemplos de {stage.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {components.map((component) => (
                <div key={component.id} className="bg-white rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {component.name}
                  </h3>
                  <p className="text-gray-600 mb-4">{component.description}</p>
                  
                  {component.example_code && (
                    <div className="bg-gray-100 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Código de ejemplo:</h4>
                      <pre className="text-sm text-gray-800 overflow-x-auto">
                        <code>{component.example_code}</code>
                      </pre>
                    </div>
                  )}
                  
                  {component.parent_components && component.parent_components.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Componentes incluidos:</h4>
                      <div className="flex flex-wrap gap-2">
                        {component.parent_components.map((parent, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full"
                          >
                            {parent}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Exercises Section */}
        {exercises.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Ejercicios Prácticos
            </h2>
            
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Ejercicio {currentExercise + 1} de {exercises.length}
                </h3>
                <div className="text-sm text-gray-500">
                  {progress?.completed_exercises.filter(ex => ex.startsWith(stageId)).length || 0} de {exercises.length} completados
                </div>
              </div>

              {exercises[currentExercise] && (
                <div>
                  <h4 className="text-xl font-medium text-gray-900 mb-2">
                    {exercises[currentExercise].title}
                  </h4>
                  <p className="text-gray-700 mb-6">
                    {exercises[currentExercise].description}
                  </p>

                  <div className="space-y-3 mb-6">
                    {exercises[currentExercise].options.map((option, idx) => (
                      <label
                        key={idx}
                        className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                          selectedAnswer === option
                            ? 'bg-blue-50 border-blue-300'
                            : 'hover:bg-gray-50 border-gray-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="exercise-option"
                          value={option}
                          checked={selectedAnswer === option}
                          onChange={(e) => setSelectedAnswer(e.target.value)}
                          disabled={showResult}
                          className="text-blue-600"
                        />
                        <span className="text-gray-900">{option}</span>
                      </label>
                    ))}
                  </div>

                  {!showResult ? (
                    <button
                      onClick={submitAnswer}
                      disabled={!selectedAnswer || isExerciseCompleted(exercises[currentExercise].id)}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                      {isExerciseCompleted(exercises[currentExercise].id) ? 'Ya completado ✓' : 'Enviar Respuesta'}
                    </button>
                  ) : (
                    <div className="space-y-4">
                      <div className={`p-4 rounded-lg ${
                        answerResult?.isCorrect 
                          ? 'bg-green-50 border border-green-200' 
                          : 'bg-red-50 border border-red-200'
                      }`}>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-lg">
                            {answerResult?.isCorrect ? '✅' : '❌'}
                          </span>
                          <span className={`font-semibold ${
                            answerResult?.isCorrect ? 'text-green-800' : 'text-red-800'
                          }`}>
                            {answerResult?.isCorrect ? '¡Correcto!' : 'Incorrecto'}
                          </span>
                        </div>
                        <p className={
                          answerResult?.isCorrect ? 'text-green-700' : 'text-red-700'
                        }>
                          {answerResult?.explanation}
                        </p>
                      </div>

                      <div className="flex space-x-4">
                        {currentExercise < exercises.length - 1 ? (
                          <button
                            onClick={nextExercise}
                            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
                          >
                            Siguiente Ejercicio →
                          </button>
                        ) : (
                          <button
                            onClick={() => navigate('/learning')}
                            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-200"
                          >
                            🎉 Completar Etapa
                          </button>
                        )}
                        
                        <button
                          onClick={() => {
                            setCurrentExercise(0);
                            setSelectedAnswer('');
                            setShowResult(false);
                            setAnswerResult(null);
                          }}
                          className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors duration-200"
                        >
                          Reiniciar Ejercicios
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default StageDetail;
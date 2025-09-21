import React from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Metodología de
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-300">
                Diseño Atómico
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Un enfoque sistemático para crear interfaces de usuario. 
              Inspirado en la química, descompone las interfaces en componentes básicos.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/learning')}
                className="bg-white text-blue-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-50 transform hover:scale-105 transition-all duration-200 shadow-lg"
              >
                🚀 Comenzar a Aprender
              </button>
              <button
                onClick={() => navigate('/components')}
                className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-blue-600 transform hover:scale-105 transition-all duration-200"
              >
                📚 Explorar Componentes
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Five Stages Overview */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Las 5 Etapas del Diseño Atómico
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Una metodología jerárquica que te ayuda a construir sistemas de diseño coherentes y escalables
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {/* Átomos */}
            <div className="text-center group cursor-pointer" onClick={() => navigate('/stage/atoms')}>
              <div className="bg-gradient-to-br from-red-400 to-red-600 w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold group-hover:scale-110 transition-transform duration-200 shadow-lg">
                ⚛️
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Átomos</h3>
              <p className="text-gray-600 text-sm">Bloques fundamentales como botones, inputs y etiquetas</p>
            </div>

            {/* Moléculas */}
            <div className="text-center group cursor-pointer" onClick={() => navigate('/stage/molecules')}>
              <div className="bg-gradient-to-br from-orange-400 to-orange-600 w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold group-hover:scale-110 transition-transform duration-200 shadow-lg">
                🧬
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Moléculas</h3>
              <p className="text-gray-600 text-sm">Grupos simples de átomos que funcionan juntos</p>
            </div>

            {/* Organismos */}
            <div className="text-center group cursor-pointer" onClick={() => navigate('/stage/organisms')}>
              <div className="bg-gradient-to-br from-green-400 to-green-600 w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold group-hover:scale-110 transition-transform duration-200 shadow-lg">
                🦠
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Organismos</h3>
              <p className="text-gray-600 text-sm">Componentes complejos formados por moléculas</p>
            </div>

            {/* Plantillas */}
            <div className="text-center group cursor-pointer" onClick={() => navigate('/stage/templates')}>
              <div className="bg-gradient-to-br from-blue-400 to-blue-600 w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold group-hover:scale-110 transition-transform duration-200 shadow-lg">
                📋
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Plantillas</h3>
              <p className="text-gray-600 text-sm">Diseños que organizan organismos sin contenido final</p>
            </div>

            {/* Páginas */}
            <div className="text-center group cursor-pointer" onClick={() => navigate('/stage/pages')}>
              <div className="bg-gradient-to-br from-purple-400 to-purple-600 w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold group-hover:scale-110 transition-transform duration-200 shadow-lg">
                📄
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Páginas</h3>
              <p className="text-gray-600 text-sm">Instancias reales con contenido que los usuarios ven</p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Benefits */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              ¿Por qué Diseño Atómico?
            </h2>
            <p className="text-xl text-gray-600">
              Ventajas clave que hacen de esta metodología un estándar en la industria
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-200">
              <div className="text-3xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">La Parte y el Todo</h3>
              <p className="text-gray-600">
                Capacidad de alternar entre lo abstracto y lo concreto. Ver interfaces 
                descompuestas y como experiencia final.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-200">
              <div className="text-3xl mb-4">🏗️</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Separación Clara</h3>
              <p className="text-gray-600">
                Separación limpia entre estructura y contenido. Lenguaje para discutir 
                patrones y su implementación.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-200">
              <div className="text-3xl mb-4">🌐</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Aplicabilidad Universal</h3>
              <p className="text-gray-600">
                Aplica a TODAS las interfaces de usuario. Agnóstico a la tecnología: 
                web, móvil, desktop.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Get Started */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            ¿Listo para Implementar Diseño Atómico?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Comienza tu viaje de aprendizaje interactivo y domina la metodología paso a paso
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left max-w-2xl mx-auto mb-8">
            <div className="bg-white bg-opacity-10 p-4 rounded-lg">
              <div className="text-2xl mb-2">✅</div>
              <h4 className="font-semibold text-white mb-1">Aprende Paso a Paso</h4>
              <p className="text-blue-100 text-sm">Guía completa de las 5 etapas con ejemplos reales</p>
            </div>
            
            <div className="bg-white bg-opacity-10 p-4 rounded-lg">
              <div className="text-2xl mb-2">🎮</div>
              <h4 className="font-semibold text-white mb-1">Ejercicios Interactivos</h4>
              <p className="text-blue-100 text-sm">Practica identificando y construyendo componentes</p>
            </div>
            
            <div className="bg-white bg-opacity-10 p-4 rounded-lg">
              <div className="text-2xl mb-2">📊</div>
              <h4 className="font-semibold text-white mb-1">Seguimiento de Progreso</h4>
              <p className="text-blue-100 text-sm">Monitorea tu avance y mejora continua</p>
            </div>
            
            <div className="bg-white bg-opacity-10 p-4 rounded-lg">
              <div className="text-2xl mb-2">🚀</div>
              <h4 className="font-semibold text-white mb-1">Ejemplos Visuales</h4>
              <p className="text-blue-100 text-sm">Visualiza cada concepto con ejemplos interactivos</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/learning')}
            className="bg-white text-blue-600 px-10 py-4 rounded-xl text-lg font-semibold hover:bg-blue-50 transform hover:scale-105 transition-all duration-200 shadow-lg"
          >
            🎓 Empezar Ahora
          </button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./components/HomePage";
import LearningPath from "./components/LearningPath";
import StageDetail from "./components/StageDetail";
import ComponentLibrary from "./components/ComponentLibrary";
import ProgressDashboard from "./components/ProgressDashboard";
import Navigation from "./components/Navigation";

function App() {
  const [userSession] = useState(() => {
    let session = localStorage.getItem('atomic_design_session');
    if (!session) {
      session = 'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('atomic_design_session', session);
    }
    return session;
  });

  return (
    <div className="App min-h-screen bg-gray-50">
      <BrowserRouter>
        <Navigation userSession={userSession} />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/learning" element={<LearningPath userSession={userSession} />} />
          <Route path="/stage/:stageId" element={<StageDetail userSession={userSession} />} />
          <Route path="/components" element={<ComponentLibrary />} />
          <Route path="/progress" element={<ProgressDashboard userSession={userSession} />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
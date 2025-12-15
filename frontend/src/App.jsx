import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import HomePage from './pages/HomePage';
import StartPage from './pages/StartPage';
import BerekeningPage from './pages/BerekeningPage';
import OverzichtPage from './pages/OverzichtPage';
import ResultaatPage from './pages/ResultaatPage';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/start" element={<StartPage />} />
          <Route path="/berekenen" element={<BerekeningPage />} />
          <Route path="/overzicht" element={<OverzichtPage />} />
          <Route path="/resultaat" element={<ResultaatPage />} />
          {/* Fallback route - redirect naar home als route niet bestaat */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const HomePage = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, loadUserData, isAdmin } = useApp();
  const [loginUsername, setLoginUsername] = useState('');
  const [showLogin, setShowLogin] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Check if admin is logged in, redirect to overzicht
  useEffect(() => {
    if (currentUser && isAdmin()) {
      navigate('/overzicht');
    }
  }, [currentUser, isAdmin, navigate]);

  const handleLogin = async () => {
    if (!loginUsername.trim()) {
      setLoginError('Voer je gebruikersnaam in');
      return;
    }

    try {
      // Check of gebruiker bestaat
      const response = await fetch(`http://localhost:3000/api/users/${loginUsername}`);
      
      if (response.ok) {
        const userData = await response.json();
        
        // Laad ALLE data van de gebruiker (inclusief woningdata)
        await loadUserData(userData.username);
        
        // Admin gaat naar overzicht, anderen naar berekenen
        if (userData.username === 'admin') {
          navigate('/overzicht');
        } else {
          navigate('/berekenen');
        }
      } else {
        setLoginError('Gebruikersnaam niet gevonden. Start een nieuwe berekening.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setLoginError('Fout bij inloggen. Probeer opnieuw.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block p-4 bg-primary-600 rounded-full mb-4">
            <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Verduurzamingshulp
          </h1>
          <p className="text-xl text-gray-600">
            Welkom bij de Verduurzamingshulp. Wat wil je doen?
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Nieuwe gebruiker */}
          <div 
            onClick={() => navigate('/start')}
            className="card hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1 border-2 border-transparent hover:border-primary-400"
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-4 bg-primary-100 rounded-full mb-4">
                <svg className="w-12 h-12 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Nieuwe Gebruiker
              </h2>
              <p className="text-gray-600 mb-4">
                Start een nieuwe berekening met een nieuwe gebruikersnaam
              </p>
              <button className="btn-primary w-full">
                Start Nieuw
              </button>
            </div>
          </div>

          {/* Bestaande gebruiker - login */}
          <div 
            onClick={() => setShowLogin(true)}
            className="card hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1 border-2 border-transparent hover:border-accent-400"
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-4 bg-accent-100 rounded-full mb-4">
                <svg className="w-12 h-12 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Inloggen
              </h2>
              <p className="text-gray-600 mb-4">
                Log in met je gebruikersnaam om verder te gaan
              </p>
              <button className="btn-secondary w-full">
                Inloggen
              </button>
            </div>
          </div>
        </div>

        {/* Login Modal */}
        {showLogin && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-gray-900">Inloggen</h3>
                <button 
                  onClick={() => {
                    setShowLogin(false);
                    setLoginError('');
                    setLoginUsername('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="mb-4">
                <label htmlFor="loginUsername" className="label">
                  Gebruikersnaam
                </label>
                <input
                  type="text"
                  id="loginUsername"
                  value={loginUsername}
                  onChange={(e) => {
                    setLoginUsername(e.target.value);
                    setLoginError('');
                  }}
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                  className="input-field"
                  placeholder="Voer je gebruikersnaam in"
                  autoFocus
                />
                {loginError && (
                  <p className="text-red-500 text-sm mt-1">{loginError}</p>
                )}
              </div>

              <button 
                onClick={handleLogin}
                className="btn-primary w-full"
              >
                Inloggen
              </button>
              
              <p className="text-sm text-gray-500 text-center mt-4">
                Geen account? Klik op "Nieuwe Gebruiker" om te starten.
              </p>
            </div>
          </div>
        )}


      </div>
    </div>
  );
};

export default HomePage;

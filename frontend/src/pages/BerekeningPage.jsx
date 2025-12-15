import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ChatBot from '../components/ChatBot';
import ProgressOverview from '../components/ProgressOverview';
import VloerForm from '../components/VloerForm';
import MurenForm from '../components/MurenForm';
import DakForm from '../components/DakForm';
import RamenForm from '../components/RamenForm';
import DeurenForm from '../components/DeurenForm';
import InstallatiesForm from '../components/InstallatiesForm';

const BerekeningPage = () => {
  const navigate = useNavigate();
  const { currentUser, saveData, logout, isAdmin } = useApp();
  const [activeStep, setActiveStep] = useState('vloer');

  // Check if user is logged in and redirect admin to overzicht
  React.useEffect(() => {
    if (!currentUser) {
      navigate('/start', { replace: true });
    } else if (isAdmin()) {
      navigate('/overzicht', { replace: true });
    }
  }, [currentUser, isAdmin, navigate]);

  if (!currentUser) {
    return null;
  }

  const steps = [
    { id: 'vloer', name: 'Vloer', icon: '⬛', component: VloerForm },
    { id: 'muren', name: 'Muren', icon: '🧱', component: MurenForm },
    { id: 'dak', name: 'Dak', icon: '🏠', component: DakForm },
    { id: 'ramen', name: 'Ramen', icon: '🪟', component: RamenForm },
    { id: 'deuren', name: 'Deuren', icon: '🚪', component: DeurenForm },
    { id: 'installaties', name: 'Installaties', icon: '🔧', component: InstallatiesForm }
  ];

  const currentStepIndex = steps.findIndex(s => s.id === activeStep);
  const CurrentFormComponent = steps[currentStepIndex].component;

  const handleSave = async (onderdeel, gegevens) => {
    try {
      await saveData(onderdeel, gegevens);
      return true;
    } catch (error) {
      console.error('Error saving:', error);
      alert('Er ging iets mis bij het opslaan. Probeer het opnieuw.');
      return false;
    }
  };

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setActiveStep(steps[currentStepIndex + 1].id);
    } else {
      // Laatste stap - ga naar persoonlijke resultaten
      navigate('/resultaat');
    }
  };

  const handleLogout = () => {
    if (confirm('Weet je zeker dat je wilt uitloggen? Je voortgang blijft opgeslagen.')) {
      logout();
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Energielabel Berekening</h1>
              <p className="text-sm text-gray-600">
                Gebruiker: <span className="font-semibold">{currentUser.username}</span> | 
                Adres: <span className="font-semibold">{currentUser.adres}</span>
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/resultaat')}
                className="btn-primary text-sm"
              >
                📊 Ga naar Label
              </button>
              <button
                onClick={() => navigate('/')}
                className="btn-secondary text-sm"
              >
                🏠 Home
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg"
              >
                Uitloggen
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <button
                  onClick={() => setActiveStep(step.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    activeStep === step.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span className="text-2xl">{step.icon}</span>
                  <span className="font-medium">{step.name}</span>
                </button>
                {index < steps.length - 1 && (
                  <div className="flex-1 h-1 bg-gray-200 mx-2">
                    <div
                      className={`h-full transition-all duration-500 ${
                        index < currentStepIndex ? 'bg-accent-500' : 'bg-gray-200'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content - 3 Kolommen */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* A. Hulpvenster (Links) */}
          <div className="lg:col-span-3">
            <div className="sticky top-24">
              <ChatBot currentStep={activeStep} />
            </div>
          </div>

          {/* B. Berekeningsgedeelte (Midden) */}
          <div className="lg:col-span-6">
            <div className="card">
              <CurrentFormComponent 
                onSave={handleSave}
                onNext={handleNext}
              />
            </div>
          </div>

          {/* C. Overzicht & Voortgang (Rechts) */}
          <div className="lg:col-span-3">
            <div className="sticky top-24">
              <ProgressOverview />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BerekeningPage;

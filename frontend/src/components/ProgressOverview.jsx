import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ProgressOverview = () => {
  const navigate = useNavigate();
  const { woningData, getProgress, currentUser } = useApp();
  const progress = getProgress();

  const steps = [
    { id: 'vloer', name: 'Vloer', icon: '⬛' },
    { id: 'muren', name: 'Muren', icon: '🧱' },
    { id: 'dak', name: 'Dak', icon: '🏠' },
    { id: 'ramen', name: 'Ramen', icon: '🪟' },
    { id: 'deuren', name: 'Deuren', icon: '🚪' },
    { id: 'installaties', name: 'Installaties', icon: '🔧' }
  ];

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Progress Bar */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-3">Voortgang</h3>
        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <div>
              <span className="text-xs font-semibold inline-block text-primary-600">
                {progress.completed} van {progress.total} stappen
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold inline-block text-primary-600">
                {progress.percentage}%
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-gray-200">
            <div
              style={{ width: `${progress.percentage}%` }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-500"
            ></div>
          </div>
        </div>

        {/* Step checklist */}
        <div className="space-y-2">
          {steps.map((step) => {
            const isComplete = woningData[step.id] && Object.keys(woningData[step.id]).length > 0;
            return (
              <div
                key={step.id}
                className={`flex items-center p-3 rounded-lg ${
                  isComplete ? 'bg-accent-50' : 'bg-gray-50'
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 ${
                  isComplete ? 'bg-accent-500 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  {isComplete ? (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <span className="text-xs font-bold">{steps.indexOf(step) + 1}</span>
                  )}
                </div>
                <span className="text-2xl mr-2">{step.icon}</span>
                <span className={`font-medium ${isComplete ? 'text-accent-700' : 'text-gray-600'}`}>
                  {step.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Samenvatting */}
      <div className="card flex-1 overflow-y-auto">
        <h3 className="font-semibold text-gray-900 mb-3">Samenvatting</h3>
        
        {currentUser && (
          <div className="mb-4 p-3 bg-primary-50 rounded-lg border border-primary-200">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Gebruiker:</span> {currentUser.username}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Adres:</span> {currentUser.adres}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Type:</span> {currentUser.woningtype}
            </p>
          </div>
        )}

        {Object.keys(woningData).length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <svg className="w-16 h-16 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm">Nog geen gegevens ingevoerd</p>
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(woningData).map(([onderdeel, gegevens]) => (
              <div key={onderdeel} className="p-3 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-sm text-gray-900 capitalize mb-2">
                  {onderdeel}
                </h4>
                <div className="text-xs text-gray-600 space-y-1">
                  {Object.entries(gegevens).map(([key, value]) => {
                    if (typeof value === 'object') return null;
                    return (
                      <div key={key} className="flex justify-between">
                        <span className="capitalize">{key.replace(/_/g, ' ')}:</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Geschatte Label */}
        {progress.percentage === 100 && (
          <div className="mt-4">
            <div className="p-4 bg-gradient-to-r from-accent-500 to-primary-500 rounded-lg text-white mb-3">
              <h4 className="font-semibold mb-2">🎯 Berekening compleet!</h4>
              <p className="text-sm text-white/90">
                Alle gegevens zijn ingevuld. Bekijk nu je gedetailleerde energielabel berekening.
              </p>
            </div>
            <button
              onClick={() => navigate('/resultaat')}
              className="w-full py-3 px-4 bg-accent-600 hover:bg-accent-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <span className="text-xl">📊</span>
              Bekijk Energielabel Berekening
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressOverview;

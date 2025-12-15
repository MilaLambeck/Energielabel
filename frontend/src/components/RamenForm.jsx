import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import HuisOrientatieMap from './HuisOrientatieMap';

const RamenForm = ({ onSave, onNext }) => {
  const { woningData, currentUser } = useApp();
  const [ramen, setRamen] = useState([]);
  const [showCanvas, setShowCanvas] = useState(true); // Default aan
  const [voorgevelOrientatie, setVoorgevelOrientatie] = useState(null);
  const [showOrientatieWizard, setShowOrientatieWizard] = useState(false);
  const [showBerekening, setShowBerekening] = useState(false);
  const [error, setError] = useState(null);
  const [renderError, setRenderError] = useState(null);

  useEffect(() => {
    try {
      console.log('RamenForm: useEffect triggered');
      console.log('woningData:', woningData);
      console.log('currentUser:', currentUser);
      
      if (woningData.ramen?.ramen) {
        setRamen(woningData.ramen.ramen);
      }
      
      // Controleer of oriëntatie is ingesteld (in currentUser of localStorage)
      const savedUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const orientatie = currentUser?.woningOrientatie || savedUser?.woningOrientatie;
      
      console.log('Orientatie found:', orientatie);
      
      if (orientatie) {
        // Oriëntatie wel ingesteld
        console.log('Orientation set, hiding wizard');
        setVoorgevelOrientatie(orientatie);
        setShowOrientatieWizard(false);
      } else {
        // Geen oriëntatie - gebruik standaard Zuid en verberg wizard
        console.log('No orientation, using default Zuid and hiding wizard');
        setVoorgevelOrientatie('Zuid');
        setShowOrientatieWizard(false);
      }
    } catch (err) {
      console.error('Error in RamenForm useEffect:', err);
      setError(err.message);
      // Bij error, gebruik standaard en verberg wizard
      setVoorgevelOrientatie('Zuid');
      setShowOrientatieWizard(false);
    }
  }, [woningData, currentUser]);

  const glasTypes = [
    { name: 'Enkel glas', uValue: 5.0 },
    { name: 'Dubbel glas', uValue: 2.8 },
    { name: 'HR+ glas', uValue: 2.0 },
    { name: 'HR++ glas', uValue: 1.2 },
    { name: 'HR+++ glas', uValue: 0.8 },
    { name: 'Triple glas', uValue: 0.6 },
  ];

  const kozijnTypes = [
    'Hout',
    'Kunststof (PVC)',
    'Aluminium',
    'Hout-aluminium'
  ];

  // Bereken relatieve oriëntaties op basis van voorgevel
  const getRelativeOrientaties = () => {
    if (!voorgevelOrientatie) return null;
    
    const windrichtingen = ['Noord', 'Noordoost', 'Oost', 'Zuidoost', 'Zuid', 'Zuidwest', 'West', 'Noordwest'];
    const startIndex = windrichtingen.indexOf(voorgevelOrientatie);
    
    return {
      voorkant: voorgevelOrientatie,
      rechterkant: windrichtingen[(startIndex + 2) % 8], // 90° rechts
      achterkant: windrichtingen[(startIndex + 4) % 8], // 180°
      linkerkant: windrichtingen[(startIndex + 6) % 8]  // 90° links
    };
  };

  const relativeOrientaties = getRelativeOrientaties();

  const handleOrientatieSet = (orientatie) => {
    setVoorgevelOrientatie(orientatie);
    setShowOrientatieWizard(false);
    
    // Update user data in localStorage EN backend
    const savedUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const updatedUser = { ...savedUser, woningOrientatie: orientatie };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    // Update backend
    if (savedUser.username) {
      fetch('http://localhost:3000/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
      }).catch(err => console.error('Error updating orientation:', err));
    }
  };

  const addRaam = () => {
    const newRaam = {
      id: Date.now(),
      naam: `Raam ${ramen.length + 1}`,
      aantal: 1,
      breedte: '',
      hoogte: '',
      glasType: '',
      kozijnType: '',
      uValue: '',
      oriëntatie: ''
    };
    setRamen([...ramen, newRaam]);
  };

  const removeRaam = (id) => {
    setRamen(ramen.filter(r => r.id !== id));
  };

  const updateRaam = (id, field, value) => {
    setRamen(ramen.map(r => {
      if (r.id === id) {
        const updated = { ...r, [field]: value };
        
        // Bereken U-waarde als glastype verandert
        if (field === 'glasType') {
          const glas = glasTypes.find(g => g.name === value);
          if (glas) {
            updated.uValue = glas.uValue.toFixed(2);
          }
        }
        
        return updated;
      }
      return r;
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Bereken totale oppervlakte en aantal (inclusief duplicaten)
    const totaleOppervlakte = ramen.reduce((sum, raam) => {
      const oppervlakte = (parseFloat(raam.breedte) || 0) * (parseFloat(raam.hoogte) || 0) * (parseInt(raam.aantal) || 1);
      return sum + oppervlakte;
    }, 0);
    
    const totaalAantalRamen = ramen.reduce((sum, raam) => sum + (parseInt(raam.aantal) || 1), 0);

    await onSave('ramen', {
      ramen,
      totaleOppervlakte: totaleOppervlakte.toFixed(2),
      aantalRamen: totaalAantalRamen
    });
    
    if (onNext) onNext();
  };

  // Error display
  if (error) {
    return (
      <div className="card bg-red-50 border-red-200">
        <h3 className="text-xl font-bold text-red-900 mb-4">⚠️ Fout bij laden van ramen formulier</h3>
        <p className="text-red-800 mb-4">Er is een fout opgetreden: {error}</p>
        <button 
          onClick={() => { setError(null); setShowOrientatieWizard(false); }} 
          className="btn-primary"
        >
          Opnieuw proberen
        </button>
      </div>
    );
  }

  // Loading state check
  if (!currentUser) {
    console.log('RamenForm: No currentUser, showing loading');
    return (
      <div className="card">
        <p className="text-gray-600">Laden...</p>
      </div>
    );
  }

  console.log('RamenForm: Rendering main form, showOrientatieWizard =', showOrientatieWizard);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Oriëntatie Wizard - Full screen modal */}
      {showOrientatieWizard && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
          <div className="min-h-screen p-6">
            <div className="max-w-6xl mx-auto">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    🧭 Stap 1: Bepaal je voorgevel oriëntatie
                  </h2>
                  <p className="text-gray-600">
                    Voordat we je ramen invoeren, moeten we weten welke kant je voorgevel (voordeur) op wijst.
                    Dit helpt ons automatisch de juiste oriëntatie per raam te bepalen.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowOrientatieWizard(false);
                    setVoorgevelOrientatie('Zuid'); // Default
                  }}
                  className="btn-secondary whitespace-nowrap"
                >
                  ⏭️ Overslaan
                </button>
              </div>

              <div className="card bg-blue-50 border-blue-200 mb-4">
                <p className="text-blue-900 mb-4">
                  <strong>Kies de windrichting waar je voordeur naar kijkt:</strong>
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { dir: 'Noord', icon: '⬆️' },
                    { dir: 'Noordoost', icon: '↗️' },
                    { dir: 'Oost', icon: '➡️' },
                    { dir: 'Zuidoost', icon: '↘️' },
                    { dir: 'Zuid', icon: '⬇️' },
                    { dir: 'Zuidwest', icon: '↙️' },
                    { dir: 'West', icon: '⬅️' },
                    { dir: 'Noordwest', icon: '↖️' }
                  ].map(({ dir, icon }) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => handleOrientatieSet(dir)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        voorgevelOrientatie === dir 
                          ? 'bg-primary-600 text-white border-primary-700 shadow-lg' 
                          : 'bg-white text-gray-700 border-gray-300 hover:border-primary-400 hover:shadow'
                      }`}
                    >
                      <div className="text-3xl mb-1">{icon}</div>
                      <div className="text-sm font-semibold">{dir}</div>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-blue-700 mt-3">
                  💡 Niet zeker? Gebruik Google Maps of kijk waar de zon 's middags staat (dat is Zuid).
                </p>
              </div>

              {voorgevelOrientatie && (
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => setShowOrientatieWizard(false)}
                    className="btn-primary text-lg px-8 py-4"
                  >
                    ✓ Bevestigen en doorgaan naar ramen
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!showOrientatieWizard && (
        <>
          {/* Oriëntatie Indicator */}
          <div className="card bg-blue-50 border-blue-200 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-900 mb-1">
                  🧭 <strong>Voorgevel oriëntatie:</strong> {voorgevelOrientatie || 'Zuid (standaard)'}
                </p>
                <p className="text-xs text-blue-700">
                  Ramen worden automatisch ingedeeld op basis van welke kant van je huis ze zitten.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOrientatieWizard(true)}
                className="btn-secondary text-sm"
              >
                Wijzigen
              </button>
            </div>
          </div>
        
          <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <span className="text-4xl mr-3">🪟</span>
          <h2 className="text-2xl font-bold text-gray-900">Ramen en Beglazing</h2>
        </div>
        <button
          type="button"
          onClick={addRaam}
          className="btn-accent text-sm"
        >
          + Raam Toevoegen
        </button>
      </div>

      {/* Interactieve plattegrond toggle */}
      <div className="card bg-primary-50 border border-primary-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <svg className="w-6 h-6 text-primary-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <div>
              <span className="font-semibold text-primary-900">Plattegrond weergave</span>
              <p className="text-xs text-primary-700">Voorgevel: {voorgevelOrientatie}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowOrientatieWizard(true)}
              className="text-sm text-primary-600 hover:text-primary-700 underline"
            >
              Wijzig oriëntatie
            </button>
            <button
              type="button"
              onClick={() => setShowCanvas(!showCanvas)}
              className="text-primary-600"
            >
              <svg className={`w-5 h-5 transition-transform ${showCanvas ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>

        {showCanvas && (
          <div className="mt-4 p-4 bg-white rounded-lg border-2 border-primary-300">
            <p className="text-sm font-semibold text-gray-700 mb-3">
              🧭 Plattegrond - Voorgevel: {voorgevelOrientatie}
            </p>
            
            {/* Visuele plattegrond */}
            <div className="relative bg-gray-100 rounded-lg p-8" style={{ minHeight: '400px' }}>
              {/* Huis vorm */}
              <div className="absolute inset-0 flex items-center justify-center p-12">
                <div className="relative w-full h-full max-w-md max-h-md">
                  {/* Huis rechthoek */}
                  <div className="w-full h-full border-8 border-gray-800 bg-gray-200 rounded-lg relative">
                    {/* Voorkant label (boven) */}
                    <div className="absolute -top-12 left-0 right-0 text-center">
                      <div className="inline-block px-4 py-2 bg-primary-600 text-white rounded-lg font-bold shadow-lg">
                        ⬆️ VOORKANT ({relativeOrientaties.voorkant})
                      </div>
                    </div>
                    
                    {/* Rechterkant label */}
                    <div className="absolute -right-24 top-1/2 -translate-y-1/2">
                      <div className="inline-block px-3 py-2 bg-blue-600 text-white rounded-lg font-semibold text-sm shadow-lg whitespace-nowrap">
                        ➡️ RECHTS ({relativeOrientaties.rechterkant})
                      </div>
                    </div>
                    
                    {/* Achterkant label (onder) */}
                    <div className="absolute -bottom-12 left-0 right-0 text-center">
                      <div className="inline-block px-4 py-2 bg-gray-600 text-white rounded-lg font-semibold shadow-lg">
                        ⬇️ ACHTERKANT ({relativeOrientaties.achterkant})
                      </div>
                    </div>
                    
                    {/* Linkerkant label */}
                    <div className="absolute -left-24 top-1/2 -translate-y-1/2">
                      <div className="inline-block px-3 py-2 bg-blue-600 text-white rounded-lg font-semibold text-sm shadow-lg whitespace-nowrap">
                        ⬅️ LINKS ({relativeOrientaties.linkerkant})
                      </div>
                    </div>

                    {/* Deur icoon (voorkant) */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <div className="w-8 h-12 bg-amber-800 rounded-sm border-2 border-amber-900">
                        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full absolute right-1 top-6"></div>
                      </div>
                    </div>

                    {/* Ramen weergeven op plattegrond */}
                    {ramen.map((raam, idx) => {
                      if (!relativeOrientaties) return null;
                      
                      let position = {};
                      const size = 'w-6 h-8';
                      
                      if (raam.oriëntatie === relativeOrientaties.voorkant) {
                        position = { top: '5%', left: `${20 + idx * 15}%` };
                      } else if (raam.oriëntatie === relativeOrientaties.rechterkant) {
                        position = { right: '5%', top: `${20 + idx * 15}%` };
                      } else if (raam.oriëntatie === relativeOrientaties.achterkant) {
                        position = { bottom: '5%', left: `${20 + idx * 15}%` };
                      } else if (raam.oriëntatie === relativeOrientaties.linkerkant) {
                        position = { left: '5%', top: `${20 + idx * 15}%` };
                      }
                      
                      return (
                        <div
                          key={raam.id}
                          className={`absolute ${size} bg-blue-300 border-2 border-blue-600 rounded-sm flex items-center justify-center text-xs font-bold text-blue-900`}
                          style={position}
                          title={`${raam.naam} - ${raam.oriëntatie}`}
                        >
                          {idx + 1}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>💡 Tip:</strong> De nummers op de plattegrond komen overeen met de ramen hieronder. 
                Selecteer de oriëntatie bij elk raam om ze op de juiste plek te plaatsen.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Ramen lijst */}
      {ramen.length === 0 ? (
        <div className="card text-center py-8 text-gray-400">
          <svg className="w-16 h-16 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <p>Geen ramen toegevoegd. Klik op "Raam Toevoegen" om te beginnen.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {ramen.map((raam, index) => (
            <div key={raam.id} className="card bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-lg text-gray-900">{raam.naam}</h3>
                <button
                  type="button"
                  onClick={() => removeRaam(raam.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>

              <div className="mb-3 p-3 bg-accent-50 border-l-4 border-accent-500 rounded">
                <label className="label text-xs font-bold text-accent-900">🔢 Aantal identieke ramen</label>
                <input
                  type="number"
                  value={raam.aantal}
                  onChange={(e) => updateRaam(raam.id, 'aantal', e.target.value)}
                  className="input-field text-sm font-semibold"
                  placeholder="1"
                  min="1"
                  max="50"
                  required
                />
                <p className="text-xs text-accent-700 mt-1">
                  Heb je meerdere dezelfde ramen? Vul hier het aantal in.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-3">
                <div>
                  <label className="label text-xs">Breedte (m)</label>
                  <input
                    type="number"
                    value={raam.breedte}
                    onChange={(e) => updateRaam(raam.id, 'breedte', e.target.value)}
                    className="input-field text-sm"
                    placeholder="1.2"
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <label className="label text-xs">Hoogte (m)</label>
                  <input
                    type="number"
                    value={raam.hoogte}
                    onChange={(e) => updateRaam(raam.id, 'hoogte', e.target.value)}
                    className="input-field text-sm"
                    placeholder="1.5"
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <label className="label text-xs">Oriëntatie (windrichting)</label>
                  <select
                    value={raam.oriëntatie}
                    onChange={(e) => updateRaam(raam.id, 'oriëntatie', e.target.value)}
                    className="input-field text-sm"
                    required
                  >
                    <option value="">Kies gevel...</option>
                    {relativeOrientaties && (
                      <>
                        <option value={relativeOrientaties.voorkant}>
                          🏠 Voorkant ({relativeOrientaties.voorkant})
                        </option>
                        <option value={relativeOrientaties.rechterkant}>
                          ➡️ Rechterkant ({relativeOrientaties.rechterkant})
                        </option>
                        <option value={relativeOrientaties.achterkant}>
                          🔙 Achterkant ({relativeOrientaties.achterkant})
                        </option>
                        <option value={relativeOrientaties.linkerkant}>
                          ⬅️ Linkerkant ({relativeOrientaties.linkerkant})
                        </option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">Glastype</label>
                  <select
                    value={raam.glasType}
                    onChange={(e) => updateRaam(raam.id, 'glasType', e.target.value)}
                    className="input-field text-sm"
                    required
                  >
                    <option value="">Kies...</option>
                    {glasTypes.map(type => (
                      <option key={type.name} value={type.name}>
                        {type.name} (U={type.uValue})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">Kozijnmateriaal</label>
                  <select
                    value={raam.kozijnType}
                    onChange={(e) => updateRaam(raam.id, 'kozijnType', e.target.value)}
                    className="input-field text-sm"
                    required
                  >
                    <option value="">Kies...</option>
                    {kozijnTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">U-waarde (berekend)</label>
                  <input
                    type="text"
                    value={raam.uValue}
                    readOnly
                    className="input-field text-sm bg-gray-100"
                  />
                </div>
              </div>
              
              {raam.breedte && raam.hoogte && (
                <div className="mt-2 p-2 bg-gray-100 rounded text-xs text-gray-700">
                  <strong>Per raam:</strong> {(parseFloat(raam.breedte) * parseFloat(raam.hoogte)).toFixed(2)} m²
                  {parseInt(raam.aantal) > 1 && (
                    <span className="ml-3">
                      <strong>Totaal ({raam.aantal}x):</strong> {((parseFloat(raam.breedte) * parseFloat(raam.hoogte)) * parseInt(raam.aantal)).toFixed(2)} m²
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Berekening sectie */}
      {ramen.length > 0 && (
        <div className="border-t pt-4">
          <button
            type="button"
            onClick={() => setShowBerekening(!showBerekening)}
            className="w-full py-3 px-4 bg-accent-50 hover:bg-accent-100 text-accent-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <span className="text-xl">📊</span>
            {showBerekening ? 'Verberg berekening' : 'Wil je meer weten? Bekijk de berekening'}
            <svg 
              className={`w-5 h-5 transition-transform ${showBerekening ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showBerekening && (
            <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-4">
              <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                🧮 Energieverlies Berekening - Ramen
              </h3>

              <div className="space-y-3 text-sm">
                {/* Totaal overzicht */}
                <div className="p-3 bg-white rounded border">
                  <p className="font-semibold text-gray-900 mb-2">📋 Overzicht ramen:</p>
                  <div className="space-y-2">
                    {ramen.map((raam, idx) => {
                      const oppPerRaam = parseFloat(raam.breedte) * parseFloat(raam.hoogte);
                      const totaalOpp = oppPerRaam * parseInt(raam.aantal);
                      return (
                        <div key={idx} className="text-xs bg-gray-50 p-2 rounded">
                          <strong>{raam.gevelpositie}:</strong> {raam.aantal}x {raam.glasType}<br/>
                          <span className="text-gray-600">
                            U={raam.uValue} W/m²K | {raam.breedte}×{raam.hoogte}m = {totaalOpp.toFixed(2)} m² totaal
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 pt-2 border-t font-semibold">
                    Totaal glasoppervlak: <strong>
                      {ramen.reduce((sum, r) => sum + (parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal)), 0).toFixed(2)} m²
                    </strong>
                  </div>
                </div>

                {/* Gemiddelde U-waarde */}
                <div className="p-3 bg-white rounded border">
                  <p className="font-semibold text-gray-900 mb-2">🔢 Stap 1: Gemiddelde U-waarde berekenen</p>
                  <p className="text-gray-700 mb-2">
                    We berekenen een gewogen gemiddelde op basis van glasoppervlak per raam.
                  </p>
                  <div className="bg-blue-50 p-2 rounded font-mono text-xs space-y-1">
                    {ramen.map((raam, idx) => {
                      const oppPerRaam = parseFloat(raam.breedte) * parseFloat(raam.hoogte);
                      const totaalOpp = oppPerRaam * parseInt(raam.aantal);
                      return (
                        <div key={idx}>
                          {raam.gevelpositie}: {totaalOpp.toFixed(2)} m² × {raam.uValue} = {(totaalOpp * parseFloat(raam.uValue)).toFixed(1)}
                        </div>
                      );
                    })}
                    <div className="pt-1 border-t border-blue-200 font-semibold">
                      Gemiddelde U = {(
                        ramen.reduce((sum, r) => {
                          const opp = parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal);
                          return sum + (opp * parseFloat(r.uValue));
                        }, 0) / ramen.reduce((sum, r) => sum + (parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal)), 0)
                      ).toFixed(2)} W/m²K
                    </div>
                  </div>
                </div>

                {/* Warmteverlies */}
                <div className="p-3 bg-white rounded border">
                  <p className="font-semibold text-gray-900 mb-2">🌡️ Stap 2: Warmteverlies berekenen</p>
                  <p className="text-gray-700 mb-2">
                    Warmteverlies = Gemiddelde U × Totaal oppervlak × Temperatuurverschil<br/>
                    <span className="text-xs">(20°C temperatuurverschil binnen/buiten)</span>
                  </p>
                  {(() => {
                    const totaalOpp = ramen.reduce((sum, r) => sum + (parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal)), 0);
                    const gemU = ramen.reduce((sum, r) => {
                      const opp = parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal);
                      return sum + (opp * parseFloat(r.uValue));
                    }, 0) / totaalOpp;
                    const warmteverlies = gemU * totaalOpp * 20;
                    return (
                      <div className="bg-blue-50 p-2 rounded font-mono text-xs">
                        Q = {gemU.toFixed(2)} × {totaalOpp.toFixed(2)} × 20<br/>
                        Q = <strong>{warmteverlies.toFixed(1)} Watt</strong>
                      </div>
                    );
                  })()}
                </div>

                {/* Jaarlijks energieverlies */}
                <div className="p-3 bg-white rounded border">
                  <p className="font-semibold text-gray-900 mb-2">📅 Stap 3: Jaarlijks energieverlies</p>
                  <p className="text-gray-700 mb-2">
                    Stookseizoen: 200 dagen × 16 uur = 3200 uur per jaar
                  </p>
                  {(() => {
                    const totaalOpp = ramen.reduce((sum, r) => sum + (parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal)), 0);
                    const gemU = ramen.reduce((sum, r) => {
                      const opp = parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal);
                      return sum + (opp * parseFloat(r.uValue));
                    }, 0) / totaalOpp;
                    const warmteverlies = gemU * totaalOpp * 20;
                    const jaarlijks = (warmteverlies * 3200) / 1000;
                    return (
                      <div className="bg-blue-50 p-2 rounded font-mono text-xs">
                        Energieverlies = {warmteverlies.toFixed(1)} W × 3200 uur<br/>
                        = <strong>{jaarlijks.toFixed(0)} kWh/jaar</strong>
                      </div>
                    );
                  })()}
                </div>

                {/* Kosten */}
                <div className="p-3 bg-green-50 rounded border border-green-300">
                  <p className="font-semibold text-green-900 mb-2">💰 Stap 4: Jaarlijkse kosten</p>
                  {(() => {
                    const totaalOpp = ramen.reduce((sum, r) => sum + (parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal)), 0);
                    const gemU = ramen.reduce((sum, r) => {
                      const opp = parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal);
                      return sum + (opp * parseFloat(r.uValue));
                    }, 0) / totaalOpp;
                    const warmteverlies = gemU * totaalOpp * 20;
                    const jaarlijks = (warmteverlies * 3200) / 1000;
                    const kosten = jaarlijks * 0.30;
                    const metHRPlusPlus = ((1.2 * totaalOpp * 20 * 3200) / 1000) * 0.30;
                    return (
                      <>
                        <div className="bg-white p-2 rounded font-mono text-xs mb-2">
                          Kosten = {jaarlijks.toFixed(0)} kWh × €0,30<br/>
                          = <strong className="text-green-700">€{kosten.toFixed(0)} per jaar</strong>
                        </div>
                        {gemU > 1.2 && (
                          <p className="text-xs text-gray-600">
                            💡 Met HR++ glas (U=1.2) zou dit dalen naar €{metHRPlusPlus.toFixed(0)} per jaar<br/>
                            <strong>Potentiële besparing: €{(kosten - metHRPlusPlus).toFixed(0)} per jaar</strong>
                          </p>
                        )}
                      </>
                    );
                  })()}
                </div>

                {/* Zonnewinst bonus */}
                <div className="p-3 bg-orange-50 rounded border border-orange-300">
                  <p className="font-semibold text-orange-900 mb-2">☀️ Zonnewinst (bonus!)</p>
                  <p className="text-sm text-gray-700">
                    Ramen op het zuiden leveren gratis warmte via zonlicht. Dit compenseert een deel van het verlies.
                  </p>
                  {(() => {
                    const zuidRamen = ramen.filter(r => 
                      r.orientatie?.includes('Zuid') && 
                      !r.orientatie?.includes('Noord')
                    );
                    if (zuidRamen.length > 0) {
                      const zuidOpp = zuidRamen.reduce((sum, r) => 
                        sum + (parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal)), 0
                      );
                      const zonnewinst = zuidOpp * 100 * 1000 / 1000; // ~100 kWh/m²/jaar voor Zuid
                      return (
                        <div className="bg-white p-2 rounded text-xs mt-2">
                          <strong>Zuid-gerichte ramen:</strong> {zuidOpp.toFixed(2)} m²<br/>
                          <strong>Zonnewinst:</strong> ~{zonnewinst.toFixed(0)} kWh/jaar (≈ €{(zonnewinst * 0.30).toFixed(0)})<br/>
                          <span className="text-green-600">✓ Dit helpt je energierekening te verlagen!</span>
                        </div>
                      );
                    } else {
                      return (
                        <p className="text-xs text-gray-600 mt-1">
                          Je hebt geen ramen op het zuiden. Overweeg bij renovatie ramen op het zuiden te plaatsen voor zonnewinst.
                        </p>
                      );
                    }
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-sm text-blue-900 mb-2">💡 Tip</h4>
        <p className="text-sm text-blue-800">
          <strong>U-waarde:</strong> hoe lager, hoe beter de isolatie.<br/>
          <strong>HR++ glas</strong> is de standaard voor nieuwbouw (U≈1.2).<br/>
          <strong>Triple glas</strong> biedt de beste isolatie (U≈0.6).
        </p>
      </div>

      {ramen.length > 0 && (
        <div className="flex gap-3 pt-4">
          <button type="submit" className="btn-primary flex-1">
            Opslaan en Afronden
          </button>
        </div>
      )}
        </>
      )}
    </form>
  );
};

export default RamenForm;

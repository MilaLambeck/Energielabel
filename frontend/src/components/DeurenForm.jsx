import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const DeurenForm = ({ onSave, onNext }) => {
  const { woningData } = useApp();
  const [deuren, setDeuren] = useState([]);
  const [showBerekening, setShowBerekening] = useState(false);

  useEffect(() => {
    if (woningData.deuren?.deuren) {
      setDeuren(woningData.deuren.deuren);
    } else {
      // Start met voordeur en achterdeur standaard
      const voordeur = {
        id: Date.now(),
        naam: 'Voordeur',
        aantal: 1,
        breedte: '1.0',
        hoogte: '2.1',
        deurType: '',
        beglazingType: 'Geen glas',
        beglazingOppervlakte: '0',
        uValue: '',
      };
      const achterdeur = {
        id: Date.now() + 1,
        naam: 'Achterdeur',
        aantal: 1,
        breedte: '1.0',
        hoogte: '2.1',
        deurType: '',
        beglazingType: 'Geen glas',
        beglazingOppervlakte: '0',
        uValue: '',
      };
      setDeuren([voordeur, achterdeur]);
    }
  }, [woningData]);

  const deurTypes = [
    { name: 'Houten deur (ongeïsoleerd)', uValue: 3.0 },
    { name: 'Houten deur (geïsoleerd)', uValue: 2.0 },
    { name: 'Kunststof deur', uValue: 1.8 },
    { name: 'Aluminium deur (ongeïsoleerd)', uValue: 3.5 },
    { name: 'Aluminium deur (geïsoleerd)', uValue: 2.2 },
    { name: 'Stalen deur (geïsoleerd)', uValue: 2.0 },
  ];

  const beglazingTypes = [
    { name: 'Geen glas', uValue: 0 },
    { name: 'Enkel glas', uValue: 5.0 },
    { name: 'Dubbel glas', uValue: 2.8 },
    { name: 'HR+ glas', uValue: 2.0 },
    { name: 'HR++ glas', uValue: 1.2 },
  ];

  const addDeur = () => {
    // Bepaal naam op basis van aantal deuren
    let naam;
    if (deuren.length === 0) {
      naam = 'Voordeur';
    } else if (deuren.length === 1) {
      naam = 'Achterdeur';
    } else if (deuren.length === 2) {
      naam = 'Andere buitendeur';
    } else {
      naam = `Deur ${deuren.length + 1}`;
    }
    
    const newDeur = {
      id: Date.now(),
      naam: naam,
      aantal: 1,
      breedte: '1.0',
      hoogte: '2.1',
      deurType: '',
      beglazingType: 'Geen glas',
      beglazingOppervlakte: '0',
      uValue: '',
    };
    setDeuren([...deuren, newDeur]);
  };

  const removeDeur = (id) => {
    setDeuren(deuren.filter(d => d.id !== id));
  };

  const updateDeur = (id, field, value) => {
    setDeuren(deuren.map(deur => {
      if (deur.id === id) {
        const updatedDeur = { ...deur, [field]: value };
        
        // Auto-bereken U-waarde als type is geselecteerd
        if (field === 'deurType' || field === 'beglazingType' || field === 'beglazingOppervlakte') {
          const deurType = field === 'deurType' ? value : updatedDeur.deurType;
          const beglazingType = field === 'beglazingType' ? value : updatedDeur.beglazingType;
          const beglazingOpp = parseFloat(field === 'beglazingOppervlakte' ? value : updatedDeur.beglazingOppervlakte) || 0;
          
          const deurData = deurTypes.find(d => d.name === deurType);
          const glasData = beglazingTypes.find(b => b.name === beglazingType);
          
          if (deurData) {
            const totaalOpp = parseFloat(updatedDeur.breedte) * parseFloat(updatedDeur.hoogte);
            const deurOpp = totaalOpp - beglazingOpp;
            
            // Gewogen gemiddelde U-waarde
            let gewogenU = deurData.uValue;
            if (beglazingOpp > 0 && glasData && glasData.uValue > 0) {
              gewogenU = (deurOpp * deurData.uValue + beglazingOpp * glasData.uValue) / totaalOpp;
            }
            
            updatedDeur.uValue = gewogenU.toFixed(2);
          }
        }
        
        return updatedDeur;
      }
      return deur;
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave('deuren', { deuren });
    if (onNext) onNext();
  };

  const getTotaalOppervlakte = () => {
    return deuren.reduce((sum, deur) => 
      sum + (parseFloat(deur.breedte) * parseFloat(deur.hoogte) * parseInt(deur.aantal)), 0
    );
  };

  const getGemiddeldeU = () => {
    const totaalOpp = getTotaalOppervlakte();
    if (totaalOpp === 0) return 0;
    
    const gewogenSum = deuren.reduce((sum, deur) => {
      const opp = parseFloat(deur.breedte) * parseFloat(deur.hoogte) * parseInt(deur.aantal);
      return sum + (opp * parseFloat(deur.uValue || 0));
    }, 0);
    
    return (gewogenSum / totaalOpp).toFixed(3);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            🚪 Buitendeuren
          </h2>
          <p className="text-gray-600 mt-1">
            Voeg alle buitendeuren toe (voordeur, achterdeur, tuindeuren)
          </p>
        </div>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          💡 <strong>Tip:</strong> Buitendeuren zijn vaak minder goed geïsoleerd dan muren. 
          De U-waarde geeft aan hoeveel warmte verloren gaat. Lagere U-waarde = betere isolatie.
        </p>
      </div>

      {deuren.map((deur, index) => (
        <div key={deur.id} className="p-6 bg-white border-2 border-gray-200 rounded-lg shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg text-gray-900">
              🚪 {deur.naam}
            </h3>
            {deuren.length > 1 && (
              <button
                type="button"
                onClick={() => removeDeur(deur.id)}
                className="text-red-600 hover:text-red-800 font-medium"
              >
                Verwijder
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Naam/Locatie</label>
              <input
                type="text"
                value={deur.naam}
                onChange={(e) => updateDeur(deur.id, 'naam', e.target.value)}
                className="input-field"
                placeholder="Bijv. Voordeur, Achterdeur"
              />
            </div>

            <div>
              <label className="label">Aantal deuren</label>
              <input
                type="number"
                value={deur.aantal}
                onChange={(e) => updateDeur(deur.id, 'aantal', e.target.value)}
                className="input-field"
                min="1"
                max="10"
              />
            </div>

            <div>
              <label className="label">Breedte (meter)</label>
              <input
                type="number"
                value={deur.breedte}
                onChange={(e) => updateDeur(deur.id, 'breedte', e.target.value)}
                className="input-field"
                step="0.1"
                min="0.5"
                max="3"
                placeholder="Bijv. 1.0"
              />
              <p className="text-xs text-gray-500 mt-1">Standaard voordeur: 1.0m</p>
            </div>

            <div>
              <label className="label">Hoogte (meter)</label>
              <input
                type="number"
                value={deur.hoogte}
                onChange={(e) => updateDeur(deur.id, 'hoogte', e.target.value)}
                className="input-field"
                step="0.1"
                min="1.5"
                max="3"
                placeholder="Bijv. 2.1"
              />
              <p className="text-xs text-gray-500 mt-1">Standaard voordeur: 2.1m</p>
            </div>

            <div>
              <label className="label">Type deur</label>
              <select
                value={deur.deurType}
                onChange={(e) => updateDeur(deur.id, 'deurType', e.target.value)}
                className="input-field"
              >
                <option value="">-- Selecteer type --</option>
                {deurTypes.map(type => (
                  <option key={type.name} value={type.name}>
                    {type.name} (U={type.uValue})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Beglazing in deur</label>
              <select
                value={deur.beglazingType}
                onChange={(e) => updateDeur(deur.id, 'beglazingType', e.target.value)}
                className="input-field"
              >
                {beglazingTypes.map(type => (
                  <option key={type.name} value={type.name}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            {deur.beglazingType !== 'Geen glas' && (
              <div>
                <label className="label">Glasoppervlakte (m²)</label>
                <input
                  type="number"
                  value={deur.beglazingOppervlakte}
                  onChange={(e) => updateDeur(deur.id, 'beglazingOppervlakte', e.target.value)}
                  className="input-field"
                  step="0.1"
                  min="0"
                  max={parseFloat(deur.breedte) * parseFloat(deur.hoogte)}
                  placeholder="Bijv. 0.5"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Max: {(parseFloat(deur.breedte) * parseFloat(deur.hoogte)).toFixed(2)} m²
                </p>
              </div>
            )}

            <div>
              <label className="label">U-waarde (berekend)</label>
              <input
                type="text"
                value={deur.uValue}
                readOnly
                className="input-field bg-gray-100 font-bold"
                placeholder="Wordt berekend"
              />
              <p className="text-xs text-gray-500 mt-1">
                Hoe lager, hoe beter geïsoleerd
              </p>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addDeur}
        className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-primary-500 hover:text-primary-600 font-medium transition-colors"
      >
        + Voeg nog een deur toe
      </button>

      {/* Berekening sectie */}
      {deuren.length > 0 && deuren.some(d => d.uValue) && (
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
                🧮 Energieverlies Berekening - Deuren
              </h3>

              <div className="space-y-3 text-sm">
                {/* Totaal overzicht */}
                <div className="p-3 bg-white rounded border">
                  <p className="font-semibold text-gray-900 mb-2">📋 Totaal overzicht:</p>
                  <ul className="space-y-1 text-gray-700">
                    <li>• Totaal aantal deuren: <strong>{deuren.reduce((sum, d) => sum + parseInt(d.aantal), 0)}</strong></li>
                    <li>• Totale oppervlakte: <strong>{getTotaalOppervlakte().toFixed(2)} m²</strong></li>
                    <li>• Gemiddelde U-waarde: <strong>{getGemiddeldeU()} W/m²K</strong></li>
                  </ul>
                </div>

                {/* Warmteverlies */}
                <div className="p-3 bg-white rounded border">
                  <p className="font-semibold text-gray-900 mb-2">🌡️ Warmteverlies berekenen</p>
                  <p className="text-gray-700 mb-2">
                    Warmteverlies = U-waarde × Oppervlakte × Temperatuurverschil<br/>
                    <span className="text-xs">(Gemiddeld 20°C verschil tussen binnen en buiten)</span>
                  </p>
                  <div className="bg-blue-50 p-2 rounded font-mono text-xs">
                    Q = U × A × ΔT<br/>
                    Q = {getGemiddeldeU()} × {getTotaalOppervlakte().toFixed(2)} × 20<br/>
                    Q = <strong>{(parseFloat(getGemiddeldeU()) * getTotaalOppervlakte() * 20).toFixed(1)} Watt</strong>
                  </div>
                </div>

                {/* Jaarlijks energieverlies */}
                <div className="p-3 bg-white rounded border">
                  <p className="font-semibold text-gray-900 mb-2">📅 Jaarlijks energieverlies</p>
                  <p className="text-gray-700 mb-2">
                    Stookseizoen: ongeveer 200 dagen × 16 uur per dag = 3200 uur
                  </p>
                  <div className="bg-blue-50 p-2 rounded font-mono text-xs">
                    Energieverlies per jaar = {(parseFloat(getGemiddeldeU()) * getTotaalOppervlakte() * 20).toFixed(1)} W × 3200 uur<br/>
                    = <strong>{((parseFloat(getGemiddeldeU()) * getTotaalOppervlakte() * 20 * 3200) / 1000).toFixed(0)} kWh/jaar</strong>
                  </div>
                </div>

                {/* Kosten */}
                <div className="p-3 bg-green-50 rounded border border-green-300">
                  <p className="font-semibold text-green-900 mb-2">💰 Jaarlijkse kosten</p>
                  <p className="text-gray-700 mb-2">
                    Bij €0,30 per kWh (gemiddelde gasprijs):
                  </p>
                  <div className="bg-white p-2 rounded font-mono text-xs">
                    Kosten = {((parseFloat(getGemiddeldeU()) * getTotaalOppervlakte() * 20 * 3200) / 1000).toFixed(0)} kWh × €0,30<br/>
                    = <strong className="text-green-700">€{((parseFloat(getGemiddeldeU()) * getTotaalOppervlakte() * 20 * 3200) / 1000 * 0.30).toFixed(0)} per jaar</strong>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    💡 Met goed geïsoleerde deuren (U≤2.0) kan dit verlies flink verminderen!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-4">
        <button
          type="submit"
          className="flex-1 btn-primary"
        >
          Opslaan en Verder
        </button>
      </div>
    </form>
  );
};

export default DeurenForm;

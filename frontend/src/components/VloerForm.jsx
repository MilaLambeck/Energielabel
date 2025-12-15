import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const VloerForm = ({ onSave, onNext }) => {
  const { woningData } = useApp();
  const [formData, setFormData] = useState({
    materiaal: '',
    dikte: '',
    oppervlakte: '',
    r_waarde: '',
    opmerking: ''
  });

  const [showBerekening, setShowBerekening] = useState(false);

  useEffect(() => {
    if (woningData.vloer) {
      setFormData(woningData.vloer);
    }
  }, [woningData]);

  const materialen = [
    { name: 'Geen isolatie', lambda: 0 },
    { name: 'EPS (Piepschuim)', lambda: 0.032 },
    { name: 'XPS', lambda: 0.028 },
    { name: 'PIR/PUR', lambda: 0.023 },
    { name: 'Glaswol', lambda: 0.035 },
    { name: 'Steenwol', lambda: 0.035 },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      // Bereken R-waarde automatisch als materiaal en dikte bekend zijn
      if (name === 'materiaal' || name === 'dikte') {
        const materiaal = name === 'materiaal' ? value : newData.materiaal;
        const dikte = name === 'dikte' ? value : newData.dikte;
        
        if (materiaal && dikte) {
          const mat = materialen.find(m => m.name === materiaal);
          if (mat && mat.lambda > 0) {
            // R = dikte (m) / lambda
            newData.r_waarde = ((parseFloat(dikte) / 100) / mat.lambda).toFixed(2);
          } else {
            newData.r_waarde = '0.00';
          }
        }
      }
      
      return newData;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave('vloer', formData);
    if (onNext) onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center mb-4">
        <span className="text-4xl mr-3">⬛</span>
        <h2 className="text-2xl font-bold text-gray-900">Vloerisolatie</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="label">Isolatiemateriaal</label>
          <select
            name="materiaal"
            value={formData.materiaal}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="">Selecteer materiaal...</option>
            {materialen.map(mat => (
              <option key={mat.name} value={mat.name}>
                {mat.name} {mat.lambda > 0 ? `(λ = ${mat.lambda})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Dikte isolatie (cm)</label>
          <input
            type="number"
            name="dikte"
            value={formData.dikte}
            onChange={handleChange}
            className="input-field"
            placeholder="Bijv. 10"
            min="0"
            step="0.1"
            required
          />
        </div>

        <div>
          <label className="label">Oppervlakte (m²)</label>
          <input
            type="number"
            name="oppervlakte"
            value={formData.oppervlakte}
            onChange={handleChange}
            className="input-field"
            placeholder="Bijv. 50"
            min="0"
            step="0.1"
            required
          />
        </div>

        <div>
          <label className="label">R-waarde (berekend)</label>
          <input
            type="text"
            name="r_waarde"
            value={formData.r_waarde}
            readOnly
            className="input-field bg-gray-100"
            placeholder="Wordt automatisch berekend"
          />
        </div>
      </div>

      <div>
        <label className="label">Opmerkingen (optioneel)</label>
        <textarea
          name="opmerking"
          value={formData.opmerking}
          onChange={handleChange}
          className="input-field"
          rows="3"
          placeholder="Bijv. kruipruimte, vloerverwarming..."
        />
      </div>

      {/* Berekening sectie */}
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

        {showBerekening && formData.oppervlakte && formData.r_waarde && (
          <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-4">
            <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
              🧮 Energieverlies Berekening - Vloer
            </h3>

            <div className="space-y-3 text-sm">
              {/* Stap 1: Ingevoerde gegevens */}
              <div className="p-3 bg-white rounded border">
                <p className="font-semibold text-gray-900 mb-2">📋 Ingevoerde gegevens:</p>
                <ul className="space-y-1 text-gray-700">
                  <li>• Oppervlakte vloer: <strong>{formData.oppervlakte} m²</strong></li>
                  <li>• Isolatiemateriaal: <strong>{formData.materiaal}</strong></li>
                  <li>• Dikte isolatie: <strong>{formData.dikte} cm</strong></li>
                  <li>• R-waarde: <strong>{formData.r_waarde} m²K/W</strong></li>
                </ul>
              </div>

              {/* Stap 1a: R-waarde berekening */}
              {(() => {
                const mat = materialen.find(m => m.name === formData.materiaal);
                return mat && mat.lambda > 0 && formData.dikte ? (
                  <div className="p-3 bg-purple-50 rounded border border-purple-200">
                    <p className="font-semibold text-purple-900 mb-2">🔬 Stap 1: R-waarde berekenen</p>
                    <p className="text-gray-700 mb-2">
                      R-waarde = Dikte (in meters) ÷ Lambda-waarde (λ)
                    </p>
                    <div className="bg-white p-2 rounded font-mono text-xs space-y-1">
                      <div>Lambda (λ) van {formData.materiaal}: <strong>{mat.lambda} W/mK</strong></div>
                      <div>Dikte: {formData.dikte} cm = <strong>{(parseFloat(formData.dikte) / 100).toFixed(3)} m</strong></div>
                      <div className="pt-2 border-t border-gray-200">
                        R = {(parseFloat(formData.dikte) / 100).toFixed(3)} ÷ {mat.lambda}<br/>
                        R = <strong className="text-purple-700">{formData.r_waarde} m²K/W</strong>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      💡 Hoe hoger de R-waarde, hoe beter de isolatie!
                    </p>
                  </div>
                ) : null;
              })()}

              {/* Stap 2: U-waarde berekening */}
              <div className="p-3 bg-white rounded border">
                <p className="font-semibold text-gray-900 mb-2">🔢 Stap 2: U-waarde berekenen</p>
                <p className="text-gray-700 mb-2">
                  De U-waarde geeft aan hoeveel warmte er per m² verloren gaat per graad temperatuurverschil.
                </p>
                <div className="bg-blue-50 p-2 rounded font-mono text-xs">
                  U = 1 / R<br/>
                  U = 1 / {formData.r_waarde}<br/>
                  U = <strong>{(1 / parseFloat(formData.r_waarde)).toFixed(3)} W/m²K</strong>
                </div>
              </div>

              {/* Stap 3: Warmteverlies */}
              <div className="p-3 bg-white rounded border">
                <p className="font-semibold text-gray-900 mb-2">🌡️ Stap 3: Warmteverlies berekenen</p>
                <p className="text-gray-700 mb-2">
                  Warmteverlies = U-waarde × Oppervlakte × Temperatuurverschil<br/>
                  <span className="text-xs">(We gebruiken gemiddeld 10°C verschil tussen binnen en kruipruimte/grond)</span>
                </p>
                <div className="bg-blue-50 p-2 rounded font-mono text-xs">
                  Q = U × A × ΔT<br/>
                  Q = {(1 / parseFloat(formData.r_waarde)).toFixed(3)} × {formData.oppervlakte} × 10<br/>
                  Q = <strong>{((1 / parseFloat(formData.r_waarde)) * parseFloat(formData.oppervlakte) * 10).toFixed(1)} Watt</strong>
                </div>
              </div>

              {/* Stap 4: Jaarlijks energieverlies */}
              <div className="p-3 bg-white rounded border">
                <p className="font-semibold text-gray-900 mb-2">📅 Stap 4: Jaarlijks energieverlies</p>
                <p className="text-gray-700 mb-2">
                  Stookseizoen: ongeveer 200 dagen × 16 uur per dag = 3200 uur
                </p>
                <div className="bg-blue-50 p-2 rounded font-mono text-xs">
                  Energieverlies per jaar = {((1 / parseFloat(formData.r_waarde)) * parseFloat(formData.oppervlakte) * 10).toFixed(1)} W × 3200 uur<br/>
                  = <strong>{(((1 / parseFloat(formData.r_waarde)) * parseFloat(formData.oppervlakte) * 10 * 3200) / 1000).toFixed(0)} kWh/jaar</strong>
                </div>
              </div>

              {/* Stap 5: Kosten */}
              <div className="p-3 bg-green-50 rounded border border-green-300">
                <p className="font-semibold text-green-900 mb-2">💰 Stap 5: Jaarlijkse kosten</p>
                <p className="text-gray-700 mb-2">
                  Bij €0,30 per kWh (gemiddelde gasprijs):
                </p>
                <div className="bg-white p-2 rounded font-mono text-xs">
                  Kosten = {(((1 / parseFloat(formData.r_waarde)) * parseFloat(formData.oppervlakte) * 10 * 3200) / 1000).toFixed(0)} kWh × €0,30<br/>
                  = <strong className="text-green-700">€{(((1 / parseFloat(formData.r_waarde)) * parseFloat(formData.oppervlakte) * 10 * 3200) / 1000 * 0.30).toFixed(0)} per jaar</strong>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  💡 Met betere isolatie (R=4.0) zou dit dalen naar €{(((1 / 4.0) * parseFloat(formData.oppervlakte) * 10 * 3200) / 1000 * 0.30).toFixed(0)} per jaar
                </p>
              </div>

              {/* Vergelijking met norm */}
              <div className="p-3 bg-yellow-50 rounded border border-yellow-300">
                <p className="font-semibold text-yellow-900 mb-2">⚖️ Vergelijking met norm</p>
                <p className="text-sm text-gray-700">
                  {parseFloat(formData.r_waarde) >= 2.5 
                    ? `✅ Je vloer voldoet aan de Bouwbesluit norm (R ≥ 2.5)` 
                    : `⚠️ Je vloer voldoet NIET aan de Bouwbesluit norm (R ≥ 2.5). Verbetering mogelijk!`}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Referentie afbeelding */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-sm text-blue-900 mb-2">💡 Tip</h4>
        <p className="text-sm text-blue-800">
          Vloerisolatie is vooral belangrijk bij een kruipruimte of kelder. 
          Typische dikte: 8-15 cm. Dit kan tot 15% besparing opleveren op je energierekening.
        </p>
      </div>

      <div className="flex gap-3 pt-4">
        <button type="submit" className="btn-primary flex-1">
          Opslaan en Verder
        </button>
      </div>
    </form>
  );
};

export default VloerForm;

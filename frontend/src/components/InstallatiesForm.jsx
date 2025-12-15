import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const InstallatiesForm = ({ onSave, onNext }) => {
  const { woningData } = useApp();
  const [formData, setFormData] = useState({
    // Verwarming
    verwarmingsType: '',
    cvKetelMerk: '',
    cvKetelType: '',
    cvKetelJaar: '',
    verwarmingsRendement: '',
    verwarmingsSysteem: '', // Radiatoren of vloerverwarming
    thermostaatType: '', // Aan/uit, modulerend, slim
    stooktemperatuur: '', // 19, 20, 21+ graden
    
    // Warm water
    warmwaterType: '',
    warmwaterJaar: '',
    zonneboiler: false,
    leidingenGeïsoleerd: false, // Zijn warmwaterleidingen geïsoleerd
    aantalBewoners: '', // Voor warmwaterverbruik berekening
    
    // Ventilatie
    ventilatieType: '',
    ventilatieJaar: '',
    mechanischVentilatie: false,
    
    // Airconditioning
    heeftAirco: false,
    aircoType: '',
    aircoAantalUnits: '',
    aircoBouwjaar: '',
    
    // Zonnepanelen
    heeftZonnepanelen: false,
    aantalZonnepanelen: '',
    wattPiek: '',
    zonnepanelenJaar: '',
    pvOrientatie: '', // N, NO, O, ZO, Z, ZW, W, NW
    pvHelling: '', // 0-90 graden
    
    // Thuisbatterij
    heeftThuisbatterij: false,
    thuisbatterijCapaciteit: '', // in kWh
    
    // Overig
    opmerking: ''
  });

  const [showBerekening, setShowBerekening] = useState(false);

  useEffect(() => {
    if (woningData.installaties) {
      setFormData(woningData.installaties);
    }
  }, [woningData]);

  const verwarmingsTypes = [
    'HR-combiketel (gas)',
    'HR-ketel + boiler (gas)',
    'Conventionele CV-ketel (gas)',
    'Warmtepomp (elektrisch)',
    'Hybride warmtepomp',
    'Stadsverwarming',
    'Elektrische verwarming',
    'Houtkachel/pelletkachel',
    'Geen centrale verwarming'
  ];

  const ventilatieTypes = [
    'Natuurlijke ventilatie (roosters)',
    'Mechanische afzuiging',
    'Gebalanceerde ventilatie (wtw)',
    'Geen ventilatie'
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave('installaties', formData);
    if (onNext) onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center mb-4">
        <span className="text-4xl mr-3">🔧</span>
        <h2 className="text-2xl font-bold text-gray-900">Installaties</h2>
      </div>

      {/* Verwarming */}
      <div className="p-4 bg-orange-50 border-l-4 border-orange-400 rounded">
        <h3 className="font-bold text-lg text-gray-900 mb-3">🔥 Verwarming</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">Type verwarming *</label>
            <select
              name="verwarmingsType"
              value={formData.verwarmingsType}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Selecteer type...</option>
              {verwarmingsTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Bouwjaar installatie</label>
            <input
              type="number"
              name="cvKetelJaar"
              value={formData.cvKetelJaar}
              onChange={handleChange}
              className="input-field"
              placeholder="Bijv. 2015"
              min="1970"
              max="2025"
            />
          </div>

          {formData.verwarmingsType.includes('ketel') && (
            <>
              <div>
                <label className="label">Merk CV-ketel</label>
                <input
                  type="text"
                  name="cvKetelMerk"
                  value={formData.cvKetelMerk}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Bijv. Nefit, Remeha, Intergas"
                />
              </div>

              <div>
                <label className="label">Type/Model</label>
                <input
                  type="text"
                  name="cvKetelType"
                  value={formData.cvKetelType}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Bijv. HR Ecomline"
                />
              </div>

              <div>
                <label className="label">Rendement (%)</label>
                <input
                  type="number"
                  name="verwarmingsRendement"
                  value={formData.verwarmingsRendement}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Bijv. 107 (HR-ketel >105%)"
                  min="70"
                  max="110"
                  step="0.1"
                />
              </div>
            </>
          )}

          {/* Verwarmingssysteem (radiatoren/vloerverwarming) */}
          <div>
            <label className="label">Verwarmingssysteem *</label>
            <select
              name="verwarmingsSysteem"
              value={formData.verwarmingsSysteem}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">-- Selecteer systeem --</option>
              <option value="Radiatoren">Radiatoren (hoge temperatuur)</option>
              <option value="Vloerverwarming">Vloerverwarming (lage temperatuur)</option>
              <option value="Radiatoren + vloerverwarming">Combinatie (radiatoren + vloerverwarming)</option>
              <option value="Luchtverwarming">Luchtverwarming</option>
            </select>
            <p className="text-xs text-gray-600 mt-1">
              💡 Vloerverwarming is efficiënter door lagere aanvoertemperatuur (35-40°C vs 70-90°C)
            </p>
          </div>

          {/* Thermostaat type */}
          <div>
            <label className="label">Type thermostaat *</label>
            <select
              name="thermostaatType"
              value={formData.thermostaatType}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">-- Selecteer type --</option>
              <option value="Aan/uit">Eenvoudige thermostaat (aan/uit)</option>
              <option value="Modulerend">Modulerende thermostaat (OpenTherm)</option>
              <option value="Slimme thermostaat">Slimme thermostaat (Tado, Nest, etc.)</option>
              <option value="Geen">Geen thermostaat</option>
            </select>
            <p className="text-xs text-gray-600 mt-1">
              💡 Modulerende en slimme thermostaten besparen 5-15% energie
            </p>
          </div>

          {/* Stooktemperatuur */}
          <div>
            <label className="label">Gewenste binnentemperatuur (overdag) *</label>
            <select
              name="stooktemperatuur"
              value={formData.stooktemperatuur}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">-- Selecteer temperatuur --</option>
              <option value="18">18°C (zuinig)</option>
              <option value="19">19°C</option>
              <option value="20">20°C (standaard)</option>
              <option value="21">21°C</option>
              <option value="22">22°C of hoger (comfortabel maar kostbaar)</option>
            </select>
            <p className="text-xs text-gray-600 mt-1">
              💡 Elke graad lager stook je bespaart ~6% energiekosten
            </p>
          </div>
        </div>
      </div>

      {/* Warm water */}
      <div className="p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
        <h3 className="font-bold text-lg text-gray-900 mb-3">💧 Warm water</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Warm water via</label>
            <select
              name="warmwaterType"
              value={formData.warmwaterType}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Selecteer...</option>
              <option value="CV-ketel (combi)">CV-ketel (combi)</option>
              <option value="Boiler met CV">Boiler met CV</option>
              <option value="Elektrische boiler">Elektrische boiler</option>
              <option value="Warmtepomp boiler">Warmtepomp boiler</option>
              <option value="Zonneboiler">Zonneboiler</option>
            </select>
          </div>

          <div>
            <label className="label">Bouwjaar warm water installatie</label>
            <input
              type="number"
              name="warmwaterJaar"
              value={formData.warmwaterJaar}
              onChange={handleChange}
              className="input-field"
              placeholder="Bijv. 2018"
              min="1970"
              max="2025"
            />
          </div>

          <div className="flex items-center">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="zonneboiler"
                checked={formData.zonneboiler}
                onChange={handleChange}
                className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="ml-2 text-gray-700">Zonneboiler aanwezig</span>
            </label>
          </div>

          {/* Warmwaterleidingen geïsoleerd */}
          <div>
            <label className="label">Zijn de warmwaterleidingen geïsoleerd? *</label>
            <select
              name="leidingenGeïsoleerd"
              value={formData.leidingenGeïsoleerd}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">-- Selecteer --</option>
              <option value="true">Ja, leidingen zijn geïsoleerd</option>
              <option value="false">Nee, geen isolatie</option>
              <option value="gedeeltelijk">Gedeeltelijk geïsoleerd</option>
            </select>
            <p className="text-xs text-gray-600 mt-1">
              💡 Geïsoleerde leidingen voorkomen warmteverlies en besparen ~5-10% op warmwater
            </p>
          </div>

          {/* Aantal bewoners */}
          <div>
            <label className="label">Aantal bewoners in huishouden *</label>
            <select
              name="aantalBewoners"
              value={formData.aantalBewoners}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">-- Selecteer aantal --</option>
              <option value="1">1 persoon</option>
              <option value="2">2 personen</option>
              <option value="3">3 personen</option>
              <option value="4">4 personen</option>
              <option value="5">5 of meer personen</option>
            </select>
            <p className="text-xs text-gray-600 mt-1">
              💡 Belangrijk voor berekening warmwaterverbruik (~50L per persoon per dag)
            </p>
          </div>
        </div>
      </div>

      {/* Ventilatie */}
      <div className="p-4 bg-green-50 border-l-4 border-green-400 rounded">
        <h3 className="font-bold text-lg text-gray-900 mb-3">💨 Ventilatie</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Type ventilatie *</label>
            <select
              name="ventilatieType"
              value={formData.ventilatieType}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Selecteer type...</option>
              {ventilatieTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Bouwjaar ventilatie</label>
            <input
              type="number"
              name="ventilatieJaar"
              value={formData.ventilatieJaar}
              onChange={handleChange}
              className="input-field"
              placeholder="Bijv. 2019"
              min="1970"
              max="2025"
            />
          </div>

          <div className="flex items-center">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="mechanischVentilatie"
                checked={formData.mechanischVentilatie}
                onChange={handleChange}
                className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="ml-2 text-gray-700">Mechanische ventilatie</span>
            </label>
          </div>
        </div>
      </div>

      {/* Airconditioning */}
      <div className="p-4 bg-cyan-50 border-l-4 border-cyan-400 rounded">
        <h3 className="font-bold text-lg text-gray-900 mb-3">❄️ Airconditioning / Koeling</h3>
        
        <div className="mb-4">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              name="heeftAirco"
              checked={formData.heeftAirco}
              onChange={handleChange}
              className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <span className="ml-2 text-gray-700 font-medium">Ik heb airconditioning</span>
          </label>
        </div>

        {formData.heeftAirco && (
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Type airco</label>
              <select
                name="aircoType"
                value={formData.aircoType}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">Selecteer type...</option>
                <option value="Split-unit (mobiel)">Split-unit (mobiel)</option>
                <option value="Split-unit (vast)">Split-unit (vast)</option>
                <option value="Multi-split systeem">Multi-split systeem</option>
                <option value="Inverter airco">Inverter airco</option>
                <option value="Airco met warmtepomp">Airco met warmtepomp (heating & cooling)</option>
                <option value="Vaste raamunit">Vaste raamunit</option>
              </select>
            </div>

            <div>
              <label className="label">Aantal units</label>
              <input
                type="number"
                name="aircoAantalUnits"
                value={formData.aircoAantalUnits}
                onChange={handleChange}
                className="input-field"
                placeholder="Bijv. 2"
                min="1"
                max="10"
              />
            </div>

            <div>
              <label className="label">Bouwjaar airco</label>
              <input
                type="number"
                name="aircoBouwjaar"
                value={formData.aircoBouwjaar}
                onChange={handleChange}
                className="input-field"
                placeholder="Bijv. 2020"
                min="1990"
                max="2025"
              />
            </div>

            <div className="flex items-center">
              <div className="p-3 bg-cyan-100 rounded-lg">
                <p className="text-xs text-cyan-800">
                  <strong>💡 Tip:</strong> Airco's met warmtepomp functie (heating & cooling) kunnen ook verwarmen en zijn energiezuiniger!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Zonnepanelen */}
      <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
        <h3 className="font-bold text-lg text-gray-900 mb-3">☀️ Zonnepanelen</h3>
        
        <div className="mb-4">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              name="heeftZonnepanelen"
              checked={formData.heeftZonnepanelen}
              onChange={handleChange}
              className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <span className="ml-2 text-gray-700 font-medium">Ik heb zonnepanelen</span>
          </label>
        </div>

        {formData.heeftZonnepanelen && (
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Aantal zonnepanelen</label>
              <input
                type="number"
                name="aantalZonnepanelen"
                value={formData.aantalZonnepanelen}
                onChange={handleChange}
                className="input-field"
                placeholder="Bijv. 10"
                min="1"
              />
            </div>

            <div>
              <label className="label">Wattpiek per paneel (Wp)</label>
              <input
                type="number"
                name="wattPiek"
                value={formData.wattPiek}
                onChange={handleChange}
                className="input-field"
                placeholder="Bijv. 300"
                min="100"
                max="600"
              />
            </div>

            <div>
              <label className="label">Jaar van installatie</label>
              <input
                type="number"
                name="zonnepanelenJaar"
                value={formData.zonnepanelenJaar}
                onChange={handleChange}
                className="input-field"
                placeholder="Bijv. 2021"
                min="2000"
                max="2025"
              />
            </div>

            <div>
              <label className="label">Oriëntatie van de panelen</label>
              <select
                name="pvOrientatie"
                value={formData.pvOrientatie}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">-- Selecteer --</option>
                <option value="N">Noord (N) - minste opbrengst</option>
                <option value="NO">Noordoost (NO)</option>
                <option value="O">Oost (O)</option>
                <option value="ZO">Zuidoost (ZO) - goed</option>
                <option value="Z">Zuid (Z) - optimaal!</option>
                <option value="ZW">Zuidwest (ZW) - goed</option>
                <option value="W">West (W)</option>
                <option value="NW">Noordwest (NW)</option>
              </select>
              <p className="text-xs text-gray-600 mt-1">
                ☀️ Zuid = 100% | Oost/West = 85% | Noord = 60% opbrengst
              </p>
            </div>

            <div>
              <label className="label">Hellingshoek van het dak (graden)</label>
              <input
                type="number"
                name="pvHelling"
                value={formData.pvHelling}
                onChange={handleChange}
                className="input-field"
                placeholder="Bijv. 35"
                min="0"
                max="90"
              />
              <p className="text-xs text-gray-600 mt-1">
                📐 0° = plat dak | 30-40° = optimaal in NL | 90° = verticale muur
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Thuisbatterij */}
      <div className="p-4 bg-purple-50 border-l-4 border-purple-400 rounded">
        <h3 className="font-bold text-lg text-gray-900 mb-3">🔋 Thuisbatterij (Energieopslag)</h3>
        
        <div className="mb-4">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              name="heeftThuisbatterij"
              checked={formData.heeftThuisbatterij}
              onChange={handleChange}
              className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <span className="ml-2 text-gray-700 font-medium">Ik heb een thuisbatterij</span>
          </label>
        </div>

        {formData.heeftThuisbatterij && (
          <div>
            <label className="label">Capaciteit batterij (kWh)</label>
            <input
              type="number"
              name="thuisbatterijCapaciteit"
              value={formData.thuisbatterijCapaciteit}
              onChange={handleChange}
              className="input-field"
              placeholder="Bijv. 10"
              min="1"
              max="100"
              step="0.5"
            />
            <p className="text-xs text-gray-600 mt-1">
              💡 Een thuisbatterij slaat overtollige zonne-energie op voor later gebruik, wat je zelfvoorzienendheid verhoogt.
            </p>
          </div>
        )}
      </div>

      {/* Opmerkingen */}
      <div>
        <label className="label">Overige opmerkingen (optioneel)</label>
        <textarea
          name="opmerking"
          value={formData.opmerking}
          onChange={handleChange}
          className="input-field"
          rows="3"
          placeholder="Bijv. recent vervangen, plannen voor upgrade..."
        />
      </div>

      {/* Berekening sectie */}
      {formData.verwarmingsType && (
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
                🧮 Energie Berekening - Installaties
              </h3>

              <div className="space-y-3 text-sm">
                {/* Verwarming rendement */}
                <div className="p-3 bg-white rounded border">
                  <p className="font-semibold text-gray-900 mb-2">🔥 Verwarmingsrendement</p>
                  <ul className="space-y-1 text-gray-700">
                    <li>• Type: <strong>{formData.verwarmingsType}</strong></li>
                    {formData.verwarmingsRendement && (
                      <li>• Rendement: <strong>{formData.verwarmingsRendement}%</strong></li>
                    )}
                  </ul>
                  {(() => {
                    let rendement = parseFloat(formData.verwarmingsRendement) || 0;
                    if (rendement === 0) {
                      // Schat rendement op basis van type
                      if (formData.verwarmingsType.includes('HR-combi')) rendement = 107;
                      else if (formData.verwarmingsType.includes('HR-')) rendement = 105;
                      else if (formData.verwarmingsType.includes('Warmtepomp')) rendement = 300;
                      else if (formData.verwarmingsType.includes('Conventionele')) rendement = 80;
                      else rendement = 90;
                    }
                    
                    const basisVerbruik = 15000; // Gemiddeld gasverbruik (kWh) voor verwarming
                    const werkelijkVerbruik = basisVerbruik / (rendement / 100);
                    
                    return (
                      <div className="mt-2 bg-blue-50 p-2 rounded text-xs">
                        <p className="mb-1">
                          <strong>Berekening energieverbruik voor verwarming:</strong>
                        </p>
                        <div className="font-mono">
                          Warmtebehoefte: {basisVerbruik.toFixed(0)} kWh<br/>
                          Rendement: {rendement}%<br/>
                          Werkelijk verbruik = {basisVerbruik} / ({rendement}/100)<br/>
                          = <strong>{werkelijkVerbruik.toFixed(0)} kWh/jaar</strong>
                        </div>
                        <p className="mt-2 text-gray-700">
                          Bij €0,30/kWh = <strong className="text-green-700">€{(werkelijkVerbruik * 0.30).toFixed(0)}/jaar</strong>
                        </p>
                        {rendement < 100 && (
                          <p className="mt-2 text-orange-600 font-semibold">
                            ⚠️ Met een HR-ketel (107%) zou je verbruik dalen naar {(basisVerbruik / 1.07).toFixed(0)} kWh<br/>
                            <strong>Besparing: €{((werkelijkVerbruik - (basisVerbruik / 1.07)) * 0.30).toFixed(0)}/jaar</strong>
                          </p>
                        )}
                        {formData.verwarmingsType.includes('Warmtepomp') && (
                          <p className="mt-2 text-green-600">
                            ✓ Warmtepompen zijn 3x efficiënter dan gasketels! (COP ~3.0)
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Zonnepanelen productie */}
                {formData.heeftZonnepanelen && formData.aantalZonnepanelen && formData.wattPiek && (
                  <div className="p-3 bg-white rounded border">
                    <p className="font-semibold text-gray-900 mb-2">☀️ Zonnepanelen Productie</p>
                    {(() => {
                      const aantal = parseInt(formData.aantalZonnepanelen);
                      const wattPiek = parseInt(formData.wattPiek);
                      const totaalWp = aantal * wattPiek;
                      const opbrengstPerWp = 0.85; // kWh per Wp per jaar (NL gemiddeld)
                      const jaarProductie = totaalWp * opbrengstPerWp;
                      const waarde = jaarProductie * 0.30;
                      
                      return (
                        <div className="space-y-2">
                          <ul className="text-gray-700 space-y-1">
                            <li>• Aantal panelen: <strong>{aantal}</strong></li>
                            <li>• Watt-piek per paneel: <strong>{wattPiek}Wp</strong></li>
                            <li>• Totaal vermogen: <strong>{totaalWp}Wp = {(totaalWp/1000).toFixed(1)}kWp</strong></li>
                          </ul>
                          <div className="bg-blue-50 p-2 rounded text-xs font-mono">
                            Jaarproductie = {totaalWp}Wp × {opbrengstPerWp} kWh/Wp<br/>
                            = <strong>{jaarProductie.toFixed(0)} kWh/jaar</strong>
                          </div>
                          <div className="bg-green-50 p-2 rounded text-xs">
                            <strong className="text-green-800">
                              💰 Waarde: €{waarde.toFixed(0)}/jaar
                            </strong>
                            <p className="text-gray-600 mt-1">
                              Dit compenseert {((jaarProductie / 3500) * 100).toFixed(0)}% van een gemiddeld huishouden (3500 kWh/jaar)
                            </p>
                          </div>
                          {totaalWp < 3000 && (
                            <p className="text-xs text-orange-600">
                              💡 Met {Math.ceil((3000 - totaalWp) / wattPiek)} extra panelen bereik je 3000Wp (optimaal voor gemiddeld huishouden)
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Ventilatie */}
                {formData.ventilatieType && (
                  <div className="p-3 bg-white rounded border">
                    <p className="font-semibold text-gray-900 mb-2">💨 Ventilatie & Warmteverlies</p>
                    <p className="text-gray-700 mb-2">
                      Type: <strong>{formData.ventilatieType}</strong>
                    </p>
                    {(() => {
                      const ventilatieVerlies = formData.ventilatieType.includes('wtw') ? 0.3 : 1.0;
                      const basisVerlies = 2000; // kWh verlies via ventilatie
                      const werkelijkVerlies = basisVerlies * ventilatieVerlies;
                      
                      return (
                        <div className="bg-blue-50 p-2 rounded text-xs">
                          <p className="mb-1">Warmteverlies via ventilatie:</p>
                          <div className="font-mono">
                            {formData.ventilatieType.includes('wtw') 
                              ? 'WTW-systeem: 70% warmte teruggewonnen'
                              : 'Geen WTW: 100% warmte verloren'}
                            <br/>
                            Verlies = {basisVerlies} × {ventilatieVerlies}<br/>
                            = <strong>{werkelijkVerlies.toFixed(0)} kWh/jaar (≈ €{(werkelijkVerlies * 0.30).toFixed(0)})</strong>
                          </div>
                          {!formData.ventilatieType.includes('wtw') && (
                            <p className="mt-2 text-orange-600">
                              💡 Met WTW-ventilatie zou je €{((basisVerlies - werkelijkVerlies) * 0.30).toFixed(0)}/jaar besparen
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Totaal samenvatting */}
                <div className="p-3 bg-accent-50 rounded border border-accent-300">
                  <p className="font-semibold text-accent-900 mb-2">📊 Impact op Energielabel</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {formData.verwarmingsType.includes('HR-') && (
                      <li>✅ HR-ketel: +1 labelstap verbetering</li>
                    )}
                    {formData.verwarmingsType.includes('Warmtepomp') && (
                      <li>✅ Warmtepomp: +2 labelstappen verbetering</li>
                    )}
                    {formData.heeftZonnepanelen && parseInt(formData.aantalZonnepanelen) >= 8 && (
                      <li>✅ Zonnepanelen (8+): +1 labelstap verbetering</li>
                    )}
                    {formData.ventilatieType?.includes('wtw') && (
                      <li>✅ WTW-ventilatie: +0.5 labelstap verbetering</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Info box */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-sm text-blue-900 mb-2">💡 Waarom is dit belangrijk?</h4>
        <p className="text-sm text-blue-800">
          Installaties bepalen voor 40-50% van je energielabel. Een HR-ketel, warmtepomp, efficiënte airco 
          of zonnepanelen kunnen je label aanzienlijk verbeteren. Deze gegevens helpen ons ook om specifiek 
          advies te geven voor jouw situatie.
        </p>
      </div>

      <div className="flex gap-3 pt-4">
        <button type="submit" className="btn-primary flex-1">
          Opslaan en Afronden
        </button>
      </div>
    </form>
  );
};

export default InstallatiesForm;

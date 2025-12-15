import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const StartPage = () => {
  const navigate = useNavigate();
  const { createUser, loading } = useApp();
  
  const [formData, setFormData] = useState({
    username: '',
    naam: '',
    adres: '',
    woningtype: '',
    bouwjaar: '', // Bouwjaar van de woning - belangrijk voor BENG
    gebruiksoppervlakte: '', // Nuttige oppervlakte in m² - cruciaal voor EPI
    woningOrientatie: '', // Oriëntatie van voorgevel
    // BENG/EPC kritische velden
    luchtdichtheid: '', // qv;10 waarde of schatting
    luchtdichtheidGemeten: '', // Ja/Nee/Weet niet
    koudeBruggen: '', // Goed/Matig/Slecht/Weet niet
    laatsteRenovatie: '', // Voor koudebruggen schatting
    // Appartement/flat specifiek
    verdieping: '',
    bouwlaag: '', // begane grond, tussenverdieping, bovenste verdieping
    aantalBuitenmuren: '',
    heeftDak: false, // Heeft dak of alleen plafond
    heeftKruipruimte: false,
    // Privacy/delen
    delenToestaan: false // Mag data gedeeld worden met andere gebruikers
  });
  
  const [errors, setErrors] = useState({});
  const [adresSuggesties, setAdresSuggesties] = useState([]);
  const [searchingAdres, setSearchingAdres] = useState(false);
  const [selectedAdres, setSelectedAdres] = useState(null);
  const [showOrientatieModal, setShowOrientatieModal] = useState(false);

  const woningTypes = [
    'Appartement',
    'Rijtjeshuis',
    'Hoekwoning',
    '2-onder-1-kap',
    'Vrijstaand',
    'Galerijflat',
    'Portiekflat'
  ];

  const orientaties = [
    { value: 'Noord', label: 'Noord (N)', icon: '⬆️' },
    { value: 'Noordoost', label: 'Noordoost (NO)', icon: '↗️' },
    { value: 'Oost', label: 'Oost (O)', icon: '➡️' },
    { value: 'Zuidoost', label: 'Zuidoost (ZO)', icon: '↘️' },
    { value: 'Zuid', label: 'Zuid (Z)', icon: '⬇️' },
    { value: 'Zuidwest', label: 'Zuidwest (ZW)', icon: '↙️' },
    { value: 'West', label: 'West (W)', icon: '⬅️' },
    { value: 'Noordwest', label: 'Noordwest (NW)', icon: '↖️' }
  ];

  // Check of woningtype een appartement of flat is
  const isAppartementOfFlat = () => {
    return ['Appartement', 'Galerijflat', 'Portiekflat'].includes(formData.woningtype);
  };

  // Zoek adressen via PDOK Locatieserver
  const searchAdres = async (query) => {
    if (query.length < 3) {
      setAdresSuggesties([]);
      return;
    }

    setSearchingAdres(true);
    try {
      const response = await fetch(
        `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(query)}&fq=type:adres&rows=10`
      );
      const data = await response.json();
      
      if (data.response && data.response.docs) {
        setAdresSuggesties(data.response.docs.map(doc => ({
          weergavenaam: doc.weergavenaam,
          straatnaam: doc.straatnaam,
          huisnummer: doc.huisnummer,
          postcode: doc.postcode,
          woonplaatsnaam: doc.woonplaatsnaam,
          centroide_ll: doc.centroide_ll // lat/lon voor oriëntatie
        })));
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setSearchingAdres(false);
    }
  };

  // Selecteer adres - sla op zonder oriëntatie modal
  const selectAdres = async (adres) => {
    setSelectedAdres(adres);
    setFormData(prev => ({
      ...prev,
      adres: adres.weergavenaam
    }));
    setAdresSuggesties([]);
    
    // Probeer automatisch oriëntatie te bepalen via PDOK
    // Als dit niet lukt, komt de oriëntatie wizard bij de ramen stap
    try {
      // Haal gebouw informatie op van PDOK BAG API voor oriëntatie
      // (Voor nu slaan we dit over - oriëntatie wordt bij ramen bepaald als die ontbreekt)
      console.log('📍 Adres geselecteerd:', adres.weergavenaam);
    } catch (error) {
      console.log('⚠️ Kon oriëntatie niet automatisch bepalen');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };
      
      // Automatisch heeftDak instellen op basis van woningtype
      if (name === 'woningtype') {
        // Rijtjeshuis, hoekwoning, 2-onder-1-kap, vrijstaand hebben ALTIJD een dak
        const heeftAltijdDak = ['Rijtjeshuis', 'Hoekwoning', '2-onder-1-kap', 'Vrijstaand'].includes(value);
        if (heeftAltijdDak) {
          newData.heeftDak = true;
        }
        // Bij appartementen/flats moet de gebruiker het zelf aangeven (default false)
        if (['Appartement', 'Galerijflat', 'Portiekflat'].includes(value)) {
          newData.heeftDak = false;
        }
      }
      
      return newData;
    });
    
    // Zoek adressen bij typen in adresveld
    if (name === 'adres') {
      searchAdres(value);
      setSelectedAdres(null); // Reset selectie bij handmatig typen
    }
    
    // Clear error voor dit veld
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) {
      newErrors.username = 'Gebruikersnaam is verplicht';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Gebruikersnaam moet minimaal 3 karakters zijn';
    }
    
    if (!formData.naam.trim()) {
      newErrors.naam = 'Naam is verplicht';
    }
    
    if (!formData.adres.trim()) {
      newErrors.adres = 'Adres is verplicht';
    } else if (!selectedAdres) {
      newErrors.adres = 'Selecteer een geldig adres uit de lijst';
    }
    
    if (!formData.woningtype) {
      newErrors.woningtype = 'Selecteer een woningtype';
    }
    
    if (!formData.bouwjaar) {
      newErrors.bouwjaar = 'Vul het bouwjaar in';
    } else if (formData.bouwjaar < 1800 || formData.bouwjaar > new Date().getFullYear()) {
      newErrors.bouwjaar = 'Vul een geldig bouwjaar in';
    }
    
    if (!formData.gebruiksoppervlakte) {
      newErrors.gebruiksoppervlakte = 'Vul de gebruiksoppervlakte in';
    } else if (formData.gebruiksoppervlakte < 10 || formData.gebruiksoppervlakte > 1000) {
      newErrors.gebruiksoppervlakte = 'Vul een geldige oppervlakte in (10-1000 m²)';
    }
    
    // Oriëntatie is niet meer verplicht bij StartPage
    // Dit wordt later bij ramen bepaald als het ontbreekt
    
    // Appartement/flat specifieke validatie
    if (isAppartementOfFlat()) {
      if (!formData.bouwlaag) {
        newErrors.bouwlaag = 'Selecteer op welke bouwlaag je woont';
      }
      if (!formData.aantalBuitenmuren) {
        newErrors.aantalBuitenmuren = 'Selecteer het aantal buitenmuren';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    try {
      console.log('📤 Submitting user data:', formData);
      const result = await createUser(formData);
      console.log('✅ User created/updated:', result);
      navigate('/berekenen');
    } catch (error) {
      console.error('❌ Error starting application:', error);
      
      // Meer gedetailleerde foutmelding
      let errorMessage = 'Er ging iets mis. Probeer het opnieuw.';
      
      if (error.response) {
        // Server responded with error
        console.error('Server error response:', error.response.data);
        errorMessage = error.response.data?.error || errorMessage;
      } else if (error.request) {
        // Request was made but no response
        console.error('No response from server:', error.request);
        errorMessage = 'Kan geen verbinding maken met de server. Controleer of de backend draait.';
      } else {
        // Something else happened
        console.error('Error message:', error.message);
      }
      
      setErrors({ 
        submit: errorMessage
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <button 
            onClick={() => navigate('/')}
            className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Terug naar home
          </button>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Start Energielabel Berekening
          </h1>
          <p className="text-gray-600">
            Vul je gegevens in om te beginnen met het berekenen van je energielabel
          </p>
        </div>

        {/* Form */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Gebruikersnaam */}
            <div>
              <label htmlFor="username" className="label">
                Gebruikersnaam *
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className={`input-field ${errors.username ? 'border-red-500' : ''}`}
                placeholder="Bijv. jan_jansen"
              />
              {errors.username && (
                <p className="text-red-500 text-sm mt-1">{errors.username}</p>
              )}
              <p className="text-gray-500 text-sm mt-1">
                Dit is je unieke inlognaam om later terug te keren
              </p>
            </div>

            {/* Naam */}
            <div>
              <label htmlFor="naam" className="label">
                Naam *
              </label>
              <input
                type="text"
                id="naam"
                name="naam"
                value={formData.naam}
                onChange={handleChange}
                className={`input-field ${errors.naam ? 'border-red-500' : ''}`}
                placeholder="Bijv. Jan Jansen"
              />
              {errors.naam && (
                <p className="text-red-500 text-sm mt-1">{errors.naam}</p>
              )}
              <p className="text-gray-500 text-sm mt-1">
                Je naam blijft privé en is alleen voor jou zichtbaar
              </p>
            </div>

            {/* Adres met autocomplete */}
            <div>
              <label htmlFor="adres" className="label">
                Adres * <span className="text-sm text-gray-500">(Nederlands adres)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="adres"
                  name="adres"
                  value={formData.adres}
                  onChange={handleChange}
                  className={`input-field ${errors.adres ? 'border-red-500' : ''}`}
                  placeholder="Typ straatnaam en huisnummer..."
                  autoComplete="off"
                />
                {searchingAdres && (
                  <div className="absolute right-3 top-3">
                    <svg className="animate-spin h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                )}
                
                {/* Suggesties dropdown */}
                {adresSuggesties.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {adresSuggesties.map((adres, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => selectAdres(adres)}
                        className="w-full text-left px-4 py-3 hover:bg-primary-50 border-b border-gray-100 last:border-b-0 transition-colors"
                      >
                        <div className="font-medium text-gray-900">{adres.weergavenaam}</div>
                        <div className="text-sm text-gray-500">
                          {adres.postcode} {adres.woonplaatsnaam}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {errors.adres && (
                <p className="text-red-500 text-sm mt-1">{errors.adres}</p>
              )}
              {selectedAdres && (
                <p className="text-green-600 text-sm mt-1 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Adres geverifieerd
                </p>
              )}
              <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Waarom vragen we je adres?</p>
                    <p>Met je adres kunnen we bepalen in welke windrichtingen je gevels staan. Dit heeft invloed op de berekening van zonlichttoetreding en isolatiebehoefte.</p>
                    <p className="mt-1 font-medium">🔒 Je adresgegevens worden niet gedeeld met andere gebruikers en blijven volledig privé.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Woningtype */}
            <div>
              <label htmlFor="woningtype" className="label">
                Type woning *
              </label>
              <select
                id="woningtype"
                name="woningtype"
                value={formData.woningtype}
                onChange={handleChange}
                className={`input-field ${errors.woningtype ? 'border-red-500' : ''}`}
              >
                <option value="">-- Selecteer woningtype --</option>
                {woningTypes.map(type => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.woningtype && (
                <p className="text-red-500 text-sm mt-1">{errors.woningtype}</p>
              )}
            </div>

            {/* Bouwjaar */}
            <div>
              <label htmlFor="bouwjaar" className="label">
                Bouwjaar van de woning *
              </label>
              <input
                type="number"
                id="bouwjaar"
                name="bouwjaar"
                value={formData.bouwjaar}
                onChange={handleChange}
                className={`input-field ${errors.bouwjaar ? 'border-red-500' : ''}`}
                placeholder="Bijv. 1985"
                min="1800"
                max={new Date().getFullYear()}
              />
              {errors.bouwjaar && (
                <p className="text-red-500 text-sm mt-1">{errors.bouwjaar}</p>
              )}
              <p className="text-gray-500 text-sm mt-1">
                📋 Het bouwjaar bepaalt de isolatienormen en standaard warmtevraag voor de BENG berekening
              </p>
            </div>

            {/* Gebruiksoppervlakte */}
            <div>
              <label htmlFor="gebruiksoppervlakte" className="label">
                Gebruiksoppervlakte (nuttige woonoppervlakte) *
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  id="gebruiksoppervlakte"
                  name="gebruiksoppervlakte"
                  value={formData.gebruiksoppervlakte}
                  onChange={handleChange}
                  className={`input-field flex-1 ${errors.gebruiksoppervlakte ? 'border-red-500' : ''}`}
                  placeholder="Bijv. 120"
                  min="10"
                  max="1000"
                  step="1"
                />
                <span className="text-gray-600 font-medium">m²</span>
              </div>
              {errors.gebruiksoppervlakte && (
                <p className="text-red-500 text-sm mt-1">{errors.gebruiksoppervlakte}</p>
              )}
              <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-sm text-amber-800">
                    <p className="font-medium mb-1">Wat is de gebruiksoppervlakte?</p>
                    <p>Dit is de totale <strong>netto vloeroppervlakte</strong> van alle verwarmde ruimtes in je woning. Dit staat meestal op je koopakte, huurcontract of in je kadaster gegevens.</p>
                    <p className="mt-2"><strong>Let op:</strong> Dit is NIET de oppervlakte van alleen de vloer, maar de som van alle verdiepingen!</p>
                    <p className="mt-1 text-xs">Bijvoorbeeld: begane grond 60m² + eerste verdieping 50m² = 110m² gebruiksoppervlakte</p>
                  </div>
                </div>
              </div>
            </div>

            {/* BENG/EPC Kritische velden */}
            <div className="p-4 bg-purple-50 border-2 border-purple-300 rounded-lg space-y-4">
              <h3 className="font-bold text-purple-900 flex items-center gap-2">
                🔬 BENG/EPC Technische Gegevens
                <span className="text-sm font-normal text-purple-700">(belangrijk voor nauwkeurige berekening)</span>
              </h3>

              {/* Luchtdichtheid */}
              <div>
                <label htmlFor="luchtdichtheidGemeten" className="label">
                  Is er een luchtdichtheidstest (Blowerdoor test) gedaan? *
                </label>
                <select
                  id="luchtdichtheidGemeten"
                  name="luchtdichtheidGemeten"
                  value={formData.luchtdichtheidGemeten}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">-- Selecteer --</option>
                  <option value="ja">Ja, ik ken de qv;10 waarde</option>
                  <option value="nee-recent">Nee, maar recent gerenoveerd (na 2010)</option>
                  <option value="nee-oud">Nee, originele bouw (geen renovatie)</option>
                  <option value="weet-niet">Weet ik niet / niet zeker</option>
                </select>
                <p className="text-xs text-gray-600 mt-1">
                  💡 Luchtdichtheid meet hoeveel lucht door kieren en naden lekt. Dit kan 20-40% van warmteverlies zijn!
                </p>
              </div>

              {formData.luchtdichtheidGemeten === 'ja' && (
                <div>
                  <label htmlFor="luchtdichtheid" className="label">
                    qv;10 waarde (dm³/(s·m²))
                  </label>
                  <input
                    type="number"
                    id="luchtdichtheid"
                    name="luchtdichtheid"
                    value={formData.luchtdichtheid}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Bijv. 1.2"
                    step="0.1"
                    min="0.1"
                    max="15"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    📊 Nieuwbouw: 0.5-1.0 | Gerenoveerd: 1.5-3.0 | Bestaand: 3.0-10.0
                  </p>
                </div>
              )}

              {/* Koudebruggen */}
              <div>
                <label htmlFor="koudeBruggen" className="label">
                  Kwaliteit koudebruggen / thermische aansluitingen *
                </label>
                <select
                  id="koudeBruggen"
                  name="koudeBruggen"
                  value={formData.koudeBruggen}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">-- Selecteer --</option>
                  <option value="goed">Goed (moderne bouw/renovatie na 2012)</option>
                  <option value="matig">Matig (renovatie 1990-2012)</option>
                  <option value="slecht">Slecht (originele bouw voor 1990)</option>
                  <option value="weet-niet">Weet ik niet</option>
                </select>
                
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900 font-semibold mb-2">🤔 Wat zijn koudebruggen?</p>
                  <p className="text-xs text-blue-800 mb-2">
                    Koudebruggen zijn plekken waar de isolatie onderbroken wordt, waardoor extra warmte weglekt. 
                    Dit gebeurt bij aansluitingen zoals:
                  </p>
                  <ul className="text-xs text-blue-800 space-y-1 ml-4">
                    <li>• Vloer op muur (bijv. betonnen vloer door spouwmuur)</li>
                    <li>• Dak op muur (bijv. gording door isolatie)</li>
                    <li>• Raam/deur in muur (kozijn doorbreekt isolatie)</li>
                    <li>• Balkon doorvoer (beton van binnen naar buiten)</li>
                    <li>• Hoeken van gebouw (2 buitenmuren raken elkaar)</li>
                  </ul>
                  <p className="text-xs text-blue-800 mt-2 font-semibold">Hoe herken je goede koudebruggen?</p>
                  <ul className="text-xs text-blue-800 space-y-1 ml-4">
                    <li>✅ <strong>Goed:</strong> Continue isolatie, geen schimmel/condens, warm bij aanraking</li>
                    <li>⚠️ <strong>Matig:</strong> Soms koud, lichte verkleuring bij hoeken</li>
                    <li>❌ <strong>Slecht:</strong> Schimmel, condens, ijskoud bij aanraking (vooral hoeken/plafonds)</li>
                  </ul>
                  <p className="text-xs text-gray-600 mt-2 italic">
                    💡 Als je het niet zeker weet, kies "Weet ik niet" - dan gebruiken we standaardwaardes op basis van je bouwjaar.
                  </p>
                </div>
              </div>

              {/* Laatste renovatie (voor koudebruggen schatting) */}
              {formData.koudeBruggen === 'weet-niet' && (
                <div>
                  <label htmlFor="laatsteRenovatie" className="label">
                    Wanneer is de woning voor het laatst gerenoveerd?
                  </label>
                  <select
                    id="laatsteRenovatie"
                    name="laatsteRenovatie"
                    value={formData.laatsteRenovatie}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="">-- Selecteer --</option>
                    <option value="nooit">Nooit gerenoveerd (originele staat)</option>
                    <option value="voor-2000">Voor 2000</option>
                    <option value="2000-2010">2000-2010</option>
                    <option value="2010-2020">2010-2020</option>
                    <option value="na-2020">Na 2020</option>
                  </select>
                  <p className="text-xs text-gray-600 mt-1">
                    Dit helpt ons een betere schatting te maken van de koudebruggen kwaliteit
                  </p>
                </div>
              )}
            </div>

            {/* Appartement/Flat specifieke velden */}
            {isAppartementOfFlat() && (
              <div className="p-4 bg-blue-50 border-2 border-blue-300 rounded-lg space-y-4">
                <h3 className="font-bold text-blue-900 flex items-center">
                  🏢 Appartement Details
                </h3>
                
                {/* Bouwlaag */}
                <div>
                  <label htmlFor="bouwlaag" className="label">
                    Op welke bouwlaag bevindt je woning zich? *
                  </label>
                  <select
                    id="bouwlaag"
                    name="bouwlaag"
                    value={formData.bouwlaag}
                    onChange={handleChange}
                    className={`input-field ${errors.bouwlaag ? 'border-red-500' : ''}`}
                  >
                    <option value="">-- Selecteer bouwlaag --</option>
                    <option value="begane-grond">Begane grond</option>
                    <option value="tussenverdieping">Tussenverdieping</option>
                    <option value="bovenste-verdieping">Bovenste verdieping (direct onder dak)</option>
                  </select>
                  {errors.bouwlaag && (
                    <p className="text-red-500 text-sm mt-1">{errors.bouwlaag}</p>
                  )}
                </div>

                {/* Aantal buitenmuren */}
                <div>
                  <label htmlFor="aantalBuitenmuren" className="label">
                    Hoeveel buitenmuren (gevels) heeft je appartement? *
                  </label>
                  <select
                    id="aantalBuitenmuren"
                    name="aantalBuitenmuren"
                    value={formData.aantalBuitenmuren}
                    onChange={handleChange}
                    className={`input-field ${errors.aantalBuitenmuren ? 'border-red-500' : ''}`}
                  >
                    <option value="">-- Selecteer aantal --</option>
                    <option value="1">1 buitenmuur (portiekflat, galerijflat)</option>
                    <option value="2">2 buitenmuren (hoekwoning)</option>
                    <option value="3">3 buitenmuren (hoekappartement)</option>
                    <option value="4">4 buitenmuren (penthouse/hoekpand)</option>
                  </select>
                  {errors.aantalBuitenmuren && (
                    <p className="text-red-500 text-sm mt-1">{errors.aantalBuitenmuren}</p>
                  )}
                  <p className="text-sm text-gray-600 mt-1">
                    💡 Buitenmuren grenzen aan de buitenlucht. Grensmuren grenzen aan andere appartementen.
                  </p>
                </div>

                {/* Verdieping nummer (optioneel) */}
                <div>
                  <label htmlFor="verdieping" className="label">
                    Op welke verdieping? (optioneel)
                  </label>
                  <input
                    type="number"
                    id="verdieping"
                    name="verdieping"
                    value={formData.verdieping}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Bijv. 3"
                    min="0"
                    max="50"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    0 = Begane grond, 1 = 1e verdieping, etc.
                  </p>
                </div>

                {/* Checkboxes voor dak en kruipruimte */}
                <div className="space-y-2">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="heeftDak"
                      checked={formData.heeftDak}
                      onChange={handleChange}
                      className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="ml-2 text-gray-700">
                      {formData.bouwlaag === 'bovenste-verdieping' 
                        ? 'Mijn woning heeft een echt dak (schuine kap, geen appartement erboven)'
                        : 'Mijn woning heeft een echt dak (schuine kap)'}
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 ml-7">
                    {formData.bouwlaag === 'bovenste-verdieping'
                      ? '✓ Vink aan als je direct onder het dak woont (geen appartement erboven). Anders is het een plafond.'
                      : formData.bouwlaag === 'tussenverdieping'
                        ? '⚠️ Meestal is dit NIET aangevinkt bij tussenverdieping - je hebt dan een plafond (appartement erboven).'
                        : '⚠️ Meestal is dit NIET aangevinkt bij begane grond - je hebt dan een plafond (appartement erboven).'}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="heeftKruipruimte"
                      checked={formData.heeftKruipruimte}
                      onChange={handleChange}
                      className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="ml-2 text-gray-700">
                      Mijn woning heeft een kruipruimte
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 ml-7">
                    Meestal alleen bij appartementen op begane grond
                  </p>
                </div>

                <div className="p-3 bg-blue-100 border border-blue-300 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>ℹ️ Waarom deze vragen?</strong><br/>
                    Bij appartementen grenzen sommige muren/vloeren/plafonds aan andere woningen (grensvlakken). 
                    Deze hoeven vaak niet of anders geïsoleerd te worden dan buitenmuren.
                  </p>
                </div>
              </div>
            )}

            {/* Submit error */}
            {errors.submit && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700">{errors.submit}</p>
              </div>
            )}

            {/* Privacy en delen */}
            <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg">
              <h3 className="font-bold text-green-900 mb-3 flex items-center">
                🔒 Privacy & Gegevens Delen
              </h3>
              
              <label className="flex items-start cursor-pointer">
                <input
                  type="checkbox"
                  name="delenToestaan"
                  checked={formData.delenToestaan}
                  onChange={handleChange}
                  className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500 mt-0.5"
                />
                <div className="ml-3">
                  <span className="text-gray-900 font-medium">
                    Ik sta toe dat mijn woningtype en energielabel gedeeld worden met andere gebruikers
                  </span>
                  <p className="text-sm text-gray-600 mt-1">
                    Dit helpt andere gebruikers om vergelijkbare woningen te vinden en te vergelijken. 
                    Je naam en adres blijven altijd privé en worden nooit gedeeld.
                  </p>
                  <div className="mt-2 p-2 bg-white rounded border border-green-200">
                    <p className="text-xs text-gray-700">
                      <strong>Wat wordt gedeeld:</strong> Woningtype, energielabel, isolatiegegevens<br/>
                      <strong>Wat blijft privé:</strong> Je naam, adres en gebruikersnaam
                    </p>
                  </div>
                </div>
              </label>
            </div>

            {/* Informatie box */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex">
                <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="text-sm text-blue-700">
                  <p className="font-semibold mb-1">Wat gebeurt er hierna?</p>
                  <p>Na het invullen van deze gegevens kun je stap voor stap de isolatie en kenmerken van je woning invoeren. Je voortgang wordt automatisch opgeslagen.</p>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn-secondary flex-1"
              >
                Annuleren
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Bezig...
                  </span>
                ) : (
                  'Start Berekening'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StartPage;

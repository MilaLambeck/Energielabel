import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { dataAPI } from '../services/api';

const OverzichtPage = () => {
  const navigate = useNavigate();
  const { currentUser, isAdmin, logout } = useApp();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});

  // Check if user is admin
  useEffect(() => {
    if (!currentUser || !isAdmin()) {
      navigate('/', { replace: true });
    }
  }, [currentUser, isAdmin, navigate]);

  useEffect(() => {
    loadData();
  }, []);

  // Prevent white screen if something goes wrong
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        setLoading(false);
        setError('Timeout bij laden van gegevens');
      }
    }, 10000);
    return () => clearTimeout(timeout);
  }, [loading]);

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await dataAPI.getAll();
      setData(result);
      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Kon gegevens niet laden');
    } finally {
      setLoading(false);
    }
  };

  const getIsolationValue = (onderdelen, key) => {
    if (!onderdelen[key]) return '-';
    const data = onderdelen[key];
    
    if (key === 'ramen') {
      return `${data.aantalRamen || 0} ramen`;
    }
    
    return data.materiaal || '-';
  };

  const calculateEstimatedLabel = (onderdelen) => {
    // Schatting op basis van isolatie EN installaties
    let score = 0;
    let details = [];
    
    const checkIsolation = (key, weight, displayName) => {
      if (onderdelen[key]) {
        const rValue = parseFloat(onderdelen[key].r_waarde) || 0;
        let points = 0;
        if (rValue > 4) points = weight * 3;
        else if (rValue > 2.5) points = weight * 2;
        else if (rValue > 0) points = weight * 1;
        
        score += points;
        details.push({
          onderdeel: displayName,
          rValue: rValue.toFixed(2),
          punten: points,
          materiaal: onderdelen[key].materiaal
        });
      }
    };

    checkIsolation('vloer', 1, 'Vloer');
    checkIsolation('muren', 2, 'Muren');
    checkIsolation('dak', 2, 'Dak');
    
    // Ramen
    if (onderdelen.ramen?.ramen) {
      const avgU = onderdelen.ramen.ramen.reduce((sum, r) => sum + (parseFloat(r.uValue) || 5), 0) / onderdelen.ramen.ramen.length;
      let points = 0;
      if (avgU < 1.0) points = 3;
      else if (avgU < 2.0) points = 2;
      else if (avgU < 3.0) points = 1;
      
      score += points;
      details.push({
        onderdeel: 'Ramen',
        rValue: `U=${avgU.toFixed(2)}`,
        punten: points,
        materiaal: `${onderdelen.ramen.aantalRamen} ramen`
      });
    }

    // Installaties (tot 6 extra punten mogelijk)
    if (onderdelen.installaties) {
      const inst = onderdelen.installaties;
      let instPunten = 0;
      
      // Verwarming (0-3 punten)
      if (inst.verwarmingsType?.includes('Warmtepomp')) instPunten += 3;
      else if (inst.verwarmingsType?.includes('HR') && parseFloat(inst.verwarmingsRendement) > 105) instPunten += 2;
      else if (inst.verwarmingsType?.includes('HR')) instPunten += 1;
      
      // Ventilatie (0-1 punt)
      if (inst.ventilatieType?.includes('wtw')) instPunten += 1;
      
      // Zonnepanelen (0-2 punten)
      if (inst.heeftZonnepanelen) {
        const totaalWp = (parseInt(inst.aantalZonnepanelen) || 0) * (parseInt(inst.wattPiek) || 0);
        if (totaalWp > 3000) instPunten += 2;
        else if (totaalWp > 1500) instPunten += 1;
      }
      
      score += instPunten;
      details.push({
        onderdeel: 'Installaties',
        rValue: inst.verwarmingsType,
        punten: instPunten,
        materiaal: `${inst.heeftZonnepanelen ? inst.aantalZonnepanelen + ' panelen' : 'Geen zonnepanelen'}`
      });
    }

    // Bepaal label (max nu 21 punten)
    let label;
    if (score >= 18) label = 'A';
    else if (score >= 15) label = 'B';
    else if (score >= 11) label = 'C';
    else if (score >= 7) label = 'D';
    else if (score >= 4) label = 'E';
    else if (score >= 2) label = 'F';
    else label = 'G';

    return { label, score, details };
  };

  const generateAdvies = (onderdelen, result) => {
    const advies = [];
    
    // Isolatie advies
    if (onderdelen.vloer) {
      const rValue = parseFloat(onderdelen.vloer.r_waarde) || 0;
      if (rValue < 2.5) {
        advies.push({
          prioriteit: 'Hoog',
          onderdeel: 'Vloerisolatie',
          advies: `Je vloerisolatie heeft een R-waarde van ${rValue.toFixed(2)}. Dit is onder de norm. Verbeter naar minimaal R=2.5 (ca. 10cm PIR-isolatie). Besparing: €100-200/jaar.`,
          impact: 'Medium'
        });
      }
    }

    if (onderdelen.muren) {
      const rValue = parseFloat(onderdelen.muren.r_waarde) || 0;
      if (rValue < 2.5) {
        advies.push({
          prioriteit: 'Zeer hoog',
          onderdeel: 'Muurisolatie',
          advies: `Muren zijn slecht geïsoleerd (R=${rValue.toFixed(2)}). Spouwmuurisolatie of binnen/buitenisolatie (R≥3.5) kan €200-400/jaar besparen.`,
          impact: 'Hoog'
        });
      }
    }

    if (onderdelen.dak) {
      const rValue = parseFloat(onderdelen.dak.r_waarde) || 0;
      if (rValue < 4.0) {
        advies.push({
          prioriteit: 'Zeer hoog',
          onderdeel: 'Dakisolatie',
          advies: `Dakisolatie (R=${rValue.toFixed(2)}) is onvoldoende. Vergroot naar minimaal R=6.0 (20cm). Dit is vaak de meest effectieve maatregel! Besparing: €250-350/jaar.`,
          impact: 'Zeer hoog'
        });
      }
    }

    if (onderdelen.ramen?.ramen) {
      const avgU = onderdelen.ramen.ramen.reduce((sum, r) => sum + (parseFloat(r.uValue) || 5), 0) / onderdelen.ramen.ramen.length;
      if (avgU > 2.0) {
        advies.push({
          prioriteit: 'Hoog',
          onderdeel: 'Beglazing',
          advies: `Je hebt nog enkel of slecht dubbel glas (U=${avgU.toFixed(2)}). HR++ glas (U=1.2) of triple glas (U=0.6) bespaart €150-250/jaar.`,
          impact: 'Medium'
        });
      }
    }

    // Installaties advies
    if (onderdelen.installaties) {
      const inst = onderdelen.installaties;
      
      if (!inst.verwarmingsType?.includes('HR') && !inst.verwarmingsType?.includes('Warmtepomp')) {
        advies.push({
          prioriteit: 'Zeer hoog',
          onderdeel: 'CV-ketel',
          advies: 'Je hebt een oude conventionele ketel. Vervang door HR-ketel (€800-1200) of warmtepomp. Besparing: €200-400/jaar + labelverbetering.',
          impact: 'Hoog'
        });
      }

      if (!inst.heeftZonnepanelen) {
        advies.push({
          prioriteit: 'Medium',
          onderdeel: 'Zonnepanelen',
          advies: 'Overweeg zonnepanelen (8-12 panelen = ca. €4000-6000). Terugverdientijd 7-10 jaar, besparing €400-600/jaar.',
          impact: 'Medium'
        });
      }

      if (inst.ventilatieType === 'Natuurlijke ventilatie (roosters)') {
        advies.push({
          prioriteit: 'Laag',
          onderdeel: 'Ventilatie',
          advies: 'Mechanische ventilatie met WTW (warmteterugwinning) kan €100-150/jaar besparen en verbetert het binnenklimaat.',
          impact: 'Laag'
        });
      }
    }

    // Sorteer op prioriteit
    const prioriteitVolgorde = { 'Zeer hoog': 1, 'Hoog': 2, 'Medium': 3, 'Laag': 4 };
    advies.sort((a, b) => prioriteitVolgorde[a.prioriteit] - prioriteitVolgorde[b.prioriteit]);

    return advies;
  };

  const toggleRowExpansion = (username) => {
    setExpandedRows(prev => ({
      ...prev,
      [username]: !prev[username]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Gegevens laden...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Overzicht Berekeningen
              </h1>
              <p className="text-gray-600">
                Alle opgeslagen woninggegevens en energielabels
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg"
              >
                Uitloggen
              </button>
              <button
                onClick={() => window.location.reload()}
                className="btn-secondary"
              >
                🔄 Ververs
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {data.length === 0 ? (
          <div className="card text-center py-16">
            <svg className="w-24 h-24 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Geen gegevens beschikbaar
            </h3>
            <p className="text-gray-500 mb-6">
              Er zijn nog geen berekeningen opgeslagen. Start een nieuwe berekening om te beginnen.
            </p>
            <button
              onClick={() => navigate('/start')}
              className="btn-primary"
            >
              Start Nieuwe Berekening
            </button>
          </div>
        ) : (
          <div className="card overflow-x-auto">
            {/* Horizontale tabel */}
            <table className="w-full border-collapse">
              <tbody>
                {/* Rij 1: Gebruikersnamen */}
                <tr className="border-b-2 border-gray-300">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Gebruikersnaam
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center font-semibold text-gray-900 bg-primary-50">
                      {row.username}
                    </td>
                  ))}
                </tr>

                {/* Rij 2: Naam */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Naam
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.naam || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 3: Adres */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Adres
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.adres || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 4: Woningtype */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Woningtype
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.woningtype || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 5: Woning Oriëntatie */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Oriëntatie voorgevel
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.woningOrientatie || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 6: Verdieping */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Verdieping
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.verdieping || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 7: Bouwlaag */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Bouwlaag
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.bouwlaag || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 8: Aantal Buitenmuren */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Aantal Buitenmuren
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.aantalBuitenmuren || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 9: Heeft Dak */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Heeft Dak
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.heeftDak ? 'Ja' : 'Nee'}
                    </td>
                  ))}
                </tr>

                {/* Rij 10: Heeft Kruipruimte */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Heeft Kruipruimte
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.heeftKruipruimte ? 'Ja' : 'Nee'}
                    </td>
                  ))}
                </tr>

                {/* Rij 11: Vloerisolatie */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Vloerisolatie
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.onderdelen?.vloer ? (
                        <div>
                          <div>{row.onderdelen.vloer.materiaal}</div>
                          <div className="text-xs text-gray-500">R={row.onderdelen.vloer.r_waarde}</div>
                        </div>
                      ) : '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 12: Muurisolatie */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Muurisolatie
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.onderdelen?.muren ? (
                        <div>
                          <div>{row.onderdelen.muren.materiaal}</div>
                          <div className="text-xs text-gray-500">R={row.onderdelen.muren.r_waarde}</div>
                        </div>
                      ) : '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 13: Dakisolatie */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Dakisolatie
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.onderdelen?.dak ? (
                        <div>
                          <div>{row.onderdelen.dak.materiaal}</div>
                          <div className="text-xs text-gray-500">R={row.onderdelen.dak.r_waarde}</div>
                        </div>
                      ) : '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 14: Ramen */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Ramen
                  </td>
                  {data.map((row, idx) => {
                    const ramenData = row.onderdelen?.ramen;
                    if (!ramenData?.ramen || ramenData.ramen.length === 0) {
                      return <td key={idx} className="p-3 text-center text-gray-800">-</td>;
                    }
                    const avgU = ramenData.ramen.reduce((sum, r) => sum + (parseFloat(r.uValue) || 5), 0) / ramenData.ramen.length;
                    return (
                      <td key={idx} className="p-3 text-center text-gray-800">
                        <div>{ramenData.aantalRamen} ramen</div>
                        <div className="text-xs text-gray-500">Gem. U={avgU.toFixed(2)}</div>
                      </td>
                    );
                  })}
                </tr>

                {/* Rij 15: Verwarming */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Verwarming
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.onderdelen?.installaties?.verwarmingsType || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 16: Ventilatie */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Ventilatie
                  </td>
                  {data.map((row, idx) => (
                    <td key={idx} className="p-3 text-center text-gray-800">
                      {row.onderdelen?.installaties?.ventilatieType || '-'}
                    </td>
                  ))}
                </tr>

                {/* Rij 17: Zonnepanelen */}
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Zonnepanelen
                  </td>
                  {data.map((row, idx) => {
                    const inst = row.onderdelen?.installaties;
                    return (
                      <td key={idx} className="p-3 text-center text-gray-800">
                        {inst?.heeftZonnepanelen ? (
                          <div>
                            <div>{inst.aantalZonnepanelen} stuks</div>
                            <div className="text-xs text-gray-500">{inst.wattPiek}Wp</div>
                          </div>
                        ) : 'Nee'}
                      </td>
                    );
                  })}
                </tr>

                {/* Rij 18: Geschat Energielabel */}
                <tr className="border-b-2 border-gray-300 bg-gray-50">
                  <td className="p-3 font-bold text-gray-700 bg-gray-100 sticky left-0 z-10">
                    Geschat Energielabel
                  </td>
                  {data.map((row, idx) => {
                    const result = calculateEstimatedLabel(row.onderdelen);
                    const labelColors = {
                      'A': 'bg-green-500',
                      'B': 'bg-green-400',
                      'C': 'bg-yellow-400',
                      'D': 'bg-yellow-500',
                      'E': 'bg-orange-400',
                      'F': 'bg-orange-500',
                      'G': 'bg-red-500'
                    };
                    return (
                      <td key={idx} className="p-3 text-center">
                        <span className={`inline-block px-4 py-2 rounded-lg text-white font-bold text-2xl ${labelColors[result.label] || 'bg-gray-400'}`}>
                          {result.label}
                        </span>
                        <div className="text-xs text-gray-600 mt-1">{result.score}/21 punten</div>
                      </td>
                    );
                  })}
                </tr>

                {/* Rij 19: Aanbevolen Maatregelen (Top 3) */}
                <tr className="border-b-2 border-gray-400 bg-green-50">
                  <td className="p-3 font-bold text-gray-700 bg-green-100 sticky left-0 z-10">
                    🎯 Top 3 Aanbevelingen
                  </td>
                  {data.map((row, idx) => {
                    const result = calculateEstimatedLabel(row.onderdelen);
                    const advies = generateAdvies(row.onderdelen, result);
                    const top3 = advies.slice(0, 3);
                    
                    const prioriteitKleur = {
                      'Zeer hoog': 'text-red-700 bg-red-100',
                      'Hoog': 'text-orange-700 bg-orange-100',
                      'Medium': 'text-yellow-700 bg-yellow-100',
                      'Laag': 'text-blue-700 bg-blue-100'
                    };

                    return (
                      <td key={idx} className="p-3 text-left align-top">
                        {top3.length > 0 ? (
                          <div className="space-y-2">
                            {top3.map((item, i) => (
                              <div key={i} className="text-xs border-l-2 border-green-500 pl-2">
                                <div className="flex items-center gap-1 mb-1">
                                  <span className="font-bold text-gray-700">#{i + 1}</span>
                                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${prioriteitKleur[item.prioriteit]}`}>
                                    {item.prioriteit}
                                  </span>
                                </div>
                                <div className="font-semibold text-gray-800">{item.onderdeel}</div>
                                <div className="text-gray-600 mt-1">{item.advies}</div>
                                <div className="mt-1">
                                  <span className="inline-block px-2 py-0.5 bg-gray-200 rounded text-xs">
                                    Impact: {item.impact}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-green-700 text-center">
                            ✅ Geen dringende maatregelen
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Legenda */}
        <div className="mt-6 card bg-blue-50 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-3">ℹ️ Algemene Toelichting</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>Energielabel:</strong> Gebaseerd op isolatiewaarden (R-waarde en U-waarde) én installaties.
            </p>
            <p>
              <strong>Score systeem:</strong> Isolatie max 15 punten + installaties max 6 punten = totaal 21 punten mogelijk.
            </p>
            <p>
              <strong>Verbeteradvies:</strong> Onder de details zie je specifieke aanbevelingen om je energielabel te verbeteren met kostenbesparingen.
            </p>
            <p className="text-xs text-blue-700 mt-3">
              Let op: Deze labels zijn schattingen. Voor een officieel energielabel is een EPA-adviseur nodig.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverzichtPage;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ResultaatPage = () => {
  const navigate = useNavigate();
  const { woningData, currentUser } = useApp();
  const [expandedOnderdeel, setExpandedOnderdeel] = useState(null);
  const [expandedAdvies, setExpandedAdvies] = useState(false);

  React.useEffect(() => {
    if (!currentUser) {
      navigate('/start', { replace: true });
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  // Toggle functie voor dropdowns
  const toggleOnderdeel = (naam) => {
    setExpandedOnderdeel(expandedOnderdeel === naam ? null : naam);
  };

  // Check of het een appartement/flat is
  const isAppartement = () => {
    return ['Appartement', 'Galerijflat', 'Portiekflat'].includes(currentUser?.woningtype);
  };

  // ==================== BEREKENINGEN ====================
  
  const berekenOnderdeelScore = () => {
    const onderdelen = [];

    // VLOER
    if (woningData.vloer?.oppervlakte && woningData.vloer?.r_waarde) {
      const opp = parseFloat(woningData.vloer.oppervlakte);
      const r = parseFloat(woningData.vloer.r_waarde);
      const u = 1 / r;
      const verlies = u * opp * 10 * 3200 / 1000; // kWh/jaar
      const kosten = verlies * 0.30; // €/jaar bij €0.30/kWh
      
      onderdelen.push({
        naam: 'Vloerisolatie',
        icon: '⬛',
        huidig: {
          materiaal: woningData.vloer.materiaal || 'Onbekend',
          rWaarde: r.toFixed(2),
          uWaarde: u.toFixed(3),
          oppervlakte: opp.toFixed(0),
          verlies: Math.round(verlies),
          kosten: Math.round(kosten)
        },
        uitleg: `Je vloer heeft een R-waarde van ${r.toFixed(2)} m²K/W. Dit betekent dat de isolatiewaarde ${
          r >= 3.5 ? 'goed is ✅' : r >= 2.5 ? 'redelijk is ⚠️' : 'onvoldoende is ❌'
        }. Door de vloer gaat nu ${Math.round(verlies)} kWh per jaar verloren, wat je €${Math.round(kosten)} per jaar kost.`,
        verbetering: r >= 3.5 ? null : {
          maatregel: r < 2.5 ? 'Vloerisolatie aanbrengen (10-15 cm PIR)' : 'Extra isolatie toevoegen (5-8 cm)',
          nieuweRWaarde: r < 2.5 ? 4.5 : 3.8,
          besparing: Math.round(verlies * (r < 2.5 ? 0.70 : 0.35)), // 70% of 35% besparing
          kosten: r < 2.5 ? opp * 75 : opp * 40, // €75 of €40 per m²
          terugverdientijd: null // wordt later berekend
        }
      });
    }

    // MUREN
    if (woningData.muren?.oppervlakte && woningData.muren?.r_waarde) {
      const opp = parseFloat(woningData.muren.oppervlakte);
      const r = parseFloat(woningData.muren.r_waarde);
      const u = 1 / r;
      const verlies = u * opp * 20 * 3200 / 1000;
      const kosten = verlies * 0.30;
      
      onderdelen.push({
        naam: 'Muurisolatie',
        icon: '🧱',
        huidig: {
          materiaal: woningData.muren.materiaal || 'Onbekend',
          rWaarde: r.toFixed(2),
          uWaarde: u.toFixed(3),
          oppervlakte: opp.toFixed(0),
          verlies: Math.round(verlies),
          kosten: Math.round(kosten)
        },
        uitleg: `Je muren hebben een R-waarde van ${r.toFixed(2)} m²K/W. ${
          r >= 4.5 ? 'Uitstekende isolatie! ✅' : r >= 2.5 ? 'Dit kan beter ⚠️' : 'Dit is onvoldoende geïsoleerd ❌'
        }. Het energieverlies door de muren is ${Math.round(verlies)} kWh/jaar (€${Math.round(kosten)}/jaar).`,
        verbetering: r >= 4.5 ? null : {
          maatregel: woningData.muren.materiaal?.includes('spouw') 
            ? 'Spouwmuurisolatie (volledige vulling)' 
            : 'Binnenisolatie of HR++ glas plaatsen',
          nieuweRWaarde: 4.7,
          besparing: Math.round(verlies * (r < 2.5 ? 0.65 : 0.40)),
          kosten: woningData.muren.materiaal?.includes('spouw') ? opp * 25 : opp * 60,
          terugverdientijd: null
        }
      });
    }

    // DAK / PLAFOND
    if (woningData.dak?.oppervlakte && woningData.dak?.r_waarde) {
      const opp = parseFloat(woningData.dak.oppervlakte);
      const r = parseFloat(woningData.dak.r_waarde);
      const u = 1 / r;
      
      // Bepaal type en deltaT op basis van woningtype
      const isApp = isAppartement();
      const heeftDak = currentUser?.heeftDak;
      const deltaT = isApp ? 5 : (heeftDak ? 25 : 5);
      
      const verlies = u * opp * deltaT * 3200 / 1000;
      const kosten = verlies * 0.30;
      
      // Bepaal naam en teksten op basis van type woning
      let naam, omschrijving, maatregel, kostenfactor;
      if (isApp) {
        naam = 'Plafond isolatie';
        omschrijving = 'Je plafond';
        maatregel = 'Plafond isoleren (15-20 cm minerale wol)';
        kostenfactor = 40;
      } else if (heeftDak) {
        naam = 'Dakisolatie';
        omschrijving = 'Je dak';
        maatregel = 'Dakisolatie verbeteren (20-25 cm PIR/PUR)';
        kostenfactor = 85;
      } else {
        naam = 'Zolderisolatie';
        omschrijving = 'Je zolderbodem';
        maatregel = 'Zoldervloer extra isoleren (20 cm minerale wol)';
        kostenfactor = 35;
      }
      
      onderdelen.push({
        naam: naam,
        icon: isApp ? '⬜' : '🏠',
        huidig: {
          materiaal: woningData.dak.materiaal || 'Onbekend',
          rWaarde: r.toFixed(2),
          uWaarde: u.toFixed(3),
          oppervlakte: opp.toFixed(0),
          verlies: Math.round(verlies),
          kosten: Math.round(kosten)
        },
        uitleg: `${omschrijving} heeft een R-waarde van ${r.toFixed(2)} m²K/W. ${
          r >= 6.0 ? 'Perfect geïsoleerd! ✅' : r >= 3.5 ? 'Kan nog beter ⚠️' : 'Onvoldoende geïsoleerd ❌'
        }. Via ${isApp ? 'het plafond' : 'het dak'} gaat ${Math.round(verlies)} kWh/jaar verloren (€${Math.round(kosten)}/jaar).${!isApp ? ' Dit is vaak het grootste warmteverlies!' : ''}`,
        verbetering: r >= 6.0 ? null : {
          maatregel: maatregel,
          nieuweRWaarde: 6.5,
          besparing: Math.round(verlies * (r < 3.5 ? 0.75 : 0.45)),
          kosten: opp * kostenfactor,
          terugverdientijd: null
        }
      });
    }

    // RAMEN
    if (woningData.ramen?.ramen && woningData.ramen.ramen.length > 0) {
      const ramen = woningData.ramen.ramen;
      const totaalOpp = ramen.reduce((sum, r) => 
        sum + (parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal)), 0
      );
      const gemU = ramen.reduce((sum, r) => {
        const opp = parseFloat(r.breedte) * parseFloat(r.hoogte) * parseInt(r.aantal);
        return sum + (opp * parseFloat(r.uValue));
      }, 0) / totaalOpp;
      const verlies = gemU * totaalOpp * 20 * 3200 / 1000;
      const kosten = verlies * 0.30;
      
      const glasType = ramen[0]?.glasType || 'Onbekend';
      
      onderdelen.push({
        naam: 'Ramen & Beglazing',
        icon: '🪟',
        huidig: {
          materiaal: glasType,
          rWaarde: (1/gemU).toFixed(2),
          uWaarde: gemU.toFixed(3),
          oppervlakte: totaalOpp.toFixed(1),
          verlies: Math.round(verlies),
          kosten: Math.round(kosten)
        },
        uitleg: `Je hebt ${ramen.length} raamtype(n) met een gemiddelde U-waarde van ${gemU.toFixed(2)} W/m²K. ${
          gemU <= 1.2 ? 'Moderne isolerende beglazing! ✅' : gemU <= 2.0 ? 'Dubbel glas, kan beter ⚠️' : 'Enkel glas of oud dubbel glas ❌'
        }. Het verlies is ${Math.round(verlies)} kWh/jaar (€${Math.round(kosten)}/jaar).`,
        verbetering: gemU <= 1.2 ? null : {
          maatregel: gemU > 2.0 ? 'HR++ glas plaatsen (U=1.2)' : 'HR+++ glas (U=0.8)',
          nieuweRWaarde: gemU > 2.0 ? (1/1.2).toFixed(2) : (1/0.8).toFixed(2),
          besparing: Math.round(verlies * (gemU > 2.0 ? 0.60 : 0.40)),
          kosten: totaalOpp * (gemU > 2.0 ? 350 : 450), // per m² inclusief plaatsing
          terugverdientijd: null
        }
      });
    }

    // DEUREN
    if (woningData.deuren?.deuren && woningData.deuren.deuren.length > 0) {
      const deuren = woningData.deuren.deuren;
      const totaalOpp = deuren.reduce((sum, d) => 
        sum + (parseFloat(d.breedte) * parseFloat(d.hoogte) * parseInt(d.aantal)), 0
      );
      const gemU = deuren.reduce((sum, d) => {
        const opp = parseFloat(d.breedte) * parseFloat(d.hoogte) * parseInt(d.aantal);
        return sum + (opp * parseFloat(d.uValue || 0));
      }, 0) / totaalOpp;
      const verlies = gemU * totaalOpp * 20 * 3200 / 1000;
      const kosten = verlies * 0.30;
      
      onderdelen.push({
        naam: 'Buitendeuren',
        icon: '🚪',
        huidig: {
          materiaal: deuren[0]?.type || 'Onbekend',
          rWaarde: (1/gemU).toFixed(2),
          uWaarde: gemU.toFixed(3),
          oppervlakte: totaalOpp.toFixed(1),
          verlies: Math.round(verlies),
          kosten: Math.round(kosten)
        },
        uitleg: `Je buitendeuren hebben een U-waarde van ${gemU.toFixed(2)} W/m²K. ${
          gemU <= 1.5 ? 'Goed geïsoleerde deuren ✅' : gemU <= 2.5 ? 'Redelijke isolatie ⚠️' : 'Slecht geïsoleerd ❌'
        }. Verlies: ${Math.round(verlies)} kWh/jaar (€${Math.round(kosten)}/jaar).`,
        verbetering: gemU <= 1.5 ? null : {
          maatregel: 'HR++ voordeur met isolerende kern',
          nieuweRWaarde: (1/1.4).toFixed(2),
          besparing: Math.round(verlies * 0.45),
          kosten: totaalOpp * 600, // per m² deur met plaatsing
          terugverdientijd: null
        }
      });
    }

    // VENTILATIE
    const ventilatieType = woningData.installaties?.ventilatieType || 'Natuurlijke ventilatie';
    const heeftWTW = ventilatieType.toLowerCase().includes('wtw');
    const ventilatieVerlies = heeftWTW ? 600 : 2000;
    const ventilatieKosten = ventilatieVerlies * 0.30;
    
    onderdelen.push({
      naam: 'Ventilatie',
      icon: '💨',
      huidig: {
        materiaal: ventilatieType,
        rWaarde: '-',
        uWaarde: '-',
        oppervlakte: '-',
        verlies: ventilatieVerlies,
        kosten: Math.round(ventilatieKosten)
      },
      uitleg: `Je hebt ${ventilatieType}. ${
        heeftWTW ? 'Warmteterugwinning bespaart veel energie! ✅' : 'Zonder warmteterugwinning gaat veel warmte verloren ❌'
      }. Ventilatie verlies: ${ventilatieVerlies} kWh/jaar (€${Math.round(ventilatieKosten)}/jaar).`,
      verbetering: heeftWTW ? null : {
        maatregel: 'Mechanische ventilatie met WTW installeren',
        nieuweRWaarde: '-',
        besparing: Math.round(ventilatieVerlies * 0.70), // 70% besparing
        kosten: 4500, // Gemiddelde installatiekosten
        terugverdientijd: null
      }
    });

    // VERWARMING
    const verwarmingsType = woningData.installaties?.verwarmingsType || 'Onbekend';
    const rendement = parseFloat(woningData.installaties?.verwarmingsRendement) || 90;
    const systeem = woningData.installaties?.verwarmingsSysteem || '';
    
    let verwarmingsScore = 'goed';
    if (verwarmingsType.includes('Warmtepomp')) verwarmingsScore = 'uitstekend';
    else if (verwarmingsType.includes('HR-combi')) verwarmingsScore = 'goed';
    else if (verwarmingsType.includes('Conventionele')) verwarmingsScore = 'matig';
    
    onderdelen.push({
      naam: 'Verwarmingssysteem',
      icon: '🔥',
      huidig: {
        materiaal: verwarmingsType,
        rWaarde: '-',
        uWaarde: '-',
        oppervlakte: `${rendement}% rendement`,
        verlies: 0,
        kosten: 0
      },
      uitleg: `Je hebt een ${verwarmingsType} met ${rendement}% rendement. ${
        verwarmingsScore === 'uitstekend' ? 'Een warmtepomp is de meest efficiënte optie! ✅' :
        verwarmingsScore === 'goed' ? 'HR-ketel is efficiënt ✅' :
        'Een oude ketel verbruikt veel gas ⚠️'
      }. ${systeem.includes('Vloerverwarming') ? 'Vloerverwarming verhoogt efficiëntie met 8%! ✅' : ''}`,
      verbetering: verwarmingsType.includes('Warmtepomp') ? null : {
        maatregel: verwarmingsType.includes('HR-') 
          ? 'Hybride warmtepomp (aanvulling op HR-ketel)' 
          : 'Volledig elektrische warmtepomp',
        nieuweRWaarde: '-',
        besparing: verwarmingsType.includes('HR-') ? 600 : 1200, // Geschatte besparing
        kosten: verwarmingsType.includes('HR-') ? 4000 : 12000,
        terugverdientijd: null
      }
    });

    // ZONNEPANELEN
    if (woningData.installaties?.heeftZonnepanelen) {
      const aantal = parseInt(woningData.installaties.aantalZonnepanelen) || 0;
      const wattPiek = parseInt(woningData.installaties.wattPiek) || 0;
      const orientatie = woningData.installaties.pvOrientatie || 'Z';
      const productie = aantal * wattPiek * 0.85;
      
      onderdelen.push({
        naam: 'Zonnepanelen',
        icon: '☀️',
        huidig: {
          materiaal: `${aantal} panelen (${wattPiek}Wp)`,
          rWaarde: '-',
          uWaarde: '-',
          oppervlakte: `${orientatie} oriëntatie`,
          verlies: -productie, // Negatief = productie
          kosten: -Math.round(productie * 0.30)
        },
        uitleg: `Je hebt ${aantal} zonnepanelen van ${wattPiek}Wp die ongeveer ${Math.round(productie)} kWh/jaar produceren. Dit bespaart je €${Math.round(productie * 0.30)}/jaar! ✅`,
        verbetering: aantal >= 10 ? null : {
          maatregel: `${Math.max(10 - aantal, 4)} extra panelen plaatsen`,
          nieuweRWaarde: '-',
          besparing: Math.max(10 - aantal, 4) * wattPiek * 0.85 * 0.30,
          kosten: Math.max(10 - aantal, 4) * 350, // €350 per paneel
          terugverdientijd: null
        }
      });
    } else {
      onderdelen.push({
        naam: 'Zonnepanelen',
        icon: '☀️',
        huidig: {
          materiaal: 'Niet aanwezig',
          rWaarde: '-',
          uWaarde: '-',
          oppervlakte: '-',
          verlies: 0,
          kosten: 0
        },
        uitleg: 'Je hebt nog geen zonnepanelen. Dit is een van de meest rendabele investeringen! ⚠️',
        verbetering: {
          maatregel: '10 zonnepanelen plaatsen (380Wp)',
          nieuweRWaarde: '-',
          besparing: 10 * 380 * 0.85 * 0.30, // ~970 €/jaar
          kosten: 10 * 350, // €3500
          terugverdientijd: null
        }
      });
    }

    // Bereken terugverdientijd voor alle verbeteringen
    onderdelen.forEach(o => {
      if (o.verbetering) {
        const jaarlijkseBesparing = o.verbetering.besparing * 0.30;
        o.verbetering.terugverdientijd = o.verbetering.kosten / jaarlijkseBesparing;
        o.verbetering.kostenBatenRatio = jaarlijkseBesparing / o.verbetering.kosten;
      }
    });

    return onderdelen;
  };

  const onderdelen = berekenOnderdeelScore();
  const totaalVerlies = onderdelen.reduce((sum, o) => sum + o.huidig.verlies, 0);
  const totaalKosten = onderdelen.reduce((sum, o) => sum + o.huidig.kosten, 0);

  // Prioriteer verbeteringen op basis van kosten/baten ratio
  const verbeteringen = onderdelen
    .filter(o => o.verbetering)
    .map(o => ({
      onderdeel: o.naam,
      icon: o.icon,
      ...o.verbetering,
      huidigVerlies: o.huidig.verlies
    }))
    .sort((a, b) => b.kostenBatenRatio - a.kostenBatenRatio);

  const topAanbeveling = verbeteringen[0];
  const grootsteImpact = verbeteringen.sort((a, b) => b.besparing - a.besparing)[0];
  const goedkoopste = verbeteringen.sort((a, b) => a.kosten - b.kosten)[0];

  // Bereken totale score en energielabel
  const berekenEnergielabel = () => {
    let totaalScore = 0;
    
    onderdelen.forEach(o => {
      if (o.huidig.rWaarde && o.huidig.rWaarde !== '-') {
        const r = parseFloat(o.huidig.rWaarde);
        if (r >= 4.0) totaalScore += 3;
        else if (r >= 2.5) totaalScore += 2;
        else if (r > 0) totaalScore += 1;
      }
    });

    // Label bepaling
    let label, kleur, beschrijving;
    if (totaalScore >= 20) {
      label = 'A++++';
      kleur = 'bg-green-600';
      beschrijving = 'Uitstekend! Je woning is zeer energiezuinig.';
    } else if (totaalScore >= 16) {
      label = 'A';
      kleur = 'bg-green-500';
      beschrijving = 'Zeer goed. Je woning is goed geïsoleerd.';
    } else if (totaalScore >= 12) {
      label = 'B';
      kleur = 'bg-lime-500';
      beschrijving = 'Goed. Er zijn nog verbetermogelijkheden.';
    } else if (totaalScore >= 9) {
      label = 'C';
      kleur = 'bg-yellow-500';
      beschrijving = 'Gemiddeld. Isolatie kan verbeterd worden.';
    } else if (totaalScore >= 6) {
      label = 'D';
      kleur = 'bg-orange-500';
      beschrijving = 'Matig. Isolatie is onvoldoende.';
    } else if (totaalScore >= 3) {
      label = 'E';
      kleur = 'bg-orange-600';
      beschrijving = 'Slecht. Urgente verbeteringen nodig.';
    } else {
      label = 'F';
      kleur = 'bg-red-600';
      beschrijving = 'Zeer slecht. Direct actie vereist.';
    }

    return { label, kleur, beschrijving, totaalScore };
  };

  const energielabel = berekenEnergielabel();

  // ==================== RENDER ====================

  try {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button 
              onClick={() => navigate('/berekening')}
              className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Terug naar berekening
            </button>
            
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              📊 Jouw Persoonlijke Energieanalyse
            </h1>
            <p className="text-gray-600">
              {currentUser.naam} | {currentUser.adres}
            </p>
          </div>

          {/* 1️⃣ Dropdowns per Onderdeel */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">🏗️ Analyse per Onderdeel</h2>
            <p className="text-gray-600 mb-6">Klik op een onderdeel voor details, score en verbeteradvies</p>
            
            <div className="space-y-3">
              {onderdelen.map((onderdeel, idx) => {
                const isExpanded = expandedOnderdeel === onderdeel.naam;
                // Bereken score voor dit onderdeel (0-3 punten)
                let score = 0;
                if (onderdeel.huidig.rWaarde && onderdeel.huidig.rWaarde !== '-') {
                  const r = parseFloat(onderdeel.huidig.rWaarde);
                  if (r >= 4.0) score = 3;
                  else if (r >= 2.5) score = 2;
                  else if (r > 0) score = 1;
                }
                const scoreKleur = score === 3 ? 'text-green-600' : score === 2 ? 'text-yellow-600' : 'text-red-600';
                
                return (
                  <div key={idx} className="card hover:shadow-md transition-all">
                    <button
                      onClick={() => toggleOnderdeel(onderdeel.naam)}
                      className="w-full flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="text-4xl">{onderdeel.icon}</div>
                        <div className="text-left flex-1">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition">
                            {onderdeel.naam}
                          </h3>
                          <p className="text-sm text-gray-600">{onderdeel.huidig.materiaal}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-3xl font-bold ${scoreKleur}`}>
                            {score}/3
                          </p>
                          <p className="text-xs text-gray-500">punten</p>
                        </div>
                      </div>
                      <svg 
                        className={`w-6 h-6 ml-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {isExpanded && (
                      <div className="mt-6 pt-6 border-t border-gray-200 space-y-4 animate-fadeIn">
                        {/* Score Uitleg */}
                        <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-gray-400">
                          <h4 className="font-bold text-gray-900 mb-2">📊 Score: {score}/3 punten</h4>
                          <p className="text-sm text-gray-700">{onderdeel.uitleg}</p>
                          {onderdeel.huidig.rWaarde !== '-' && (
                            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                              <div>
                                <span className="text-gray-600">R-waarde:</span>
                                <span className="ml-2 font-semibold">{onderdeel.huidig.rWaarde} m²K/W</span>
                              </div>
                              {onderdeel.huidig.oppervlakte !== '-' && (
                                <div>
                                  <span className="text-gray-600">Oppervlakte:</span>
                                  <span className="ml-2 font-semibold">{onderdeel.huidig.oppervlakte} m²</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Eigenschappen die invloed hebben */}
                        <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-400">
                          <h4 className="font-bold text-blue-900 mb-2">🔍 Eigenschappen met invloed</h4>
                          <ul className="text-sm text-blue-800 space-y-1">
                            <li>• <strong>Materiaal:</strong> {onderdeel.huidig.materiaal}</li>
                            {onderdeel.huidig.rWaarde !== '-' && (
                              <li>• <strong>Isolatiewaarde (R):</strong> {onderdeel.huidig.rWaarde} m²K/W bepaalt warmteverlies</li>
                            )}
                            <li>• <strong>Energieverlies:</strong> {onderdeel.huidig.verlies} kWh/jaar = €{onderdeel.huidig.kosten}/jaar</li>
                          </ul>
                        </div>

                        {/* Verbetermaatregel */}
                        {onderdeel.verbetering ? (
                          <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-400">
                            <h4 className="font-bold text-green-900 mb-3">🔧 Aanbevolen Verbetermaatregel</h4>
                            <p className="text-green-800 font-semibold mb-4">{onderdeel.verbetering.maatregel}</p>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                              <div className="bg-white rounded p-3 text-center">
                                <p className="text-xs text-gray-600 mb-1">Investering</p>
                                <p className="text-lg font-bold text-gray-900">€{Math.round(onderdeel.verbetering.kosten).toLocaleString()}</p>
                              </div>
                              <div className="bg-white rounded p-3 text-center">
                                <p className="text-xs text-gray-600 mb-1">Besparing/jaar</p>
                                <p className="text-lg font-bold text-green-600">€{Math.round(onderdeel.verbetering.besparing * 0.30)}</p>
                              </div>
                              <div className="bg-white rounded p-3 text-center">
                                <p className="text-xs text-gray-600 mb-1">Terugverdientijd</p>
                                <p className="text-lg font-bold text-orange-600">{onderdeel.verbetering.terugverdientijd.toFixed(1)}j</p>
                              </div>
                              <div className="bg-white rounded p-3 text-center">
                                <p className="text-xs text-gray-600 mb-1">Impact</p>
                                <p className="text-lg font-bold text-blue-600">
                                  {onderdeel.verbetering.besparing > 500 ? 'Hoog' : onderdeel.verbetering.besparing > 200 ? 'Middel' : 'Laag'}
                                </p>
                              </div>
                            </div>
                            
                            <p className="text-sm text-green-700">
                              ✨ <strong>Verwachte verbetering:</strong> Score wordt {Math.min(score + 1, 3)}/3 punten
                            </p>
                          </div>
                        ) : (
                          <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-400">
                            <h4 className="font-bold text-green-900 mb-2">✅ Al uitstekend!</h4>
                            <p className="text-green-800">Dit onderdeel is goed geïsoleerd en behoeft geen directe verbetering.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2️⃣ Totaalscore & Energielabel */}
          <div className="card mb-8 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">⚡ Jouw Energielabel</h2>
                <p className="text-gray-700">{energielabel.beschrijving}</p>
              </div>
              <div className={`${energielabel.kleur} text-white rounded-lg px-8 py-6 text-center shadow-lg`}>
                <p className="text-6xl font-bold">{energielabel.label}</p>
                <p className="text-sm mt-2">Energielabel</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Totaalscore</p>
                <p className="text-3xl font-bold text-gray-900">{energielabel.totaalScore}/24</p>
                <p className="text-xs text-gray-500">punten</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Jaarlijks verbruik</p>
                <p className="text-3xl font-bold text-orange-600">{Math.round(totaalVerlies).toLocaleString()}</p>
                <p className="text-xs text-gray-500">kWh/jaar</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Jaarlijkse kosten</p>
                <p className="text-3xl font-bold text-red-600">€{Math.round(totaalKosten).toLocaleString()}</p>
                <p className="text-xs text-gray-500">/jaar</p>
              </div>
            </div>

            {/* 3️⃣ Dropdown: Energielabel & Advies */}
            <button
              onClick={() => setExpandedAdvies(!expandedAdvies)}
              className="w-full bg-white rounded-lg p-4 flex items-center justify-between hover:shadow-md transition group"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎯</span>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition">
                  Verbeteradvies & Prioriteiten
                </h3>
              </div>
              <svg 
                className={`w-6 h-6 text-gray-400 transition-transform ${expandedAdvies ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {expandedAdvies && verbeteringen.length > 0 && (
              <div className="mt-6 space-y-4 animate-fadeIn">
                {/* Beste maatregel om mee te beginnen */}
                <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-300">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="text-3xl">🏆</span>
                    <div className="flex-1">
                      <h4 className="font-bold text-blue-900 mb-1">Beste maatregel om mee te beginnen</h4>
                      <p className="text-sm text-blue-700 mb-3">Hoogste rendement (kosten vs. besparing)</p>
                      <p className="text-lg font-semibold text-blue-900 mb-3">{topAanbeveling.maatregel}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                        <div>
                          <p className="text-blue-700">Kosten:</p>
                          <p className="font-bold">€{Math.round(topAanbeveling.kosten).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-blue-700">Besparing:</p>
                          <p className="font-bold text-green-600">€{Math.round(topAanbeveling.besparing * 0.30)}/jaar</p>
                        </div>
                        <div>
                          <p className="text-blue-700">Terugverdientijd:</p>
                          <p className="font-bold">{topAanbeveling.terugverdientijd.toFixed(1)} jaar</p>
                        </div>
                        <div>
                          <p className="text-blue-700">Label verbetering:</p>
                          <p className="font-bold">+1 stap mogelijk</p>
                        </div>
                      </div>
                      <p className="text-sm text-blue-800 mt-3">
                        💡 Deze maatregel verdient zich het snelst terug en geeft direct merkbare besparing!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Grootste impact */}
                {grootsteImpact && (
                  <div className="bg-orange-50 rounded-lg p-4 border-2 border-orange-300">
                    <div className="flex items-start gap-3">
                      <span className="text-3xl">💪</span>
                      <div className="flex-1">
                        <h4 className="font-bold text-orange-900 mb-1">Grootste impact op energielabel</h4>
                        <p className="text-sm text-orange-700 mb-3">Meeste effect op totale energieprestatie</p>
                        <p className="text-lg font-semibold text-orange-900 mb-3">{grootsteImpact.maatregel}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <p className="text-orange-700">Kosten:</p>
                            <p className="font-bold">€{Math.round(grootsteImpact.kosten).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-orange-700">Besparing:</p>
                            <p className="font-bold text-green-600">€{Math.round(grootsteImpact.besparing * 0.30)}/jaar</p>
                          </div>
                          <div>
                            <p className="text-orange-700">Terugverdientijd:</p>
                            <p className="font-bold">{grootsteImpact.terugverdientijd.toFixed(1)} jaar</p>
                          </div>
                          <div>
                            <p className="text-orange-700">Label verbetering:</p>
                            <p className="font-bold">+1-2 stappen</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Goedkoopste maatregel */}
                {goedkoopste && (
                  <div className="bg-green-50 rounded-lg p-4 border-2 border-green-300">
                    <div className="flex items-start gap-3">
                      <span className="text-3xl">💰</span>
                      <div className="flex-1">
                        <h4 className="font-bold text-green-900 mb-1">Goedkoopste maatregel</h4>
                        <p className="text-sm text-green-700 mb-3">Laagste investering met directe besparing</p>
                        <p className="text-lg font-semibold text-green-900 mb-3">{goedkoopste.maatregel}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <p className="text-green-700">Kosten:</p>
                            <p className="font-bold">€{Math.round(goedkoopste.kosten).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-green-700">Besparing:</p>
                            <p className="font-bold text-green-600">€{Math.round(goedkoopste.besparing * 0.30)}/jaar</p>
                          </div>
                          <div>
                            <p className="text-green-700">Terugverdientijd:</p>
                            <p className="font-bold">{goedkoopste.terugverdientijd.toFixed(1)} jaar</p>
                          </div>
                          <div>
                            <p className="text-green-700">Label verbetering:</p>
                            <p className="font-bold">+1 stap mogelijk</p>
                          </div>
                        </div>
                        <p className="text-sm text-green-800 mt-3">
                          ✨ Ideaal als je met een klein budget wilt beginnen!
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } catch (err) {
    console.error('Error in ResultaatPage:', err);
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="card bg-red-50 border-red-200">
            <h2 className="text-xl font-bold text-red-900 mb-4">⚠️ Fout bij berekening</h2>
            <p className="text-red-800 mb-4">Er is een fout opgetreden: {err.message}</p>
            <button onClick={() => navigate('/berekening')} className="btn-primary">
              Terug naar berekening
            </button>
          </div>
        </div>
      </div>
    );
  }
};

export default ResultaatPage;

import React, { useState } from 'react';

const ChatBot = ({ currentStep = null }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: 'Hoi! Ik ben LabelLizzy 🦎 Ik help je bij het invullen van je woninggegevens. Stel me vragen over hoe je dingen kunt herkennen of waar je informatie kunt vinden!'
    }
  ]);
  const [input, setInput] = useState('');
  const [conversationState, setConversationState] = useState('ready');

  // Uitgebreide kennis database voor verduurzaming
  const knowledgeBase = {
    // ISOLATIEMATERIALEN HERKENNING
    isolatiematerialen: {
      glaswol: {
        beschrijving: 'Glaswol is geel/roze, zacht en vezelig. Kriebelt als je het aanraakt.',
        rWaarde: '0.035-0.040 per cm (10cm = R=2.5-2.9)',
        toepassingen: 'Dakisolatie, spouwmuren, binnenwanden',
        herkenning: 'Gele/roze kleur, zacht, vezels zichtbaar, vaak in rollen of matten',
        voordelen: 'Goedkoop, brandwerend, geluiddempend',
        nadelen: 'Kriebelt, kan vocht opnemen'
      },
      steenwol: {
        beschrijving: 'Steenwol is grijs/bruin, stugger dan glaswol, gemaakt van vulkanisch gesteente.',
        rWaarde: '0.035-0.040 per cm (10cm = R=2.5-2.9)',
        toepassingen: 'Spouwmuren, daken, brandwerende isolatie',
        herkenning: 'Grijze/bruine kleur, stugger dan glaswol, zwaardere vezels',
        voordelen: 'Brandwerend, vochtbestendig, duurzaam',
        nadelen: 'Duurder dan glaswol'
      },
      pir: {
        beschrijving: 'PIR-platen zijn harde platen, vaak goud/zilverkleurig aan de buitenkant.',
        rWaarde: '0.022-0.028 per cm (10cm = R=3.6-4.5)',
        toepassingen: 'Vloerisolatie, daken, spouwmuren',
        herkenning: 'Harde plaat, goud/zilver buitenlaag (aluminium), schuim binnenkant',
        voordelen: 'Beste isolatiewaarde, compact, vochtbestendig',
        nadelen: 'Duurder, moet goed worden geplaatst'
      },
      pur: {
        beschrijving: 'PUR-schuim is vergelijkbaar met PIR, vaak gespoten isolatie.',
        rWaarde: '0.022-0.028 per cm',
        toepassingen: 'Spouwmuurisolatie (spuitschuim), moeilijke plekken',
        herkenning: 'Hard schuim, lichtgeel/wit, kan gespoten zijn',
        voordelen: 'Goed voor moeilijke vormen, goede isolatiewaarde',
        nadelen: 'Moet professioneel aangebracht worden'
      },
      eps: {
        beschrijving: 'EPS (piepschuim) is wit, licht en bestaat uit kleine bolletjes.',
        rWaarde: '0.030-0.038 per cm (10cm = R=2.6-3.3)',
        toepassingen: 'Vloeren, funderingen, binnenisolatie',
        herkenning: 'Wit, licht, bolletjes structuur, breekt gemakkelijk',
        voordelen: 'Licht, goedkoop, vochtbestendig',
        nadelen: 'Minder goede isolatie dan PIR, brandgevaarlijk'
      },
      xps: {
        beschrijving: 'XPS (extruded polystyreen) is vaak blauw/groen, harder dan EPS.',
        rWaarde: '0.028-0.036 per cm',
        toepassingen: 'Vloeren, funderingen, onder daken',
        herkenning: 'Blauw/groen/roze kleur, gesloten celstructuur, harder dan EPS',
        voordelen: 'Zeer vochtbestendig, drukbestendig',
        nadelen: 'Duurder dan EPS'
      },
      houtvezels: {
        beschrijving: 'Houtvezelplaten zijn bruin, gemaakt van houtsnippers.',
        rWaarde: '0.038-0.042 per cm',
        toepassingen: 'Daken, muren, ecologische isolatie',
        herkenning: 'Bruin, houtachtige geur, vezelige structuur',
        voordelen: 'Duurzaam, ademend, geluiddempend',
        nadelen: 'Duurder, kan vocht opnemen'
      },
      cellulose: {
        beschrijving: 'Cellulose-isolatie is gemaakt van gerecycled papier, grijs/wit.',
        rWaarde: '0.035-0.040 per cm',
        toepassingen: 'Inblaas-isolatie voor spouwmuren en zolders',
        herkenning: 'Grijs/wit poeder, papierachtig, vaak ingeblazen',
        voordelen: 'Milieuvriendelijk, goedkoop',
        nadelen: 'Kan zakken over tijd'
      }
    },

    // GLASTYPES HERKENNING
    glastypes: {
      enkelGlas: {
        beschrijving: 'Enkel glas is één enkele glasplaat.',
        uWaarde: '5.0-5.8 W/m²K',
        herkenning: 'Houdt je hand tegen het glas: bij kou voel je direct de buitentemperatuur. Geen tussenruimte zichtbaar.',
        kenmerken: 'Geen spacer (aluminium strip), één reflectie als je met zaklamp schijnt',
        advies: 'Vervangen door minimaal HR++ glas voor grote energiebesparing'
      },
      dubbelGlas: {
        beschrijving: 'Dubbel glas heeft twee glaslagen met lucht ertussen.',
        uWaarde: '2.8-3.0 W/m²K',
        herkenning: 'Twee glaslagen, zilverkleurige spacer tussen glas. Twee reflecties met zaklamp.',
        kenmerken: 'Aluminium strip zichtbaar, vaak jaren \'80-\'90',
        advies: 'Overweeg upgrade naar HR++ voor betere isolatie'
      },
      hrPlusGlas: {
        beschrijving: 'HR+ glas heeft een coating voor betere warmte-isolatie.',
        uWaarde: '1.6-2.0 W/m²K',
        herkenning: 'Twee lagen glas, in de spacer staat vaak "HR" of een code. Lichte coating zichtbaar.',
        kenmerken: 'Coating (low-e), edelgas vulling mogelijk',
        advies: 'Redelijk, maar HR++ is nog beter'
      },
      hrPlusPlusGlas: {
        beschrijving: 'HR++ glas is de standaard voor nieuwbouw sinds 2000.',
        uWaarde: '1.0-1.2 W/m²K',
        herkenning: 'Spacer heeft "HR++" label of code. Coating zichtbaar als kleurverschil in reflectie.',
        kenmerken: 'Dubbele coating, argon/krypton gas, warme rand',
        advies: 'Goede isolatie, standaard voor renovatie'
      },
      hrPlusPlusPlusGlas: {
        beschrijving: 'HR+++ glas heeft een extra coating.',
        uWaarde: '0.6-0.8 W/m²K',
        herkenning: 'Label met HR+++, zeer goede coating zichtbaar',
        kenmerken: 'Triple coating mogelijk, krypton gas',
        advies: 'Zeer goede isolatie'
      },
      tripleGlas: {
        beschrijving: 'Triple glas heeft drie glaslagen.',
        uWaarde: '0.4-0.7 W/m²K',
        herkenning: 'Drie glaslagen zichtbaar, dikker profiel nodig. Drie reflecties met zaklamp.',
        kenmerken: 'Zwaarder, dikkere kozijnen nodig',
        advies: 'Beste isolatie, vooral geschikt voor nieuwbouw'
      }
    },

    // MUURTYPES
    muurtypes: {
      spouwmuur: {
        beschrijving: 'Spouwmuur heeft binnenmuur, spouw (holle ruimte 5-10cm) en buitenmuur.',
        dikte: '25-35 cm totaal',
        herkenning: 'Boor voorzichtig in voeg: eerst binnenmuur (10cm), dan holte, dan buitenmuur (10cm)',
        isolatie: 'Spouw kan gevuld zijn met isolatie (voel met draad of boor)',
        advies: 'Ongeïsoleerde spouw = groot besparingspotentieel!'
      },
      massieveMuur: {
        beschrijving: 'Massieve muur is één dikke muur zonder holte.',
        dikte: '20-40 cm, één laag',
        herkenning: 'Geen holte voelbaar, vaak oudere woningen (voor 1920)',
        isolatie: 'Alleen binnen- of buitenisolatie mogelijk',
        advies: 'Binnenisolatie 8-12cm of buitenisolatie 10-15cm aanbrengen'
      },
      prefabBeton: {
        beschrijving: 'Prefab betonnen panelen, vaak in flats/jaren \'60-\'70.',
        dikte: '15-25 cm',
        herkenning: 'Betonnen buitengevel, vaak zichtbare panelen met voegen',
        isolatie: 'Soms geïsoleerd, vaak buitenisolatie nodig',
        advies: 'Check of er al isolatie is, anders buitenisolatie'
      },
      houtskeletten: {
        beschrijving: 'Houtskeletbouw heeft houten frame met isolatie ertussen.',
        dikte: '15-30 cm',
        herkenning: 'Lichtere muren, houten frame voelbaar',
        isolatie: 'Isolatie tussen houtwerk, vaak glaswol',
        advies: 'Controleer of isolatie volledig is, geen gaten'
      }
    },

    // INSTALLATIES HERKENNING
    installaties: {
      hrKetel: {
        beschrijving: 'HR-ketel heeft rendement 105-110%, condenseert waterdamp.',
        herkenning: 'Typeplaatje met "HR" of "HRe", condensafvoer aanwezig, rendement >105%',
        kenmerken: 'Witte afvoer (kunststof), kleiner formaat, stille werking',
        bouwjaar: 'Vanaf 1995, verplicht sinds 2015',
        advies: 'Goed! Vervang pas na 15-20 jaar of bij defect'
      },
      conventioneleKetel: {
        beschrijving: 'Oude ketel zonder condensatie, rendement 70-90%.',
        herkenning: 'Groot formaat, metalen schoorsteen, geen "HR" op typeplaatje',
        kenmerken: 'Luidere werking, grotere afmetingen',
        advies: 'Vervang door HR-ketel of warmtepomp! Besparing €200-400/jaar'
      },
      warmtepomp: {
        beschrijving: 'Warmtepomp haalt warmte uit lucht/bodem, zeer efficiënt.',
        herkenning: 'Buitenunit (zoals airco), geen schoorsteen, elektrisch',
        kenmerken: 'SCOP 3-5 (300-500% rendement), lage temperaturen',
        types: 'Lucht-water, lucht-lucht, bodem-water, hybrid',
        advies: 'Beste keuze voor verduurzaming! Subsidie mogelijk'
      },
      mechanischeVentilatie: {
        beschrijving: 'Mechanische ventilatie met ventilatoren.',
        herkenning: 'Unit op zolder/bergkast, afzuigroosters in vochtige ruimtes',
        types: 'Afzuigventilatie (box), Balanced, WTW',
        advies: 'Check filters elke 6 maanden'
      },
      wtw: {
        beschrijving: 'WTW (warmteterugwinning) hergebruikt 90% van warmte.',
        herkenning: 'Grote unit met twee ventilatoren, kanalen door hele huis',
        kenmerken: 'Warmtewisselaar zichtbaar, toevoer én afvoer per ruimte',
        rendement: '85-95% warmteterugwinning',
        advies: 'Uitstekend! Filters om de 6 mnd vervangen'
      },
      zonnepanelen: {
        beschrijving: 'Zonnepanelen zetten zonlicht om in elektriciteit.',
        herkenning: 'Blauwe/zwarte panelen op dak, omvormer in meterkast',
        vermogen: 'Modern: 350-450Wp per paneel',
        oriëntatie: 'Zuid = optimaal, Oost/West = 75% opbrengst',
        advies: '10 panelen = ca. 3500kWh/jaar = €1000 besparing'
      },
      zonneboiler: {
        beschrijving: 'Zonneboiler verwarmt water met zonwarmte.',
        herkenning: 'Platte/vacuüm collectoren op dak, aparte boiler in huis',
        opbrengst: '40-60% van warmwaterverbruik',
        advies: 'Combineer met warmtepomp boiler voor beste effect'
      }
    },

    // R-WAARDE EN U-WAARDE UITLEG
    waardes: {
      rWaarde: {
        uitleg: 'R-waarde = isolatieweerstand. Hoe HOGER, hoe BETER de isolatie.',
        eenheid: 'm²K/W',
        normen: {
          vloer: 'Minimum R=2.5, goed R=3.5-4.5',
          muren: 'Minimum R=2.5, goed R=3.5-5.0',
          dak: 'Minimum R=4.0, goed R=6.0-8.0'
        },
        berekening: 'R = dikte (m) / lambda-waarde. Bijv: 10cm PIR (λ=0.025) = 0.10/0.025 = R4.0'
      },
      uWaarde: {
        uitleg: 'U-waarde = warmtedoorgangscoëfficiënt. Hoe LAGER, hoe BETER.',
        eenheid: 'W/m²K',
        relatie: 'U = 1 / R (bij enkelvoudige constructies)',
        glas: {
          enkelGlas: 'U=5.0 (slecht)',
          dubbelGlas: 'U=2.8 (matig)',
          hrPlusPlus: 'U=1.2 (goed)',
          triple: 'U=0.6 (uitstekend)'
        }
      },
      lambdaWaarde: {
        uitleg: 'Lambda (λ) = warmtegeleidingscoëfficiënt van materiaal. Lager = beter.',
        voorbeelden: {
          PIR: '0.022-0.028',
          Glaswol: '0.032-0.040',
          EPS: '0.030-0.038',
          Beton: '1.7 (slecht isolerend!)'
        }
      }
    }
  };

  // Detecteer onderwerp van de vraag
  const detectTopic = (text) => {
    const textLower = text.toLowerCase();
    
    // Isolatiematerialen
    if (/glas ?wol|gele ?wol|roze ?isolatie/i.test(textLower)) return { category: 'isolatiematerialen', item: 'glaswol' };
    if (/steen ?wol|grijze ?wol/i.test(textLower)) return { category: 'isolatiematerialen', item: 'steenwol' };
    if (/pir|gouden ?plaat|zilver|aluminium ?plaat/i.test(textLower)) return { category: 'isolatiematerialen', item: 'pir' };
    if (/pur|gespoten|spuitschuim/i.test(textLower)) return { category: 'isolatiematerialen', item: 'pur' };
    if (/eps|piepschuim|wit.*schuim|bolletjes/i.test(textLower)) return { category: 'isolatiematerialen', item: 'eps' };
    if (/xps|blauw.*schuim|groen.*schuim/i.test(textLower)) return { category: 'isolatiematerialen', item: 'xps' };
    if (/hout ?vezel|hout ?plaat/i.test(textLower)) return { category: 'isolatiematerialen', item: 'houtvezels' };
    if (/cellulose|papier.*isolatie|inblaas/i.test(textLower)) return { category: 'isolatiematerialen', item: 'cellulose' };
    
    // Glastypes
    if (/enkel ?glas|enkele ?ruit/i.test(textLower)) return { category: 'glastypes', item: 'enkelGlas' };
    if (/dubbel ?glas|dubbele ?ruit/i.test(textLower)) return { category: 'glastypes', item: 'dubbelGlas' };
    if (/hr\s?\+\+\+|hr ?plus ?plus ?plus/i.test(textLower)) return { category: 'glastypes', item: 'hrPlusPlusPlusGlas' };
    if (/hr\s?\+\+|hr ?plus ?plus/i.test(textLower)) return { category: 'glastypes', item: 'hrPlusPlusGlas' };
    if (/hr\s?\+|hr ?plus(?! ?plus)/i.test(textLower)) return { category: 'glastypes', item: 'hrPlusGlas' };
    if (/triple ?glas|driedubbel|3 ?lagen/i.test(textLower)) return { category: 'glastypes', item: 'tripleGlas' };
    
    // Muurtypes
    if (/spouw ?muur|holle ?muur|spouw/i.test(textLower)) return { category: 'muurtypes', item: 'spouwmuur' };
    if (/massieve? ?muur|volle ?muur|dikke ?muur/i.test(textLower)) return { category: 'muurtypes', item: 'massieveMuur' };
    if (/prefab|beton.*paneel|betonnen ?gevel/i.test(textLower)) return { category: 'muurtypes', item: 'prefabBeton' };
    if (/hout ?skelet|hout.*frame|hout.*bouw/i.test(textLower)) return { category: 'muurtypes', item: 'houtskeletten' };
    
    // Installaties
    if (/hr.?ketel|hr.?cv|hoge ?rendement ?ketel/i.test(textLower)) return { category: 'installaties', item: 'hrKetel' };
    if (/conventionele ?ketel|oude ?ketel|gewone ?ketel/i.test(textLower)) return { category: 'installaties', item: 'conventioneleKetel' };
    if (/warmte ?pomp/i.test(textLower)) return { category: 'installaties', item: 'warmtepomp' };
    if (/wtw|warmte ?terug ?winning|warmte.*terug/i.test(textLower)) return { category: 'installaties', item: 'wtw' };
    if (/mechanische ?ventilatie|ventilatie.*mechanisch/i.test(textLower)) return { category: 'installaties', item: 'mechanischeVentilatie' };
    if (/zonne ?panelen|solar|pv.?panelen/i.test(textLower)) return { category: 'installaties', item: 'zonnepanelen' };
    if (/zonne ?boiler|thermische ?collectoren/i.test(textLower)) return { category: 'installaties', item: 'zonneboiler' };
    
    // Waardes
    if (/r.?waarde|isolatie.*waarde|warmte.*weerstand/i.test(textLower)) return { category: 'waardes', item: 'rWaarde' };
    if (/u.?waarde|warmte.*doorgang/i.test(textLower)) return { category: 'waardes', item: 'uWaarde' };
    if (/lambda|warmte.*geleid/i.test(textLower)) return { category: 'waardes', item: 'lambdaWaarde' };
    
    return null;
  };

  // Genereer antwoord op basis van kennis
  const generateKnowledgeResponse = (topic) => {
    if (!topic) return null;
    
    const { category, item } = topic;
    const info = knowledgeBase[category]?.[item];
    
    if (!info) return null;
    
    // KORTERE versie - alleen herkenning en basis info
    let response = `**${item}**\n\n`;
    
    if (info.herkenning) {
      response += `👁️ **Herkennen:** ${info.herkenning}\n`;
    }
    
    if (info.kenmerken) {
      response += `✓ **Kenmerken:** ${info.kenmerken}\n`;
    }
    
    // Alleen voor R-waarde en U-waarde: minimale uitleg
    if (category === 'waardes' && item === 'rWaarde') {
      response = `📏 **R-waarde**\n\n${info.uitleg}\n\n`;
      response += `**Minimale normen:**\n`;
      response += `• Vloer: R≥2.5\n`;
      response += `• Muren: R≥2.5\n`;
      response += `• Dak: R≥4.0\n`;
    }
    
    if (category === 'waardes' && item === 'uWaarde') {
      response = `📏 **U-waarde**\n\n${info.uitleg}\n\n`;
      response += `**Voorbeelden:**\n`;
      response += `• Enkel glas: U=5.0\n`;
      response += `• HR++: U=1.2\n`;
      response += `• Triple: U=0.6\n`;
    }
    
    return response;
  };

  // Intelligente response generator
  const generateResponse = (userInput) => {
    const text = userInput.toLowerCase();

    // Detecteer onderwerp en genereer uitgebreide response
    const topic = detectTopic(text);
    if (topic) {
      const knowledgeResponse = generateKnowledgeResponse(topic);
      if (knowledgeResponse) return knowledgeResponse;
    }

    // SPOUWMUUR SPECIFIEKE VRAGEN
    if (/spouw.*ge[ïi]soleerd|isolatie.*spouw|spouw.*vol/i.test(text)) {
      return `🏠 **Spouwmuurisolatie checken:**

1. **Boor-methode:** Boor voorzichtig een klein gaatje (4-6mm) in een voeg tussen de stenen. Steek een stuk stijve draad of lange boor in het gat. Voel je weerstand/vulling? Dan is de spouw geïsoleerd.

2. **Visuele check:** Kijk naar je buitenmuur bij de fundering of raam. Zie je boorgaten (oude vulpunten)? Dan is er waarschijnlijk al spouwmuurisolatie aangebracht.

3. **Check bouwaanvraag/documenten:** Soms staat het in papieren van vorige eigenaar.

4. **Energielabel:** Als je een oud energielabel hebt, staat daar de isolatie-status.

⚠️ **Let op:** Lege spouw = GROOT besparingspotentieel! Spouwmuurisolatie kost €15-25/m² en bespaart tot €300/jaar.`;
    }

    // GLASTYPE HERKENNING
    if (/glas.*herkennen|glas.*type|welk glas|glas.*check/i.test(text)) {
      return `🔍 **Glastype herkennen:**

**Methode 1 - Zaklamp test:**
• Schijn in het donker met een zaklamp op het glas
• 1 reflectie = enkel glas
• 2 reflecties = dubbel glas
• 3 reflecties = triple glas
• Coating zichtbaar = HR-glas (licht blauw/groen tint in reflectie)

**Methode 2 - Spacer check:**
• Kijk naar de aluminium strip tussen de glasplaten
• Staat daar "HR", "HR+", "HR++" of "4S"? Dan is het HR-glas
• Geen label? Waarschijnlijk gewoon dubbel glas (jaren '80-'90)

**Methode 3 - Handtest:**
• Bij kou: hand tegen glas
• Enkel glas = ijskoud
• Dubbel glas = koud
• HR++ = lauw/koel
• Triple = nauwelijks koud

**Methode 4 - Bouwjaar ramen:**
• Voor 1980: vaak enkel glas
• 1980-2000: dubbel glas
• 2000-2015: HR+ of HR++
• Na 2015: HR++ of triple

💡 **Tip:** Maak een foto van de spacer (strip tussen glas) en zoek de code online op!`;
    }

    // R-WAARDE BEREKENING
    if (/r.?waarde.*berekenen|hoe bereken.*r|r.*formule/i.test(text)) {
      return `📐 **R-waarde berekenen:**

**Formule:** R = dikte (in meters) / λ-waarde

**Voorbeeld 1:**
10 cm PIR-isolatie (λ = 0.025)
R = 0.10 / 0.025 = **R 4.0**

**Voorbeeld 2:**
15 cm glaswol (λ = 0.035)
R = 0.15 / 0.035 = **R 4.3**

**Voorbeeld 3:**
8 cm EPS (λ = 0.032)
R = 0.08 / 0.032 = **R 2.5**

**Meerdere lagen?** Tel R-waardes op!
Bijv: 5cm PIR (R=2.0) + 10cm glaswol (R=2.9) = **R 4.9 totaal**

**Lambda-waardes (λ) veelvoorkomend:**
• PIR/PUR: 0.022 - 0.028
• Glaswol/Steenwol: 0.032 - 0.040
• EPS (piepschuim): 0.030 - 0.038
• XPS: 0.028 - 0.036

💡 **Vuistregel:** Hoe lager de λ, hoe beter het materiaal isoleert!`;
    }

    // ENERGIELABEL UITLEG
    if (/energielabel|energie.*label|wat betekent.*label/i.test(text)) {
      return `📊 **Energielabel Uitleg:**

**Labels:** A++++ (beste) tot G (slechtste)

**Punten systeem:**
Deze app berekent een schatting op basis van:
• **Vloer isolatie** (max 3 punten)
• **Muren isolatie** (max 4 punten)
• **Dak isolatie** (max 4 punten)
• **Glas type** (max 4 punten)
• **Installaties** (max 6 punten)

**Totaal:** max 21 punten

**Label indicatie:**
• 18-21 punten: A++++ tot A++
• 15-17 punten: A+ tot A
• 12-14 punten: B tot C
• 9-11 punten: D tot E
• 6-8 punten: F
• 0-5 punten: G

⚠️ **Let op:** Dit is een schatting! Officieel energielabel vereist een gecertificeerde adviseur die ook kijkt naar luchtdichtheid, warmtebruggen, klimaat, oppervlaktes en verwarming.

💰 **Impact:** Elke stap beter = 10-15% lagere energierekening!`;
    }

    // BESPARINGEN
    if (/besparing|bespaar|hoeveel.*kosten|terugverdien/i.test(text)) {
      return `💰 **Geschatte besparingen per maatregel:**

**Isolatie:**
• Vloerisolatie (R=3.5): €150-250/jaar
• Spouwmuurisolatie: €200-350/jaar
• Dakisolatie (R=6.0): €300-500/jaar
• HR++ glas (ipv enkel): €250-400/jaar

**Installaties:**
• HR-ketel (ipv oud): €200-400/jaar
• Warmtepomp: €400-800/jaar
• WTW-ventilatie: €150-300/jaar
• Zonnepanelen (10 stuks): €800-1200/jaar

**Terugverdientijd:**
• Spouwmuurisolatie: 5-8 jaar
• Dakisolatie: 8-12 jaar
• Vloerisolatie: 10-15 jaar
• HR++ glas: 15-25 jaar
• Warmtepomp: 10-15 jaar
• Zonnepanelen: 7-10 jaar

💡 **Tip:** Subsidies kunnen terugverdientijd fors verkorten! Check: ISDE (warmtepompen), SDE++ (zonnepanelen), en gemeentelijke regelingen.

🎯 **Prioriteit:** Begin met isolatie (spouw + dak), daarna HR-ketel/warmtepomp, dan zonnepanelen.`;
    }

    // SUBSIDIES
    if (/subsidie|regeling|financiering|isde/i.test(text)) {
      return `🎁 **Subsidies voor verduurzaming:**

**ISDE (Investeringssubsidie Duurzame Energie):**
• Warmtepomp: €2000-3000
• Zonneboiler: €400-700
• Biomassaketel: €1500-2500
• Check: www.rvo.nl/isde

**SDE++ (Stimulering Duurzame Energieproductie):**
• Voor bedrijven/grote installaties
• Zonnepanelen, windenergie

**Gemeentelijke regelingen:**
• Veel gemeenten hebben eigen subsidies
• Duurzaamheidslening (0% rente)
• Check je gemeentewebsite: zoek "energiesubsidie"

**SEEH (Subsidieregeling Energiebesparing Eigen Huis):**
• Voor isolatiemaatregelen
• Tot €8000 subsidie
• Inkomensafhankelijk
• Check: www.energiebespaarlening.nl

**Energie-investerings aftrek (EIA):**
• Voor ondernemers
• 45% belastingaftrek

💡 **Tip:** Check ook www.verbeterjehuis.nl voor actuele subsidies en regelingen!`;
    }

    // VLOERISOLATIE
    if (/vloer.*isoleren|vloer.*isolatie|onder.*vloer/i.test(text)) {
      return `🏗️ **Vloerisolatie opties:**

**Kruipruimte aanwezig?**
1. **Onderzijde isoleren (beste):** 
   - PIR platen (10-14cm) tegen onderkant vloer
   - R-waarde: 4.0-6.0
   - Kosten: €25-40/m²
   - Vloer blijft begaanbaar

2. **Bodemisolatie:**
   - Isolatie op de grond van kruipruimte
   - Goedkoper: €15-25/m²
   - R-waarde: 2.5-4.0

**Geen kruipruimte (beton op zand)?**
1. **Bovenzijde isoleren:**
   - PIR/EPS platen (5-10cm) op vloer
   - Nieuwe afwerkvloer erop
   - R-waarde: 2.0-4.0
   - ⚠️ Vloer komt hoger! Check deuren/trappen

**Materialen:**
• PIR: Beste isolatie, dun (λ=0.023)
• EPS: Goedkoper, iets dikker (λ=0.032)
• XPS: Vochtbestendig (λ=0.028)

**Normen:**
• Minimum: R=2.5
• Goed: R=3.5-4.5
• Optimaal: R≥5.0

💡 **Tip:** Combineer met dampremmende folie tegen vocht!`;
    }

    // DAKISOLATIE
    if (/dak.*isoleren|dak.*isolatie|zolder/i.test(text)) {
      return `🏠 **Dakisolatie opties:**

**1. Zoldervloer isoleren (goedkoopst):**
• Glaswol/steenwol (20-30cm) op zoldervloer
• R-waarde: R=5.0-7.0
• Kosten: €15-25/m²
• Zolder wordt niet warm meer

**2. Tussen de spanten:**
• Glaswol/steenwol tussen dakbalken
• PIR platen mogelijk (dunner, betere isolatie)
• R-waarde: R=4.0-6.0
• Kosten: €30-50/m²
• Zolder wordt wel warm (woonruimte)

**3. Op de spanten:**
• PIR platen boven de dakbalken
• Nieuwe dakbedekking nodig
• R-waarde: R=6.0-8.0
• Kosten: €60-100/m² (incl. nieuwe pannen)
• Beste oplossing, geen koudebruggen

**Materialen:**
• Glaswol: €5-10/m² (maar dikke laag nodig)
• Steenwol: €8-15/m² (brandwerend)
• PIR: €20-35/m² (dun, beste isolatie)

**Normen:**
• Minimum: R=4.0
• Goed: R=6.0
• Optimaal: R≥7.0

💡 **Tip:** Plat dak? Minimaal R=4.5, liefst R=6.0+ met PIR platen!`;
    }

    // SPOUWMUURISOLATIE
    if (/spouw.*isoleren|spouw.*vullen/i.test(text)) {
      return `🧱 **Spouwmuurisolatie:**

**Methodes:**
1. **Inblazen (meest gebruikelijk):**
   - Parels (EPS), vlokken (steenwol), of schuim (PUR)
   - Gaatjes boren → vullen → dichtmaken
   - Kosten: €15-25/m²
   - R-waarde: 2.0-3.0
   - Snelheid: hele woning in 1 dag

2. **Spuitschuim (PUR):**
   - Vloeibaar schuim dat uithardt
   - Vult alle kieren perfect
   - Kosten: €25-35/m²
   - R-waarde: 2.5-3.5

**Geschikt?**
✅ Spouw minimaal 5cm
✅ Buitenmuur in goede staat (geen scheuren)
✅ Binnenspouwblad droog
❌ Zeer vochtige muren (eerst laten drogen)

**Materialen:**
• EPS parels: Vochtbestendig, goedkoop
• Steenwol vlokken: Brandwerend, ademend
• PUR schuim: Beste isolatie, vult alles

**Opbrengst:**
• R-waarde: 2.0-3.5
• Besparing: €200-350/jaar
• Terugverdientijd: 5-8 jaar

💡 **Let op:** Laat altijd doen door erkend bedrijf (KOMO-certificaat)!`;
    }

    // WARMTEPOMP ADVIES
    if (/warmtepomp.*soort|warmtepomp.*kiezen|warmtepomp.*type/i.test(text)) {
      return `🔥 **Warmtepomp kiezen:**

**Typen:**

**1. Lucht-water warmtepomp (meest gekozen):**
• Haalt warmte uit buitenlucht
• Verwarmt water voor CV en kraan
• SCOP: 3.5-4.5 (350-450% rendement)
• Kosten: €8.000-15.000
• ✅ Geen tuin/boren nodig
• ⚠️ Minder efficiënt bij strenge vorst

**2. Bodem-water warmtepomp:**
• Haalt warmte uit de grond (altijd 10-12°C)
• SCOP: 4.5-5.5
• Kosten: €15.000-25.000 (incl. boren)
• ✅ Zeer efficiënt, ook in winter
• ⚠️ Boorvergunning nodig, tuin nodig

**3. Hybrid warmtepomp:**
• Combinatie warmtepomp + HR-ketel
• Ketel helpt bij echt koude dagen
• Kosten: €5.000-8.000
• ✅ Goed voor slecht geïsoleerde woningen

**4. Lucht-lucht warmtepomp (airco):**
• Verwarmt/koelt lucht direct
• Geen CV-radiatoren nodig
• Kosten: €2.000-5.000
• ⚠️ Geen warm tapwater

**Geschikt voor jouw huis?**
✅ Goede isolatie (minimaal R=2.5 overal)
✅ Lage temperatuur verwarming (vloerverwarming of grote radiatoren)
✅ Goedkeuring buren (geluid buitenunit)

💡 **Subsidie:** ISDE subsidie €2000-3000!`;
    }

    // VENTILATIE TYPES
    if (/ventilatie.*type|ventilatie.*soort|wtw.*verschil/i.test(text)) {
      return `💨 **Ventilatie systemen:**

**1. Natuurlijke ventilatie:**
• Roosters in ramen/muur
• Werkt op trek (wind + temperatuurverschil)
• Kosten: €200-500
• ❌ Geen regeling, warmteverlies

**2. Mechanische afzuigventilatie:**
• Afzuiging in keuken/badkamer/toilet
• Toevoer via roosters in ramen
• Kosten: €1.500-3.000
• ✅ Betere regeling
• ⚠️ Nog steeds warmteverlies

**3. Balanced ventilatie:**
• Mechanische toe- én afvoer
• Beide hebben ventilator
• Kosten: €3.000-5.000
• ✅ Goede regeling, filters
• ⚠️ Nog steeds warmteverlies

**4. WTW (Warmte Terug Winning):**
• Balanced + warmtewisselaar
• Hergebruikt 85-95% van warmte!
• Kosten: €5.000-10.000
• ✅ Minimaal warmteverlies
• ✅ Besparing: €150-300/jaar
• ⚠️ Filters om de 6 mnd vervangen

**Welke kiezen?**
• Nieuwbouw/renovatie: **WTW**
• Bestaande bouw: **Mechanische afzuig** of **Balanced**
• Laag budget: **Mechanische afzuig**

💡 **Tip:** WTW loont bij goed geïsoleerde woningen!`;
    }

    // ZONNEPANELEN ADVIES
    if (/zonnepanelen.*hoeveel|zonnepanelen.*aantal|zonnepanelen.*berekenen/i.test(text)) {
      return `☀️ **Zonnepanelen berekenen:**

**Hoeveel heb je nodig?**

**Gemiddeld verbruik:**
• 1-2 personen: 2.500 kWh/jaar → 6-8 panelen
• 3-4 personen: 3.500 kWh/jaar → 9-11 panelen
• 5+ personen: 4.500+ kWh/jaar → 12-15 panelen

**Modern paneel:** ~400Wp = ~350 kWh/jaar opbrengst

**Oriëntatie impact:**
• Zuid: 100% opbrengst ✅
• Zuid-West/Zuid-Oost: 95% opbrengst ✅
• West/Oost: 80% opbrengst ⚠️
• Noord: 60% opbrengst ❌ (niet aangeraden)

**Dakvlak:**
• 1 paneel = ca. 1.7m² (1.7m x 1.0m)
• 10 panelen = 17m² dakoppervlak
• Helling 25-45° = optimaal

**Kosten & Opbrengst:**
• 10 panelen: €5.000-7.000 (incl. installatie)
• Opbrengst: 3.500 kWh/jaar
• Besparing: €1.000-1.200/jaar (€0.30/kWh)
• Terugverdientijd: 6-8 jaar
• Levensduur: 25-30 jaar

**Met salderen (tot 2027):**
• Zelf opgewekte energie verrekenen met verbruik
• Ideaal: productie = verbruik

💡 **Tip:** Batterij toevoegen kost €4.000-8.000, bespaart nog eens 30% extra!`;
    }

    // STANDAARD ANTWOORDEN VOOR EENVOUDIGE VRAGEN
    if (/hallo|hey|hi|goedemorgen|goedemiddag|goedenavond/i.test(text)) {
      return "Hoi! Waar kan ik je mee helpen? Stel gerust al je vragen over isolatiematerialen, glastypes, installaties of energielabels! 😊";
    }

    if (/bedankt|thanks|dankjewel|dank je/i.test(text)) {
      return "Graag gedaan! Succes met het verduurzamen van je woning! Als je nog vragen hebt, vraag gerust. 🌱";
    }

    // INTELLIGENTE VRAAG HERKENNING - probeer te begrijpen wat de gebruiker wil weten
    
    // Zoek naar sleutelwoorden in de vraag
    const keywords = {
      isolatie: /isolatie|isoleren|isoleer|warmte.*vast|warmte.*binnen/i,
      glas: /glas|ruit|raam|beglazing/i,
      muur: /muur|muren|gevel|wand|spouw/i,
      vloer: /vloer|vloeren|onder|kruipruimte/i,
      dak: /dak|zolder|kap/i,
      warmtepomp: /warmtepomp|wp|heat.*pump/i,
      cv: /cv|ketel|verwarming|boiler/i,
      ventilatie: /ventilatie|ventileren|wtw|lucht/i,
      zonnepanelen: /zonne.*panelen|panelen|solar|pv/i,
      label: /label|energielabel|a\+\+|klasse/i,
      besparing: /bespaar|besparing|kosten|geld|terugverdien/i,
      subsidie: /subsidie|regeling|financier|steun|isde/i
    };

    // Check welke onderwerpen in de vraag voorkomen
    const matchedTopics = [];
    for (const [topic, pattern] of Object.entries(keywords)) {
      if (pattern.test(text)) {
        matchedTopics.push(topic);
      }
    }

    // Geef specifiek antwoord op basis van gevonden onderwerpen
    if (matchedTopics.includes('besparing')) {
      // Antwoord over besparingen
      if (matchedTopics.includes('glas')) {
        return "💰 **Besparing met beter glas:**\n\nHR++ glas i.p.v. enkel glas: **€250-400/jaar**\nTriple glas i.p.v. enkel glas: **€350-500/jaar**\n\nBij gemiddelde woning met 20m² glas en gasverbruik 1500m³/jaar.";
      }
      if (matchedTopics.includes('isolatie')) {
        return "💰 **Besparingen per isolatiemaatregel:**\n\n• Vloerisolatie (R=3.5): €150-250/jaar\n• Spouwmuurisolatie: €200-350/jaar\n• Dakisolatie (R=6): €300-500/jaar\n\n🎯 **Combinatie** van alle drie: €600-1000/jaar besparing!";
      }
      // Algemene besparingen
      return generateKnowledgeResponse(detectTopic('besparing'));
    }

    if (matchedTopics.includes('subsidie')) {
      return generateKnowledgeResponse(detectTopic('subsidie'));
    }

    // Als glas wordt genoemd
    if (matchedTopics.includes('glas')) {
      if (/herken|weet.*niet|welk|check|controleer/i.test(text)) {
        return generateKnowledgeResponse(detectTopic('glas herkennen'));
      }
      if (/hr\+\+/i.test(text)) {
        return generateKnowledgeResponse(detectTopic('hr++ glas'));
      }
      if (/u.?waarde/i.test(text)) {
        return generateKnowledgeResponse(detectTopic('u waarde'));
      }
      return "🪟 **Over glas en ramen:**\n\nIk kan je helpen met:\n• Glastype herkennen (enkel, dubbel, HR++, triple)\n• U-waarde uitleg\n• Besparingen\n• Wanneer vervangen\n\nWat wil je precies weten?";
    }

    // Als isolatie wordt genoemd
    if (matchedTopics.includes('isolatie')) {
      if (matchedTopics.includes('vloer')) {
        return generateKnowledgeResponse(detectTopic('vloer isoleren'));
      }
      if (matchedTopics.includes('dak')) {
        return generateKnowledgeResponse(detectTopic('dak isoleren'));
      }
      if (matchedTopics.includes('muur')) {
        return generateKnowledgeResponse(detectTopic('spouw isoleren'));
      }
      if (/materiaal|soort|type|verschil/i.test(text)) {
        return "📦 **Isolatiematerialen:**\n\nVeelgebruikt:\n• **Glaswol** - Geel/roze, goedkoop (€5-10/m²)\n• **Steenwol** - Grijs, brandwerend (€8-15/m²)\n• **PIR** - Goud/zilver platen, beste isolatie (€20-35/m²)\n• **EPS** - Piepschuim, licht (€10-20/m²)\n\nWil je meer info over een specifiek materiaal?";
      }
      return "🏠 **Over isolatie:**\n\nIk kan je helpen met:\n• Vloer isoleren\n• Muren/spouwmuur isoleren\n• Dak/zolder isoleren\n• Materialen kiezen (glaswol, PIR, steenwol, etc.)\n• R-waardes en normen\n\nWaar wil je meer over weten?";
    }

    // Als warmtepomp wordt genoemd
    if (matchedTopics.includes('warmtepomp')) {
      if (/geschikt|kan.*hebben|mag|mogelijk/i.test(text)) {
        return "✅ **Is een warmtepomp geschikt voor jou?**\n\nVoorwaarden:\n• Goede isolatie (R≥2.5 overal)\n• Lage temperatuur verwarming (vloerverwarming of grote radiatoren)\n• Buitenruimte voor unit\n\nCheck ook:\n• Subsidie ISDE: €2000-3000\n• Besparing: €400-800/jaar\n• Types: lucht-water (meest gekozen), bodem-water, hybrid\n\nWil je meer info over een specifiek type?";
      }
      return generateKnowledgeResponse(detectTopic('warmtepomp kiezen'));
    }

    // FALLBACK - Als we het onderwerp niet begrijpen
    return `Ik begrijp je vraag nog niet helemaal. Ik kan je helpen met:

📚 **Materialen herkennen:**
• Isolatiematerialen (glaswol, steenwol, PIR, EPS, XPS, etc.)
• Glastypes (enkel, dubbel, HR+, HR++, triple)
• Muurtypes (spouwmuur, massief, prefab)

🔧 **Installaties:**
• CV-ketels, warmtepompen, ventilatiesystemen
• Zonnepanelen, zonneboilers
• WTW, airconditioning

📊 **Energielabel:**
• Wat is een energielabel?
• Hoe wordt het berekend?
• Welke besparingen zijn mogelijk?

💡 **Advies:**
• Wat moet ik eerst isoleren?
• Hoeveel kan ik besparen?
• Welke subsidies zijn er?

Stel gerust een specifieke vraag! Bijvoorbeeld: "Hoe herken ik HR++ glas?" of "Wat is het verschil tussen PIR en EPS?" of "Hoeveel bespaar ik met dakisolatie?"`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Voeg gebruikersbericht toe
    const userMessage = {
      id: messages.length + 1,
      type: 'user',
      text: input
    };

    // Genereer intelligente response
    const responseText = generateResponse(input);

    // Voeg bot response toe
    const botMessage = {
      id: messages.length + 2,
      type: 'bot',
      text: responseText
    };

    setMessages([...messages, userMessage, botMessage]);
    setInput('');
  };

  // Snelkoppelingen per pagina
  const getQuickQuestions = () => {
    const questionsByStep = {
      'vloer': [
        'Hoe check ik vloerisolatie?',
        'Wat is een goede R-waarde voor vloer?',
        'Hoe meet ik de dikte van isolatie?',
        'Is mijn kruipruimte geïsoleerd?'
      ],
      'muren': [
        'Hoe herken ik een spouwmuur?',
        'Wat is spouwmuurisolatie?',
        'Hoe check ik of muren geïsoleerd zijn?',
        'Verschil tussen binnen- en buitenisolatie?'
      ],
      'dak': [
        'Hoe check ik dakisolatie?',
        'Wat is een goede R-waarde voor dak?',
        'Verschil tussen glaswol en steenwol?',
        'Hoe dik moet dakisolatie zijn?'
      ],
      'ramen': [
        'Ik weet niet wat voor glas ik heb',
        'Wat is HR++ glas?',
        'Hoe herken ik dubbel glas?',
        'Wat betekent U-waarde bij glas?'
      ],
      'installaties': [
        'Hoe herken ik een HR-ketel?',
        'Wat is het verschil tussen airco en warmtepomp?',
        'Hoe weet ik of ik WTW-ventilatie heb?',
        'Hoe check ik mijn zonnepanelen?'
      ]
    };
    
    return questionsByStep[currentStep] || [
      'Hoe check ik mijn isolatie?',
      'Ik weet niet wat voor glas ik heb',
      'Hoe herken ik een HR-ketel?',
      'Wat is een goede R-waarde?'
    ];
  };

  const quickQuestions = getQuickQuestions();

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-md">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-primary-600 rounded-t-lg">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mr-3">
            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-white">LabelLizzy</h3>
            <p className="text-xs text-primary-100">
              {currentStep ? `Hulp bij ${currentStep}` : 'Je verduurzamingsassistent'}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ maxHeight: 'calc(100vh - 400px)' }}>
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                message.type === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <p className="text-sm">{message.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Snelkoppelingen */}
      {messages.length <= 3 && (
        <div className="px-4 pb-3">
          <p className="text-xs text-gray-500 mb-2">
            {currentStep ? `Veelgestelde vragen over ${currentStep}:` : 'Veelgestelde vragen:'}
          </p>
          <div className="grid grid-cols-1 gap-2">
            {quickQuestions.map((question, idx) => (
              <button
                key={idx}
                onClick={() => setInput(question)}
                className="text-left text-xs px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded border border-gray-200 transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Stel een vraag..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatBot;

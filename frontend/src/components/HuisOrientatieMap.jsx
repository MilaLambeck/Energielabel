import React, { useState, useEffect } from 'react';

const HuisOrientatieMap = ({ adres, onOrientatieSet }) => {
  const [coordinates, setCoordinates] = useState(null);
  const [selectedOrientatie, setSelectedOrientatie] = useState(null);
  const [loading, setLoading] = useState(true);

  const orientaties = [
    { value: 'Noord', label: 'N', angle: 0, icon: '⬆️' },
    { value: 'Noordoost', label: 'NO', angle: 45, icon: '↗️' },
    { value: 'Oost', label: 'O', angle: 90, icon: '➡️' },
    { value: 'Zuidoost', label: 'ZO', angle: 135, icon: '↘️' },
    { value: 'Zuid', label: 'Z', angle: 180, icon: '⬇️' },
    { value: 'Zuidwest', label: 'ZW', angle: 225, icon: '↙️' },
    { value: 'West', label: 'W', angle: 270, icon: '⬅️' },
    { value: 'Noordwest', label: 'NW', angle: 315, icon: '↖️' }
  ];

  useEffect(() => {
    fetchCoordinates();
  }, [adres]);

  const fetchCoordinates = async () => {
    if (!adres) return;

    setLoading(true);
    try {
      const response = await fetch(
        `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(adres)}&fq=type:adres&rows=1`
      );
      const data = await response.json();
      
      if (data.response?.docs?.[0]?.centroide_ll) {
        const [lat, lon] = data.response.docs[0].centroide_ll.split(',').map(parseFloat);
        setCoordinates({ lat, lon });
      }
    } catch (error) {
      console.error('Error fetching coordinates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrientatieSelect = (orientatie) => {
    setSelectedOrientatie(orientatie);
    if (onOrientatieSet) {
      onOrientatieSet(orientatie.value);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Adres ophalen...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border-2 border-primary-300 overflow-hidden">
      {/* Header */}
      <div className="bg-primary-600 text-white p-4">
        <h3 className="font-bold text-lg flex items-center">
          🗺️ Bepaal de oriëntatie van je voorgevel
        </h3>
        <p className="text-sm text-primary-100 mt-1">
          {adres}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 p-6">
        {/* Kaart sectie */}
        <div>
          <div className="bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-300" style={{ height: '400px' }}>
            {coordinates ? (
              <iframe
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${coordinates.lon - 0.002},${coordinates.lat - 0.002},${coordinates.lon + 0.002},${coordinates.lat + 0.002}&layer=mapnik&marker=${coordinates.lat},${coordinates.lon}`}
                style={{ border: 0 }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p>Locatie niet beschikbaar</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>💡 Tip:</strong> Gebruik de kaart en je kennis van de straat om te bepalen 
              welke kant je voordeur op wijst. Kijk naar bekende oriëntatiepunten.
            </p>
          </div>
        </div>

        {/* Windroos sectie */}
        <div>
          <div className="relative" style={{ width: '100%', paddingBottom: '100%' }}>
            {/* Windroos cirkel */}
            <div className="absolute inset-0 flex items-center justify-center">
              <svg viewBox="0 0 400 400" className="w-full h-full">
                {/* Achtergrond cirkel */}
                <circle cx="200" cy="200" r="180" fill="#f3f4f6" stroke="#d1d5db" strokeWidth="2"/>
                
                {/* Hoofdrichtingen lijnen */}
                <line x1="200" y1="20" x2="200" y2="380" stroke="#9ca3af" strokeWidth="1" strokeDasharray="5,5"/>
                <line x1="20" y1="200" x2="380" y2="200" stroke="#9ca3af" strokeWidth="1" strokeDasharray="5,5"/>
                
                {/* Tussenrichtingen lijnen */}
                <line x1="73" y1="73" x2="327" y2="327" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="3,3"/>
                <line x1="327" y1="73" x2="73" y2="327" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="3,3"/>

                {/* Centrum punt (huis) */}
                <circle cx="200" cy="200" r="40" fill="#3b82f6" stroke="#1e40af" strokeWidth="3"/>
                <text x="200" y="210" textAnchor="middle" fill="white" fontSize="32">🏠</text>
              </svg>

              {/* Knoppen voor orientaties */}
              {orientaties.map((orientatie) => {
                const angle = orientatie.angle;
                const radian = (angle - 90) * (Math.PI / 180);
                const distance = 140;
                const x = 200 + distance * Math.cos(radian);
                const y = 200 + distance * Math.sin(radian);

                return (
                  <button
                    key={orientatie.value}
                    onClick={() => handleOrientatieSelect(orientatie)}
                    className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all ${
                      selectedOrientatie?.value === orientatie.value
                        ? 'bg-accent-500 text-white scale-110 shadow-lg'
                        : 'bg-white text-gray-700 hover:bg-primary-100 hover:scale-105'
                    } border-2 ${
                      selectedOrientatie?.value === orientatie.value
                        ? 'border-accent-700'
                        : 'border-gray-300'
                    } rounded-full w-16 h-16 flex flex-col items-center justify-center font-bold text-xs`}
                    style={{
                      left: `${(x / 400) * 100}%`,
                      top: `${(y / 400) * 100}%`
                    }}
                  >
                    <span className="text-2xl mb-1">{orientatie.icon}</span>
                    <span>{orientatie.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedOrientatie && (
            <div className="mt-6 p-4 bg-accent-50 border-2 border-accent-500 rounded-lg animate-fadeIn">
              <p className="text-accent-900 font-semibold text-center">
                ✓ Voorgevel wijst naar het {selectedOrientatie.icon} {selectedOrientatie.label} ({selectedOrientatie.value})
              </p>
            </div>
          )}

          <div className="mt-4 space-y-2">
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>🔆 Zonnetip:</strong> In Nederland staat de zon op het zuiden. 
                Als je voordeur veel zon krijgt, wijst deze waarschijnlijk zuidwaarts.
              </p>
            </div>
          </div>
        </div>
      </div>

      {!selectedOrientatie && (
        <div className="px-6 pb-6">
          <div className="p-4 bg-amber-50 border border-amber-300 rounded-lg text-center">
            <p className="text-amber-800 font-semibold">
              👆 Klik op een windrichting om de oriëntatie van je voorgevel te selecteren
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HuisOrientatieMap;

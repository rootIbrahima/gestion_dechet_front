import React, { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix pour les icônes Leaflet avec React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Composant pour gérer les clics sur la carte
function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng
      });
    },
  });

  return position ? (
    <Marker position={[position.latitude, position.longitude]} />
  ) : null;
}

const LocationPicker = ({ location, setLocation, onGetCurrentLocation, loading }) => {
  const [mapCenter, setMapCenter] = useState([48.8566, 2.3522]); // Paris par défaut

  useEffect(() => {
    if (location) {
      setMapCenter([location.latitude, location.longitude]);
    }
  }, [location]);

  const handleAddressLookup = useCallback(async () => {
    if (!location) return;

    try {
      // Reverse geocoding avec Nominatim (OpenStreetMap)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.latitude}&lon=${location.longitude}`
      );
      const data = await response.json();

      if (data.display_name) {
        setLocation({
          ...location,
          address: data.display_name
        });
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'adresse:', error);
    }
  }, [location, setLocation]);

  useEffect(() => {
    if (location && !location.address) {
      handleAddressLookup();
    }
  }, [location]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Localisation du signalement
        </label>
        <button
          type="button"
          onClick={onGetCurrentLocation}
          disabled={loading}
          className="flex items-center gap-2 text-sm text-green-600 hover:text-green-700 font-medium disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          {loading ? 'Localisation...' : 'Ma position actuelle'}
        </button>
      </div>

      {location && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
          <div className="flex items-start gap-2">
            <svg
              className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <div className="flex-1">
              <p className="text-blue-900 font-medium mb-1">Position sélectionnée</p>
              <p className="text-blue-700">
                {location.address || `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`}
              </p>
              {location.accuracy && (
                <p className="text-blue-600 text-xs mt-1">
                  Précision: ±{Math.round(location.accuracy)}m
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-lg overflow-hidden border border-gray-300 h-64">
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={location} setPosition={setLocation} />
        </MapContainer>
      </div>

      <p className="text-xs text-gray-500 text-center">
        Cliquez sur la carte pour ajuster la position ou utilisez le bouton pour votre position actuelle
      </p>
    </div>
  );
};

export default LocationPicker;

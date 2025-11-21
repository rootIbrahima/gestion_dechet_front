import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import L from 'leaflet';
import api from '../../services/api';
import StatusBadge from '../../components/Reports/StatusBadge';

// Fix icônes Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const TYPE_LABELS = {
  illegal_dumping: 'Dépôt sauvage',
  full_bin: 'Poubelle pleine',
  broken_bin: 'Poubelle cassée',
  other: 'Autre'
};

const SEVERITY_LABELS = {
  low: 'Faible',
  medium: 'Moyen',
  high: 'Élevé',
  critical: 'Critique'
};

const ReportDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(0);

  // S'assurer que photos est toujours un tableau - Parser si c'est une string JSON
  const photos = report && report.photos
    ? (typeof report.photos === 'string'
        ? JSON.parse(report.photos)
        : Array.isArray(report.photos)
          ? report.photos
          : [report.photos])
    : [];

  // S'assurer que wasteCategories est toujours un tableau
  const wasteCategories = report && Array.isArray(report.wasteCategories)
    ? report.wasteCategories
    : (report && report.wasteCategories ? [report.wasteCategories] : []);

  useEffect(() => {
    loadReport();
  }, [id]);

  const loadReport = async () => {
    try {
      const response = await api.get(`/reports/${id}`);

      if (response.data.success) {
        setReport(response.data.data.report);
      }
    } catch (err) {
      console.error('Erreur chargement signalement:', err);
      setError(err.response?.data?.message || 'Signalement non trouvé');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    try {
      return format(new Date(date), 'dd MMMM yyyy à HH:mm', { locale: fr });
    } catch {
      return 'Date invalide';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md w-full text-center">
          <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Signalement introuvable</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/reports')}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate('/reports')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour à la liste
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {TYPE_LABELS[report.type]}
              </h1>
              <p className="text-gray-600 mt-1">
                Créé le {formatDate(report.createdAt)}
              </p>
            </div>
            <StatusBadge status={report.status} />
          </div>
        </div>
      </div>

      {/* Contenu */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Photos */}
            {photos && photos.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                {/* Photo principale */}
                <div className="h-96 bg-gray-200 flex items-center justify-center relative">
                  <img
                    src={`http://localhost:3000${photos[selectedPhoto]}`}
                    alt={`Photo ${selectedPhoto + 1}`}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.querySelector('.fallback-text').classList.remove('hidden');
                    }}
                  />
                  <div className="fallback-text hidden text-gray-400 text-center">
                    <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p>Image non disponible</p>
                  </div>
                </div>

                {/* Miniatures */}
                {photos.length > 1 && (
                  <div className="p-4 bg-gray-50 flex gap-2 overflow-x-auto">
                    {photos.map((photo, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedPhoto(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                          selectedPhoto === index
                            ? 'border-green-500'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <img
                          src={`http://localhost:3000${photo}`}
                          alt={`Miniature ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
              {report.description ? (
                <p className="text-gray-700 whitespace-pre-wrap">{report.description}</p>
              ) : (
                <p className="text-gray-500 italic">Aucune description fournie</p>
              )}
            </div>

            {/* Carte de localisation */}
            {report.location && report.location.latitude && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Localisation</h2>
                </div>
                <div className="h-64">
                  <MapContainer
                    center={[report.location.latitude, report.location.longitude]}
                    zoom={15}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[report.location.latitude, report.location.longitude]} />
                  </MapContainer>
                </div>
                {report.location.address && (
                  <div className="p-4 bg-gray-50">
                    <p className="text-sm text-gray-700">{report.location.address}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Colonne latérale - Informations */}
          <div className="space-y-6">
            {/* Détails */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Détails</h2>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Type</p>
                  <p className="text-gray-900 font-medium">{TYPE_LABELS[report.type]}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-1">Gravité</p>
                  <p className="text-gray-900 font-medium">{SEVERITY_LABELS[report.severity]}</p>
                </div>

                {report.estimatedWasteVolume && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Volume estimé</p>
                    <p className="text-gray-900 font-medium">{report.estimatedWasteVolume} m³</p>
                  </div>
                )}

                {wasteCategories && wasteCategories.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Catégories de déchets</p>
                    <div className="flex flex-wrap gap-2">
                      {wasteCategories.map((category, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                        >
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions</h2>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    const coords = report.location;
                    window.open(`https://www.google.com/maps/dir/?api=1&destination=${coords.latitude},${coords.longitude}`, '_blank');
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  Itinéraire
                </button>

                <button
                  className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Partager
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;

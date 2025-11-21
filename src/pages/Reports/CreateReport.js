import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhotoUpload from '../../components/Reports/PhotoUpload';
import LocationPicker from '../../components/Reports/LocationPicker';
import useGeolocation from '../../hooks/useGeolocation';
import api from '../../services/api';

const REPORT_TYPES = [
  { value: 'illegal_dumping', label: 'Dépôt sauvage', icon: '🚯' },
  { value: 'full_bin', label: 'Poubelle pleine', icon: '🗑️' },
  { value: 'broken_bin', label: 'Poubelle cassée', icon: '🔧' },
  { value: 'other', label: 'Autre', icon: '📋' }
];

const SEVERITY_LEVELS = [
  { value: 'low', label: 'Faible', color: 'bg-green-100 text-green-800' },
  { value: 'medium', label: 'Moyen', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'high', label: 'Élevé', color: 'bg-orange-100 text-orange-800' },
  { value: 'critical', label: 'Critique', color: 'bg-red-100 text-red-800' }
];

const WASTE_CATEGORIES = [
  'Plastique', 'Verre', 'Papier/Carton', 'Métal',
  'Électronique', 'Organique', 'Textile', 'Encombrants', 'Autre'
];

const CreateReport = () => {
  const navigate = useNavigate();
  const { location, error: geoError, loading: geoLoading, getLocation } = useGeolocation();

  const [formData, setFormData] = useState({
    type: 'illegal_dumping',
    description: '',
    severity: 'medium',
    estimatedWasteVolume: '',
    wasteCategories: []
  });

  const [photos, setPhotos] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCategoryToggle = (category) => {
    setFormData(prev => ({
      ...prev,
      wasteCategories: prev.wasteCategories.includes(category)
        ? prev.wasteCategories.filter(c => c !== category)
        : [...prev.wasteCategories, category]
    }));
  };

  const handleGetCurrentLocation = () => {
    getLocation();
  };

  // Mettre à jour la location sélectionnée quand la géolocalisation réussit
  React.useEffect(() => {
    if (location) {
      setSelectedLocation(location);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!selectedLocation) {
      setError('Veuillez sélectionner une localisation');
      return;
    }

    if (photos.length === 0) {
      setError('Veuillez ajouter au moins une photo');
      return;
    }

    setLoading(true);

    try {
      // Préparer les données avec FormData pour l'upload des photos
      const submitData = new FormData();
      submitData.append('type', formData.type);
      submitData.append('description', formData.description);
      submitData.append('severity', formData.severity);
      submitData.append('location', JSON.stringify({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        address: selectedLocation.address || ''
      }));

      if (formData.estimatedWasteVolume) {
        submitData.append('estimatedWasteVolume', formData.estimatedWasteVolume);
      }

      if (formData.wasteCategories.length > 0) {
        submitData.append('wasteCategories', JSON.stringify(formData.wasteCategories));
      }

      // Ajouter les photos
      photos.forEach((photo, index) => {
        submitData.append('photos', photo.file);
      });

      const response = await api.post('/reports', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setSuccess('Signalement créé avec succès ! Vous avez gagné des éco-points 🎉');

        // Réinitialiser le formulaire
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (err) {
      console.error('Erreur création signalement:', err);
      setError(err.response?.data?.message || 'Erreur lors de la création du signalement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour au tableau de bord
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Nouveau signalement</h1>
          <p className="text-gray-600 mt-2">Signalez un dépôt sauvage ou un problème de gestion des déchets</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              {success}
            </div>
          )}

          {geoError && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
              {geoError}
            </div>
          )}

          {/* Type de signalement */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Type de problème *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {REPORT_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, type: type.value })}
                  className={`p-4 border-2 rounded-lg text-center transition ${
                    formData.type === type.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-3xl mb-2">{type.icon}</div>
                  <div className="text-sm font-medium text-gray-900">{type.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Décrivez le problème en détail..."
            />
          </div>

          {/* Niveau de gravité */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Niveau de gravité *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {SEVERITY_LEVELS.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, severity: level.value })}
                  className={`px-4 py-3 rounded-lg font-medium text-sm transition ${
                    formData.severity === level.value
                      ? level.color + ' ring-2 ring-offset-2 ring-green-500'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>

          {/* Volume estimé */}
          <div>
            <label htmlFor="estimatedWasteVolume" className="block text-sm font-medium text-gray-700 mb-2">
              Volume estimé des déchets (m³)
            </label>
            <input
              type="number"
              id="estimatedWasteVolume"
              name="estimatedWasteVolume"
              value={formData.estimatedWasteVolume}
              onChange={handleChange}
              min="0"
              step="0.1"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Ex: 1.5"
            />
          </div>

          {/* Catégories de déchets */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Catégories de déchets
            </label>
            <div className="flex flex-wrap gap-2">
              {WASTE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryToggle(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                    formData.wasteCategories.includes(category)
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Photos */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Photos du problème *
            </label>
            <PhotoUpload photos={photos} setPhotos={setPhotos} maxFiles={5} />
          </div>

          {/* Localisation */}
          <LocationPicker
            location={selectedLocation}
            setLocation={setSelectedLocation}
            onGetCurrentLocation={handleGetCurrentLocation}
            loading={geoLoading}
          />

          {/* Boutons */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Envoi en cours...' : 'Créer le signalement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateReport;

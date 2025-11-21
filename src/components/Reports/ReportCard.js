import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const TYPE_ICONS = {
  illegal_dumping: '🚯',
  full_bin: '🗑️',
  broken_bin: '🔧',
  other: '📋'
};

const TYPE_LABELS = {
  illegal_dumping: 'Dépôt sauvage',
  full_bin: 'Poubelle pleine',
  broken_bin: 'Poubelle cassée',
  other: 'Autre'
};

const SEVERITY_COLORS = {
  low: 'text-green-600',
  medium: 'text-yellow-600',
  high: 'text-orange-600',
  critical: 'text-red-600'
};

const ReportCard = ({ report }) => {
  const navigate = useNavigate();

  // S'assurer que photos est toujours un tableau - Parser si c'est une string JSON
  const photos = report.photos
    ? (typeof report.photos === 'string'
        ? JSON.parse(report.photos)
        : Array.isArray(report.photos)
          ? report.photos
          : [report.photos])
    : [];

  const formatDate = (date) => {
    try {
      return format(new Date(date), 'dd MMM yyyy à HH:mm', { locale: fr });
    } catch {
      return 'Date invalide';
    }
  };

  const handleClick = () => {
    navigate(`/reports/${report.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-lg border border-gray-200 hover:border-green-400 hover:shadow-md transition cursor-pointer overflow-hidden"
    >
      {/* Photo principale */}
      {photos && photos.length > 0 && (
        <div className="h-48 bg-gray-200 overflow-hidden flex items-center justify-center">
          <img
            src={`http://localhost:3000${photos[0]}`}
            alt="Signalement"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div className="absolute text-gray-400 text-sm hidden">
            📷 Image non disponible
          </div>
        </div>
      )}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{TYPE_ICONS[report.type]}</span>
            <div>
              <h3 className="font-semibold text-gray-900">
                {TYPE_LABELS[report.type]}
              </h3>
              <p className="text-xs text-gray-500">
                {formatDate(report.createdAt)}
              </p>
            </div>
          </div>
          <StatusBadge status={report.status} />
        </div>

        {/* Description */}
        {report.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {report.description}
          </p>
        )}

        {/* Informations */}
        <div className="flex items-center gap-4 text-sm">
          {/* Gravité */}
          <div className="flex items-center gap-1">
            <svg className={`w-4 h-4 ${SEVERITY_COLORS[report.severity]}`} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="text-gray-700 capitalize">{report.severity}</span>
          </div>

          {/* Localisation */}
          {report.location && report.location.address && (
            <div className="flex items-center gap-1 flex-1 min-w-0">
              <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-gray-600 truncate text-xs">
                {report.location.address.split(',').slice(0, 2).join(',')}
              </span>
            </div>
          )}
        </div>

        {/* Photos count */}
        {photos && photos.length > 1 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{photos.length} photo(s)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportCard;

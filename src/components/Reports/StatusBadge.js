import React from 'react';

const STATUS_CONFIG = {
  pending: {
    label: 'En attente',
    color: 'bg-yellow-100 text-yellow-800',
    icon: '⏳'
  },
  in_progress: {
    label: 'En cours',
    color: 'bg-blue-100 text-blue-800',
    icon: '🔄'
  },
  resolved: {
    label: 'Résolu',
    color: 'bg-green-100 text-green-800',
    icon: '✅'
  },
  rejected: {
    label: 'Rejeté',
    color: 'bg-red-100 text-red-800',
    icon: '❌'
  }
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
};

export default StatusBadge;

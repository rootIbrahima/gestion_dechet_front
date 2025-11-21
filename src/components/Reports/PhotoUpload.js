import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

const PhotoUpload = ({ photos, setPhotos, maxFiles = 5 }) => {
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');

    // Vérifier les fichiers rejetés
    if (rejectedFiles.length > 0) {
      setError('Certains fichiers sont trop volumineux ou au mauvais format');
      return;
    }

    // Vérifier le nombre total de fichiers
    if (photos.length + acceptedFiles.length > maxFiles) {
      setError(`Vous ne pouvez télécharger que ${maxFiles} photos maximum`);
      return;
    }

    // Convertir les fichiers en base64 pour preview et upload
    const newPhotos = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));

    setPhotos([...photos, ...newPhotos]);
  }, [photos, setPhotos, maxFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxSize: 5242880, // 5MB
    multiple: true
  });

  const removePhoto = (index) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    // Révoquer l'URL de l'objet pour libérer la mémoire
    URL.revokeObjectURL(photos[index].preview);
    setPhotos(newPhotos);
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
          isDragActive
            ? 'border-green-500 bg-green-50'
            : 'border-gray-300 hover:border-green-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center">
          <svg
            className="w-12 h-12 text-gray-400 mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          {isDragActive ? (
            <p className="text-green-600 font-medium">Déposez les photos ici...</p>
          ) : (
            <>
              <p className="text-gray-700 font-medium mb-1">
                Glissez-déposez des photos ou cliquez pour sélectionner
              </p>
              <p className="text-sm text-gray-500">
                JPG, PNG ou WEBP (max. {maxFiles} photos, 5MB chacune)
              </p>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {photos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {photos.map((photo, index) => (
            <div key={index} className="relative group">
              <img
                src={photo.preview}
                alt={`Preview ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <p className="text-xs text-gray-600 mt-1 truncate">{photo.name}</p>
            </div>
          ))}
        </div>
      )}

      <p className="text-sm text-gray-500 text-center">
        {photos.length} / {maxFiles} photo(s) téléchargée(s)
      </p>
    </div>
  );
};

export default PhotoUpload;

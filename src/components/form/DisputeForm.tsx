import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Camera, Upload } from 'lucide-react';
import ConfirmDelete from '@/components/modals/ConfirmDelete';

interface DisputeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onDisputeSubmit: (description: string, images: File[]) => Promise<void>;
}

interface ErrorResponse {
  response?: {
    status?: number;
    data?: {
      error?: string;
    };
  };
}

const DisputeForm: React.FC<DisputeFormProps> = ({ isOpen, onClose, onDisputeSubmit }) => {
  const [description, setDescription] = useState<string>('');
  const [images, setImages] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const navigate = useNavigate();

  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB in bytes
  const maxImages = 10;

  const validateImages = (files: File[]): string | null => {
    if (images.length + files.length > maxImages) {
      return `You can upload up to ${maxImages} images.`;
    }
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        return `File ${file.name} has an invalid type. Only PNG, JPEG, and WebP are allowed.`;
      }
      if (file.size > maxSize) {
        return `File ${file.name} exceeds 5MB.`;
      }
    }
    return null;
  };

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      const validationError = validateImages(files);
      if (validationError) {
        setError(validationError);
        return;
      }
      setImages((prev) => [...prev, ...files]);
      if (error) {
        setError(null);
      }
    },
    [error, images]
  );

  const handleRemoveImage = useCallback((index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleDragStart = useCallback((index: number) => {
    setDragIndex(index);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback(
    (index: number) => {
      if (dragIndex === null || dragIndex === index) return;
      const newImages = [...images];
      const [draggedImage] = newImages.splice(dragIndex, 1);
      newImages.splice(index, 0, draggedImage);
      setImages(newImages);
      setDragIndex(null);
    },
    [dragIndex, images]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!description.trim()) {
        setError('Please provide a description for the dispute');
        return;
      }
      const validationError = validateImages(images);
      if (validationError) {
        setError(validationError);
        return;
      }
      setShowConfirm(true);
    },
    [description, images]
  );

  const handleConfirmSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      try {
        await onDisputeSubmit(description, images);
        setDescription('');
        setImages([]);
        setError(null);
        setShowConfirm(false);
        onClose();
      } catch (err: unknown) {
        const error = err as ErrorResponse;
        if (error.response?.status === 403) {
          navigate('/');
        } else {
          setError(error.response?.data?.error || 'Failed to submit dispute');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [description, images, navigate, onDisputeSubmit, onClose]
  );

  const handleDescriptionChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setDescription(e.target.value);
      if (error && e.target.value.trim()) {
        setError(null);
      }
    },
    [error]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispute-form-title"
    >
      <div className="relative w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <button
          onClick={onClose}
          className="absolute right-2 top-2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Close dispute form"
          disabled={isLoading}
        >
          <X size={24} />
        </button>
        <h3 id="dispute-form-title" className="mb-4 text-lg font-semibold text-gray-900">
          Raise a Dispute
        </h3>
        {error && (
          <p className="text-red-500 text-sm mt-2" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="dispute-description"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Dispute Description
            </label>
            <textarea
              id="dispute-description"
              value={description}
              onChange={handleDescriptionChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
              rows={4}
              placeholder="Describe the issue with the bike..."
              disabled={isLoading}
              aria-describedby={error ? 'dispute-error' : undefined}
            />
          </div>
          <div className="mb-6 mt-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Upload Images</p>
              <p className="text-sm text-gray-600 mb-4">
                Upload only (JPEG, PNG, WebP, up to 5MB) images.
              </p>
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="hidden"
                id="dispute-images"
                disabled={isLoading}
              />
              <label
                htmlFor="dispute-images"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer inline-flex items-center space-x-2"
              >
                <Upload className="h-4 w-4" />
                <span>Choose Images</span>
              </label>
            </div>
          </div>
          {images.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Uploaded Images
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="relative"
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={() => handleDrop(index)}
                  >
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Dispute image ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg cursor-move"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      aria-label={`Remove image ${image.name}`}
                      disabled={isLoading}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-blue-400"
              disabled={isLoading}
            >
              {isLoading ? 'Submitting...' : 'Submit Dispute'}
            </button>
          </div>
        </form>
      </div>
      <ConfirmDelete
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmSubmit}
        loading={isLoading}
        title="Raise a Dispute"
        message="Are you sure you want to raise a dispute for this bike? This action cannot be undone."
        confirmButtonText="Yes, Raise Dispute"
        confirmingButtonText="Raising Dispute..."
        cancelButtonText="Cancel"
      />
    </div>
  );
};

export default DisputeForm;
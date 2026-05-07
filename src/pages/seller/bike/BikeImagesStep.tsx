import React, { useState } from 'react';
import { AlertCircle, Camera, Upload, X } from 'lucide-react';

const BikeImagesStep = ({ formik, images, setImages, accidentImages, setAccidentImages, handleImageUpload, removeImage, errors }) => {
  const [draggedIndex, setDraggedIndex] = useState(null);

  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
  };

  const handleDrop = (index) => {
    if (draggedIndex === null) return;
    
    const newImages = [...images];
    const [draggedImage] = newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedImage);
    
    setImages(newImages);
    setDraggedIndex(null);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Bike Images</h2>
      <div className="p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-800">Image Guidelines</h4>
            <ul className="text-sm text-blue-700 mt-1 list-disc list-inside">
              <li>Take photos in good lighting conditions</li>
              <li>Include exterior, interior, engine bay, and any damage</li>
              <li>Ensure images are clear and high resolution</li>
              <li>Drag images to reorder, first image will be the main photo</li>
              <li>Accident images should clearly show damage or repairs</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="mb-6 mt-6">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900 mb-2">Upload Bike Images</p>
          <p className="text-sm text-gray-600 mb-4">
            Add up to 10 high-quality images(JPEG, PNG, WEBP, up to 5MB). Drag to reorder, first image will be the main photo.
          </p>
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => handleImageUpload(e, 'images')}
            onBlur={() => formik.setFieldTouched('images', true)}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer inline-flex items-center space-x-2"
          >
            <Upload className="h-4 w-4" />
            <span>Choose Images</span>
          </label>
          {errors.images && <p className="text-red-500 text-sm mt-2">{errors.images}</p>}
          {formik.touched.images && formik.errors.images && (
            <p className="text-red-500 text-sm mt-2">{formik.errors.images}</p>
          )}
        </div>
      </div>
      {images.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Uploaded Images ({images.length}/10)</h3>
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
                  src={typeof image === 'string' ? image : URL.createObjectURL(image)}
                  alt={`Bike image ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg cursor-move"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index, 'images')}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
                {index === 0 && (
                  <div className="absolute bottom-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-xs">
                    Main
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {formik.values.accidented && (
        <div className="mt-8">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">Upload Accident Images</p>
            <p className="text-sm text-gray-600 mb-4">
              Add up to 5 images(JPEG, PNG, WEBP, up to 5MB) showing accident damage or repairs.
            </p>
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => handleImageUpload(e, 'accident_images')}
              onBlur={() => formik.setFieldTouched('accident_images', true)}
              className="hidden"
              id="accident-image-upload"
            />
            <label
              htmlFor="accident-image-upload"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer inline-flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>Choose Accident Images</span>
            </label>
            {errors.accident_images && <p className="text-red-500 text-sm mt-2">{errors.accident_images}</p>}
            {formik.touched.accident_images && formik.errors.accident_images && (
              <p className="text-red-500 text-sm mt-2">{formik.errors.accident_images}</p>
            )}
          </div>
        </div>
      )}
      {accidentImages.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Uploaded Accident Images ({accidentImages.length}/5)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {accidentImages.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={typeof image === 'string' ? image : URL.createObjectURL(image)}
                  alt={`Accident image ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index, 'accident_images')}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BikeImagesStep;
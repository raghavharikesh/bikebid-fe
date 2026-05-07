import React from 'react';
import { Bike, Calendar, MapPin, DollarSign, FileText, Camera, User } from 'lucide-react';

const ReviewStep = ({ formik, images, accidentImages, technicians, getCommissionRate }) => {
  const selectedTechnician = technicians.find((t) => t.id === Number(formik.values.technician_id));

  const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatLabel = (text) => {
    if (!text) return "";
    return text
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Review Your Listing</h2>
      <div className="p-4 bg-blue-50 rounded-lg mb-6">
        <div className="flex items-start space-x-3">
          <Bike className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-800">Review Guidelines</h4>
            <ul className="text-sm text-blue-700 mt-1 list-disc list-inside">
              <li>Verify all details are correct before submitting</li>
              <li>Ensure images and documents are clear and accurate</li>
              <li>Confirm technician assignment and inspection details</li>
              <li>Submission will send the listing for admin approval</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="space-y-8">
        {/* Basic Information */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Bike className="h-5 w-5 mr-2" /> Bike Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Brand</p>
              <p className="text-gray-900">{formik.values.make}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Model</p>
              <p className="text-gray-900">{formik.values.model}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Year</p>
              <p className="text-gray-900">{formik.values.year}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">VIN</p>
              <p className="text-gray-900">{formik.values.vin}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Keys</p>
              <p className="text-gray-900">{formatLabel(formik.values.keys)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Mileage</p>
              <p className="text-gray-900">{formik.values.mileage} {formik.values.odometer_unit}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Odometer Reading</p>
              <p className="text-gray-900">{formik.values.odometer} {formik.values.odometer_unit}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Fuel Type</p>
              <p className="text-gray-900">{formik.values.fuel_type}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Transmission</p>
              <p className="text-gray-900">{formik.values.transmission}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Color</p>
              <p className="text-gray-900">{formik.values.color}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Trim</p>
              <p className="text-gray-900">{formik.values.trim}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Seat Count</p>
              <p className="text-gray-900">{formik.values.seat_count}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Powertrain</p>
              <p className="text-gray-900">{formik.values.powertrain}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Condition</p>
              <p className="text-gray-900">{formik.values.condition.join(", ")}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="text-gray-900 flex items-center">
                <MapPin className="h-4 w-4 mr-1" /> {formik.values.address_attributes?.full_address}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Starting Price</p>
              <p className="text-gray-900 flex items-center">
                <DollarSign className="h-4 w-4 mr-1" /> {formik.values.starting_price} MAD
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Reserve Price</p>
              <p className="text-gray-900">{formik.values.reserve_price ? `${formik.values.reserve_price} MAD` : 'Not set'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Auction Duration</p>
              <p className="text-gray-900">{formik.values.auction_duration}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Inspection Required</p>
              <p className="text-gray-900">{formik.values.inspection_required ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Accident History</p>
              <p className="text-gray-900">{formik.values.accidented ? 'Yes' : 'No'}</p>
            </div>
            {formik.values.accidented && (
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600">Accident Description</p>
                <p className="text-gray-900">{formik.values.accident_description}</p>
              </div>
            )}
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600">Vehicle Features</p>
              <p className="text-gray-900">{formik.values.vehicle_features}</p>
            </div>
          </div>
        </div>

        {/* Images */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Camera className="h-5 w-5 mr-2" /> Images
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={typeof image === 'string' ? image : URL.createObjectURL(image)}
                  alt={`Bike image ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
                {index === 0 && (
                  <div className="absolute bottom-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-xs">
                    Main
                  </div>
                )}
              </div>
            ))}
          </div>
          {formik.values.accidented && accidentImages.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium text-gray-700 mb-2">Accident Images</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {accidentImages.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={typeof image === 'string' ? image : URL.createObjectURL(image)}
                      alt={`Accident image ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Documents */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <FileText className="h-5 w-5 mr-2" /> Documents
          </h3>
          <div>
            <p className="text-sm text-gray-600">Carte Grise</p>
            <p className="text-gray-900">
              {formik.values.carte_grise instanceof File
                ? formik.values.carte_grise.name
                : typeof formik.values.carte_grise === 'string'
                ? formik.values.carte_grise.split('/').pop()
                : 'Uploaded'}
            </p>
          </div>
          {formik.values.additional_docs.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-600">Additional Documents</p>
              {formik.values.additional_docs.map((doc, index) => (
                <p key={index} className="text-gray-900">
                  {doc instanceof File
                    ? doc.name
                    : typeof doc === 'string'
                    ? doc.split('/').pop()
                    : 'Uploaded'}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Technician */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" /> Technician Assignment
          </h3>
          {formik.values.warehouse_inspection ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              WareHouse Inspection Selected
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Technician</p>
                <p className="text-gray-900">
                  {selectedTechnician ? `${selectedTechnician.first_name} ${selectedTechnician.last_name}` : 'Not selected'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Inspection Date</p>
                <p className="text-gray-900 flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {formik.values.inspection_date instanceof Date
                    ? formatLocalDate(formik.values.inspection_date)
                    : formik.values.inspection_date || "Not selected"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Inspection Time</p>
                <p className="text-gray-900">{formik.values.inspection_start_time || 'Not selected'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Commission */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <DollarSign className="h-5 w-5 mr-2" /> Commission
          </h3>
          <p className="text-gray-900">Commission Rate: {getCommissionRate()}</p>
        </div>
      </div>
    </div>
  );
};

export default ReviewStep;
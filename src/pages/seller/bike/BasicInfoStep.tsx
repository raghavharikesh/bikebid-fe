import React, { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import Select from 'react-select';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { AddressAutocomplete } from '@/components/form/AddressAutocomplete';
import { getMakesRequest, getModelsRequest, getTrimsRequest, checkVinRequest } from '@/redux/slices/bikeSlice';

const COLOR_OPTIONS = [
  { value: 'Black', label: 'Black' },
  { value: 'White', label: 'White' },
  { value: 'Silver', label: 'Silver' },
  { value: 'Gray', label: 'Gray' },
  { value: 'Blue', label: 'Blue' },
  { value: 'Red', label: 'Red' },
  { value: 'Green', label: 'Green' },
  { value: 'Yellow', label: 'Yellow' },
  { value: 'Brown', label: 'Brown' },
  { value: 'Beige', label: 'Beige' },
];

export const TRANSMISSION_OPTIONS = [
  { value: 'Automatic', label: 'Automatic' },
  { value: 'Manual', label: 'Manual' },
  { value: 'Hybrid', label: 'Hybrid' },
];

export const SEAT_COUNT_OPTIONS = [
  { value: '2', label: '2' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: '7', label: '7' },
];

export const KEYS_OPTIONS = [
  { value: 'missing', label: 'Missing' },
  { value: 'available', label: 'Available' },
  { value: 'single_key', label: 'Single Key' },
  { value: 'two_keys', label: 'Two Keys' },
  { value: 'remote_key', label: 'Remote Key' },
];

export const FUEL_TYPE_OPTIONS = [
  { value: 'Gasoline', label: 'Gasoline' },
  { value: 'Diesel', label: 'Diesel' },
  { value: 'Hybrid', label: 'Hybrid' },
  { value: 'Electric', label: 'Electric' },
];

export const CONDITION_OPTIONS = [
  { value: 'used', label: 'Used' },
  { value: 'certified', label: 'Certified by Bikebid' },
  { value: 'damaged', label: 'Damaged' },
];

const selectStyles = {
  control: (base, state) => ({
    ...base,
    padding: '0.25rem',
    minHeight: '2.5rem',
    borderRadius: '0.5rem',
    borderColor: state.isFocused
      ? '#3b82f6'
      : state.selectProps.touched && state.selectProps.error
      ? '#ef4444'
      : '#d1d5db',
    boxShadow: state.isFocused
      ? state.selectProps.touched && state.selectProps.error
        ? '0 0 0 2px #ef4444'
        : '0 0 0 2px #3b82f6'
      : 'none',
    '&:hover': {
      borderColor: state.selectProps.touched && state.selectProps.error ? '#ef4444' : '#9ca3af',
    },
    fontSize: '0.875rem',
  }),
  singleValue: (base) => ({ ...base, color: '#1f2937', fontSize: '0.875rem' }),
  placeholder: (base) => ({ ...base, fontSize: '0.875rem' }),
  menu: (base) => ({ ...base, zIndex: 20 }),
};

const BasicInfoStep = ({ formik, isEdit, bike, notIndividual, setVinStatus, setIsCheckingVin }) => {
  const dispatch = useAppDispatch();
  const [isLoadingMakes, setIsLoadingMakes] = useState(false);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [isLoadingTrims, setIsLoadingTrims] = useState(false);
  const [localIsCheckingVin, setLocalIsCheckingVin] = useState(false);
  const [localVinStatus, setLocalVinStatus] = useState(null);
  const { makes, models, trims } = useAppSelector((state) => state.bike);

  const currentYear = new Date().getFullYear();
  const modelYears = Array.from({ length: currentYear - 1990 + 1 }, (_, i) => ({
    value: (currentYear - i).toString(),
    label: (currentYear - i).toString(),
  }));

  const isBikeActive = isEdit && bike && bike.bike_status === 'active';

  useEffect(() => {
    if (isEdit && bike?.year) {
      setIsLoadingMakes(true);
      dispatch(getMakesRequest(bike.year))
        .then((response) => {
          if (!response.payload?.makes?.length) {
            console.warn(`No makes found for year: ${bike.year}`);
          }
        })
        .catch((error) => {
          console.error('Failed to fetch bike makes:', error.message);
        })
        .finally(() => setIsLoadingMakes(false));
    }
  }, [dispatch, isEdit, bike?.year]);

  useEffect(() => {
    if (isEdit && bike?.year && bike?.make) {
      setIsLoadingModels(true);
      dispatch(getModelsRequest(bike.year, bike.make))
        .then((response) => {
          if (!response.payload?.models?.length) {
            console.warn(`No models found for year: ${bike.year}, make: ${bike.make}`);
          }
        })
        .catch((error) => {
          console.error('Failed to fetch bike models:', error.message);
        })
        .finally(() => setIsLoadingModels(false));
    }
  }, [dispatch, isEdit, bike?.year, bike?.make]);

  useEffect(() => {
    if (isEdit && bike?.year && bike?.make && bike?.model) {
      setIsLoadingTrims(true);
      dispatch(getTrimsRequest(bike.year, bike.make, bike.model))
        .then((response) => {
          if (!response.payload?.trims?.length) {
            console.warn(
              `No trims found for year: ${bike.year}, make: ${bike.make}, model: ${bike.model}`,
            );
          }
        })
        .catch((error) => {
          console.error('Failed to fetch bike trims:', error.message);
        })
        .finally(() => setIsLoadingTrims(false));
    }
  }, [dispatch, isEdit, bike?.year, bike?.make, bike?.model]);

  useEffect(() => {
    if (formik.values.vin && formik.values.vin.length === 17) {
      if (isEdit && formik.values.vin === bike?.vin) {
        setLocalVinStatus(false);
        setVinStatus(false);
        setLocalIsCheckingVin(false);
        setIsCheckingVin(false);
      } else {
        setLocalIsCheckingVin(true);
        setIsCheckingVin(true);
        dispatch(checkVinRequest(formik.values.vin))
          .then((response) => {
            const exists = response.exists || false;
            setLocalVinStatus(exists);
            setVinStatus(exists);
          })
          .catch((error) => {
            console.error('Failed to check VIN:', error.message);
            setLocalVinStatus(null);
            setVinStatus(null);
          })
          .finally(() => {
            setLocalIsCheckingVin(false);
            setIsCheckingVin(false);
          });
      }
    } else {
      setLocalVinStatus(null);
      setVinStatus(null);
      setLocalIsCheckingVin(false);
      setIsCheckingVin(false);
    }
  }, [dispatch, formik.values.vin, isEdit, bike?.vin, setVinStatus, setIsCheckingVin]);

  useEffect(() => {
    if (!isEdit || formik.values.year !== bike?.year) {
      if (formik.values.year) {
        setIsLoadingMakes(true);
        dispatch(getMakesRequest(formik.values.year))
          .then((response) => {
            if (!response.payload?.makes?.length) {
              console.warn(`No makes found for year: ${formik.values.year}`);
              formik.setFieldValue('make', '');
              formik.setFieldValue('model', '');
              formik.setFieldValue('trim', '');
            }
          })
          .catch((error) => {
            console.error('Failed to fetch bike makes:', error.message);
          })
          .finally(() => setIsLoadingMakes(false));
      }
    }
  }, [dispatch, formik.values.year, isEdit, bike?.year]);

  useEffect(() => {
    if (!isEdit || formik.values.make !== bike?.make || formik.values.year !== bike?.year) {
      if (formik.values.year && formik.values.make) {
        setIsLoadingModels(true);
        dispatch(getModelsRequest(formik.values.year, formik.values.make))
          .then((response) => {
            if (!response.payload?.models?.length) {
              console.warn(`No models found for year: ${formik.values.year}, make: ${formik.values.make}`);
              formik.setFieldValue('model', '');
              formik.setFieldValue('trim', '');
            }
          })
          .catch((error) => {
            console.error('Failed to fetch bike models:', error.message);
          })
          .finally(() => setIsLoadingModels(false));
      }
    }
  }, [dispatch, formik.values.year, formik.values.make, isEdit, bike?.make, bike?.year]);

  useEffect(() => {
    if (!isEdit || formik.values.model !== bike?.model || formik.values.make !== bike?.make || formik.values.year !== bike?.year) {
      if (formik.values.year && formik.values.make && formik.values.model) {
        setIsLoadingTrims(true);
        dispatch(getTrimsRequest(formik.values.year, formik.values.make, formik.values.model))
          .then((response) => {
            if (!response.payload?.trims?.length) {
              console.warn(
                `No trims found for year: ${formik.values.year}, make: ${formik.values.make}, model: ${formik.values.model}`,
              );
              formik.setFieldValue('trim', '');
            }
          })
          .catch((error) => {
            console.error('Failed to fetch bike trims:', error.message);
          })
          .finally(() => setIsLoadingTrims(false));
      }
    }
  }, [dispatch, formik.values.year, formik.values.make, formik.values.model, isEdit, bike?.year, bike?.make, bike?.model]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
      <div className="p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-800">Basic Information Guidelines</h4>
            <ul className="text-sm text-blue-700 mt-1 list-disc list-inside">
              <li>Provide accurate details about your bike</li>
              <li>Ensure VIN is exactly 17 characters</li>
              <li>Include all relevant features to attract buyers</li>
              <li>Be honest about the bike's condition and accident history</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Model Year */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Model Year *</label>
          <Select
            name="year"
            options={modelYears}
            value={formik.values.year ? { value: formik.values.year, label: formik.values.year } : null}
            onChange={(option) => {
              formik.setFieldValue('year', option ? option.value : '');
              formik.setFieldValue('make', '');
              formik.setFieldValue('model', '');
              formik.setFieldValue('trim', '');
            }}
            onBlur={() => formik.setFieldTouched('year', true)}
            classNamePrefix="select"
            placeholder="Select a year"
            isSearchable
            isClearable
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.year}
            error={formik.errors.year}
          />
          {formik.touched.year && formik.errors.year && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.year}</p>
          )}
        </div>
        {/* Brand */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Brand *</label>
          <Select
            name="make"
            options={makes.map((make) => ({ label: make, value: make }))}
            value={formik.values.make ? { label: formik.values.make, value: formik.values.make } : null}
            onChange={(option) => {
              formik.setFieldValue('make', option ? option.value : '');
              formik.setFieldValue('model', '');
              formik.setFieldValue('trim', '');
            }}
            onBlur={() => formik.setFieldTouched('make', true)}
            classNamePrefix="select"
            placeholder={isLoadingMakes ? 'Loading makes...' : 'e.g., Toyota, BMW'}
            isSearchable
            isClearable
            isDisabled={!formik.values.year || isLoadingMakes}
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.make}
            error={formik.errors.make}
          />
          {formik.touched.make && formik.errors.make && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.make}</p>
          )}
        </div>
        {/* Model */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Model *</label>
          <Select
            name="model"
            options={models.map((model) => ({ label: model, value: model }))}
            value={formik.values.model ? { value: formik.values.model, label: formik.values.model } : null}
            onChange={(option) => {
              formik.setFieldValue('model', option ? option.value : '');
              formik.setFieldValue('trim', '');
            }}
            onBlur={() => formik.setFieldTouched('model', true)}
            classNamePrefix="select"
            placeholder={isLoadingModels ? 'Loading models...' : 'e.g., Camry, 3 Series'}
            isSearchable
            isClearable
            isDisabled={!formik.values.make || !formik.values.year || isLoadingModels}
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.model}
            error={formik.errors.model}
          />
          {formik.touched.model && formik.errors.model && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.model}</p>
          )}
        </div>
        {/* Trim */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Trim *</label>
          <Select
            name="trim"
            options={trims.map((trim) => ({ label: trim, value: trim }))}
            value={formik.values.trim ? { value: formik.values.trim, label: formik.values.trim } : null}
            onChange={(option) => {
              formik.setFieldValue('trim', option ? option.value : '');
            }}
            onBlur={() => formik.setFieldTouched('trim', true)}
            classNamePrefix="select"
            placeholder={isLoadingTrims ? 'Loading trims...' : 'e.g., Base, Standard'}
            isSearchable
            isClearable
            isDisabled={!formik.values.model || !formik.values.year || isLoadingTrims}
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.trim}
            error={formik.errors.trim}
          />
          {formik.touched.trim && formik.errors.trim && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.trim}</p>
          )}
        </div>
        {/* Exterior Color */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Color *</label>
          <Select
            name="color"
            options={COLOR_OPTIONS}
            value={formik.values.color ? { value: formik.values.color, label: formik.values.color } : null}
            onChange={(option) => formik.setFieldValue('color', option ? option.value : '')}
            onBlur={() => formik.setFieldTouched('color', true)}
            classNamePrefix="select"
            placeholder="Select a color"
            isSearchable
            isClearable
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.color}
            error={formik.errors.color}
          />
          {formik.touched.color && formik.errors.color && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.color}</p>
          )}
        </div>
        {/* VIN */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">VIN *</label>
          <input
            type="text"
            name="vin"
            value={formik.values.vin}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              formik.touched.vin && formik.errors.vin
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="17-character VIN"
            maxLength={17}
          />
          {formik.touched.vin && formik.errors.vin && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.vin}</p>
          )}
          {localIsCheckingVin && (
            <p className="text-blue-500 text-sm mt-1">Checking VIN...</p>
          )}
          {localVinStatus !== null && !localIsCheckingVin && (
            <p className={`text-sm mt-1 ${localVinStatus ? 'text-red-500' : 'text-green-500'}`}>
              {localVinStatus ? 'A bike with this VIN already exists.' : ''}
            </p>
          )}
        </div>
        {/* Keys */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Keys *</label>
          <Select
            name="keys"
            options={KEYS_OPTIONS}
            value={KEYS_OPTIONS.find(option => option.value === formik.values.keys) || null}
            onChange={(option) => formik.setFieldValue('keys', option ? option.value : '')}
            onBlur={() => formik.setFieldTouched('keys', true)}
            classNamePrefix="select"
            placeholder="Select keys"
            isSearchable
            isClearable
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.keys}
            error={formik.errors.keys}
          />
          {formik.touched.keys && formik.errors.keys && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.keys}</p>
          )}
        </div>
        {/* Transmission */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Transmission *</label>
          <Select
            name="transmission"
            options={TRANSMISSION_OPTIONS}
            value={formik.values.transmission ? { value: formik.values.transmission, label: formik.values.transmission } : null}
            onChange={(option) => formik.setFieldValue('transmission', option ? option.value : '')}
            onBlur={() => formik.setFieldTouched('transmission', true)}
            classNamePrefix="select"
            placeholder="Select a transmission"
            isSearchable
            isClearable
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.transmission}
            error={formik.errors.transmission}
          />
          {formik.touched.transmission && formik.errors.transmission && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.transmission}</p>
          )}
        </div>
        {/* Seat Count */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Seat Count *</label>
          <Select
            name="seat_count"
            options={SEAT_COUNT_OPTIONS}
            value={formik.values.seat_count ? { value: formik.values.seat_count, label: formik.values.seat_count } : null}
            onChange={(option) => formik.setFieldValue('seat_count', option ? option.value : '')}
            onBlur={() => formik.setFieldTouched('seat_count', true)}
            classNamePrefix="select"
            placeholder="Select a seat count"
            isSearchable
            isClearable
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.seat_count}
            error={formik.errors.seat_count}
          />
          {formik.touched.seat_count && formik.errors.seat_count && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.seat_count}</p>
          )}
        </div>
        {/* Fuel Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Fuel Type *</label>
          <Select
            name="fuel_type"
            options={FUEL_TYPE_OPTIONS}
            value={formik.values.fuel_type ? { value: formik.values.fuel_type, label: formik.values.fuel_type } : null}
            onChange={(option) => formik.setFieldValue('fuel_type', option ? option.value : '')}
            onBlur={() => formik.setFieldTouched('fuel_type', true)}
            classNamePrefix="select"
            placeholder="Select a fuel type"
            isSearchable
            isClearable
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.fuel_type}
            error={formik.errors.fuel_type}
          />
          {formik.touched.fuel_type && formik.errors.fuel_type && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.fuel_type}</p>
          )}
        </div>
        {/* Bid Start Date */}
        {notIndividual && (
          <div>
            <label htmlFor="start_time" className="block text-sm font-medium text-gray-700 mb-2">
              Bid Start Date *
            </label>
            <input
              type="date"
              name="start_time"
              value={formik.values.start_time || ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                formik.touched.start_time && formik.errors.start_time
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
              placeholder="Select date"
            />
            {formik.touched.start_time && formik.errors.start_time && (
              <p className="text-red-500 text-sm mt-1">{formik.errors.start_time}</p>
            )}
          </div>
        )}
        {/* Odometer Reading */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Odometer Reading *</label>
          <input
            type="number"
            name="odometer"
            value={formik.values.odometer}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              formik.touched.odometer && formik.errors.odometer
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            } ${isBikeActive ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            placeholder="e.g., 50000"
            disabled={isBikeActive}
          />
          {formik.touched.odometer && formik.errors.odometer && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.odometer}</p>
          )}
        </div>
        {/* Odometer Unit */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Odometer Unit *</label>
          <select
            name="odometer_unit"
            value={formik.values.odometer_unit}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              formik.touched.odometer_unit && formik.errors.odometer_unit
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            } ${isBikeActive ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            disabled={isBikeActive}
          >
            <option value="km">Kilometers</option>
            <option value="miles">Miles</option>
          </select>
          {formik.touched.odometer_unit && formik.errors.odometer_unit && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.odometer_unit}</p>
          )}
        </div>
        {/* Fuel Consumption */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Fuel Consumption (L/100 km) *</label>
          <input
            type="number"
            name="mileage"
            value={formik.values.mileage}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              formik.touched.mileage && formik.errors.mileage
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="e.g., 7.5"
          />
          {formik.touched.mileage && formik.errors.mileage && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.mileage}</p>
          )}
        </div>
        {/* Powertrain */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Powertrain *</label>
          <input
            type="text"
            name="powertrain"
            value={formik.values.powertrain}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              formik.touched.powertrain && formik.errors.powertrain
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="e.g., 2.0L Turbo I4"
          />
          {formik.touched.powertrain && formik.errors.powertrain && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.powertrain}</p>
          )}
        </div>
        {/* Condition */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Condition *</label>
          <Select
            name="condition"
            isMulti
            options={CONDITION_OPTIONS}
            value={
              formik.values.condition
                ? formik.values.condition.map((val) => ({
                    value: val,
                    label: CONDITION_OPTIONS.find((opt) => opt.value === val)?.label,
                  }))
                : []
            }
            onChange={(options) =>
              formik.setFieldValue('condition', options ? options.map((opt) => opt.value) : [])
            }
            onBlur={() => formik.setFieldTouched('condition', true)}
            classNamePrefix="select"
            placeholder="Select condition(s)"
            isSearchable
            isClearable
            className="text-sm"
            styles={selectStyles}
            touched={formik.touched.condition}
            error={formik.errors.condition}
          />
          {formik.touched.condition && formik.errors.condition && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.condition}</p>
          )}
        </div>
        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
          <AddressAutocomplete
            value={formik.values.address_attributes?.full_address}
            onChange={(val) => formik.setFieldValue('address_attributes.full_address', val)}
            placeholdertext="Enter location"
            onSelectAddress={({ address, city, state, country, zip, lat, lng }) => {
              const addressParts = address.split(',');
              const street_address = addressParts.slice(0, 2).join(',').trim();
              formik.setFieldValue('address_attributes.full_address', address);
              formik.setFieldValue('address_attributes.street_address', street_address);
              formik.setFieldValue('address_attributes.city', city);
              formik.setFieldValue('address_attributes.state', state);
              formik.setFieldValue('address_attributes.country', country);
              formik.setFieldValue('address_attributes.postcode', zip);
              formik.setFieldValue('lat', lat);
              formik.setFieldValue('lng', lng);
            }}
            error={
              formik.touched.address_attributes?.full_address &&
              formik.errors.address_attributes?.full_address
                ? formik.errors.address_attributes?.full_address
                : ''
            }
          />
          {(formik.touched.lat && formik.errors.lat) || (formik.touched.lng && formik.errors.lng) ? (
            <p className="text-red-500 text-sm mt-1">{formik.errors.lat || formik.errors.lng}</p>
          ) : null}
        </div>
        {/* Starting Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Starting Price (MAD) *</label>
          <input
            type="number"
            name="starting_price"
            value={formik.values.starting_price}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              formik.touched.starting_price && formik.errors.starting_price
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="e.g., 200000"
          />
          {formik.touched.starting_price && formik.errors.starting_price && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.starting_price}</p>
          )}
        </div>
        {/* Reserve Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Reserve Price (MAD)</label>
          <input
            type="number"
            name="reserve_price"
            value={formik.values.reserve_price}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              formik.touched.reserve_price && formik.errors.reserve_price
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="Optional minimum selling price"
          />
          {formik.touched.reserve_price && formik.errors.reserve_price && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.reserve_price}</p>
          )}
        </div>
        {/* Auction Duration */}
        {notIndividual && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Auction Duration *</label>
            <select
              name="auction_duration"
              value={formik.values.auction_duration}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                formik.touched.auction_duration && formik.errors.auction_duration
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
            >
              <option value="1h">1 Hour</option>
              <option value="24h">24 Hours</option>
              <option value="3d">3 Days</option>
              <option value="7d">7 Days</option>
            </select>
            {formik.touched.auction_duration && formik.errors.auction_duration && (
              <p className="text-red-500 text-sm mt-1">{formik.errors.auction_duration}</p>
            )}
          </div>
        )}
        {/* Inspection Required */}
        <div className="md:col-span-2">
          <div className="flex items-center">
            <input
              type="checkbox"
              name="inspection_required"
              checked={formik.values.inspection_required}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="mr-2"
              disabled={formik.values.user?.sellerType !== 'garage'}
            />
            <label className="text-sm text-gray-700">
              Require professional inspection
              {formik.values.user?.sellerType !== 'garage' && (
                <span className="text-red-600 ml-1">(Mandatory for non-garage sellers)</span>
              )}
            </label>
          </div>
        </div>
        {/* Accidented and Show Reserve Price */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-6">
            {/* Accidented */}
            <div className="flex items-center mb-2">
              <input
                type="checkbox"
                name="accidented"
                checked={formik.values.accidented}
                onChange={(e) => {
                  formik.handleChange(e);
                  if (!e.target.checked) {
                    formik.setFieldValue('accident_images', []);
                    formik.setFieldValue('accident_description', '');
                  }
                }}
                onBlur={formik.handleBlur}
                className="mr-2"
              />
              <label className="text-sm text-gray-700">Has the bike been in an accident?</label>
            </div>
            {/* Show Reserve Price */}
            <div className="flex items-center mb-2">
              <input
                type="checkbox"
                name="show_reserve_price"
                checked={formik.values.show_reserve_price}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="mr-2"
              />
              <label className="text-sm text-gray-700">Show Reserve Price on bike details?</label>
            </div>
          </div>
          {/* Validation messages */}
          {formik.touched.accidented && formik.errors.accidented && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.accidented}</p>
          )}
          {formik.touched.show_reserve_price && formik.errors.show_reserve_price && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.show_reserve_price}</p>
          )}
          {/* Bike Parked */}
          <div className="flex items-center mt-3 mb-2">
            <input
              type="checkbox"
              name="is_parked"
              checked={formik.values.is_parked}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="mr-2"
            />
            <label className="text-sm text-gray-700">Bike parked at warehouse?</label>
          </div>
          {formik.touched.is_parked && formik.errors.is_parked && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.is_parked}</p>
          )}
        </div>
        {/* Accident Description */}
        {formik.values.accidented && (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Accident Description *</label>
            <textarea
              name="accident_description"
              value={formik.values.accident_description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              rows={4}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                formik.touched.accident_description && formik.errors.accident_description
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
              placeholder="Describe the accident history, repairs, and any relevant details"
            />
            {formik.touched.accident_description && formik.errors.accident_description && (
              <p className="text-red-500 text-sm mt-1">{formik.errors.accident_description}</p>
            )}
          </div>
        )}
      </div>
      {/* Vehicle Features */}
      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Features *</label>
        <textarea
          name="vehicle_features"
          value={formik.values.vehicle_features}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          rows={4}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
            formik.touched.vehicle_features && formik.errors.vehicle_features
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:ring-blue-500'
          }`}
          placeholder="e.g., Navigation, Sunroof, Leather Seats"
        />
        {formik.touched.vehicle_features && formik.errors.vehicle_features && (
          <p className="text-red-500 text-sm mt-1">{formik.errors.vehicle_features}</p>
        )}
      </div>
    </div>
  );
};

export default BasicInfoStep;
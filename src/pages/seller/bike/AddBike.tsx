import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { AlertCircle, Check } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { addBikeRequest, editBikeRequest, getTechnicianRequest, checkVinRequest } from '@/redux/slices/bikeSlice';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import BasicInfoStep from './BasicInfoStep';
import BikeImagesStep from './BikeImagesStep';
import DocumentsStep from './DocumentsStep';
import TechnicianStep from './TechnicianStep';
import ReviewStep from './ReviewStep';
import { isValidTimeRange, isValidWeekday, getWeekdayName } from './helpers';

export const CONDITION_OPTIONS = [
  { value: 'used', label: 'Used' },
  { value: 'certified', label: 'Certified by Bikebid' },
  { value: 'damaged', label: 'Damaged' },
];

const AddBike = ({ isEdit = false }) => {
  const dispatch = useAppDispatch();
  const { refreshData } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const bike = location.state?.bike;
  const [currentStep, setCurrentStep] = useState(1);
  const [images, setImages] = useState([]);
  const [accidentImages, setAccidentImages] = useState([]);
  const [carteGrise, setCarteGrise] = useState(null);
  const [inspectionForm, setInspectionForm] = useState(null);
  const [additionalDocs, setAdditionalDocs] = useState([]);
  const [formError, setFormError] = useState(null);
  const [stepErrors, setStepErrors] = useState([]);
  const [errors, setErrors] = useState({
    images: '',
    accident_images: '',
    carte_grise: '',
    inspection_form: '',
    additional_docs: '',
  });
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState('');
  const [vinStatus, setVinStatus] = useState(null);
  const [isCheckingVin, setIsCheckingVin] = useState(false);
  const { technicians } = useAppSelector((state) => state.bike);
  const notIndividual = user?.role === 'seller' && user?.seller_type !== 'individual';

  useEffect(() => {
    if (user && user.role === 'seller' && user.user_status !== 'verified') {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  if (!user || user.role !== 'seller' || user.user_status !== 'verified') {
    return null;
  }

  useEffect(() => {
    if (isEdit && location.pathname.includes('edit-bike') && (!bike || bike?.bike_status === 'active')) {
      navigate('/', { replace: true });
    }
  }, [isEdit, bike, navigate]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  const validationSchema = Yup.object({
    make: Yup.string().required('Make is required'),
    model: Yup.string().required('Model is required'),
    year: Yup.number()
      .required('Year is required')
      .min(1990, 'Year must be 1990 or later')
      .max(new Date().getFullYear(), `Year cannot be later than ${new Date().getFullYear()}`),
    start_time: Yup.date().when('notIndividual', {
      is: (notIndividual) => notIndividual,
      then: (schema) =>
        schema
          .required('Bid start date is required for non-individual sellers')
          .test(
            'not-in-past',
            'Bid start date cannot be in the past',
            function (value) {
              if (!value) return false;
              const selected = new Date(
                value.getFullYear(),
                value.getMonth(),
                value.getDate()
              );
              const today = new Date();
              const todayOnly = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate()
              );
              return selected >= todayOnly;
            }
          ),
      otherwise: (schema) => schema.nullable(),
    }),
    vin: Yup.string()
      .required('VIN is required')
      .length(17, 'VIN must be 17 characters')
      .matches(/^[A-HJ-NPR-Z0-9]{17}$/i, 'VIN must contain only alphanumeric characters (excluding I, O, Q)'),
    keys: Yup.string().required('keys is required'),
    mileage: Yup.number()
      .required('Mileage is required')
      .min(0, 'Mileage cannot be negative'),
    odometer: Yup.number()
      .required('Odometer reading is required')
      .min(0, 'Odometer reading cannot be negative'),
    odometer_unit: Yup.string().required('Odometer unit is required'),
    fuel_type: Yup.string().required('Fuel type is required'),
    transmission: Yup.string().required('Transmission is required'),
    color: Yup.string().required('Bike color is required'),
    trim: Yup.string().required('Trim is required'),
    seat_count: Yup.number()
      .required('Seat count is required')
      .min(1, 'Seat count must be at least 1'),
    powertrain: Yup.string().required('Powertrain details are required'),
    vehicle_features: Yup.string().required('Vehicle features are required'),
    condition: Yup.array()
      .of(
        Yup.string().oneOf(
          CONDITION_OPTIONS.map((opt) => opt.value),
          `Condition must be one of: ${CONDITION_OPTIONS.map((opt) => opt.label).join(', ')}`
        )
      )
      .min(1, 'At least one condition must be selected')
      .required('Condition is required'),
    starting_price: Yup.number()
      .required('Starting price is required')
      .min(0, 'Starting price cannot be negative')
      .test(
        'is-less-than-reserve',
        'Starting price must be lower than reserve price',
        function (value) {
          const { reserve_price } = this.parent;
          return reserve_price ? value < reserve_price : true;
        }
      ),
    reserve_price: Yup.number().min(0, 'Reserve price cannot be negative').nullable(),
    lat: Yup.number().required('Latitude is required'),
    lng: Yup.number().required('Longitude is required'),
    auction_duration: Yup.string().required('Auction duration is required'),
    inspection_required: Yup.boolean().required(),
    warehouse_inspection: Yup.boolean().required(),
    show_reserve_price: Yup.boolean(),
    is_parked: Yup.boolean(),
    accidented: Yup.boolean(),
    accident_description: Yup.string().when('accidented', {
      is: true,
      then: (schema) => schema.required('Accident description is required'),
      otherwise: (schema) => schema.nullable(),
    }),
    images: Yup.array().when('$currentStep', {
      is: 2,
      then: (schema) =>
        schema.test(
          'has-images',
          'At least one bike image is required',
          function (value, context) {
            const { images } = context.options.context;
            const hasExisting = Array.isArray(images) && images.length > 0;
            const hasNew = Array.isArray(value) && value.length > 0;
            return hasExisting || hasNew;
          }
        ),
      otherwise: (schema) => schema.notRequired(),
    }),
    accident_images: Yup.array().when('accidented', {
      is: true,
      then: (schema) =>
        schema.test(
          'has-accident-images',
          'At least one accident image is required if the bike has been in an accident',
          function (value, context) {
            const { accidentImages } = context.options.context;
            const hasExisting = Array.isArray(accidentImages) && accidentImages.length > 0;
            const hasNew = Array.isArray(value) && value.length > 0;
            return hasExisting || hasNew;
          }
        ),
      otherwise: (schema) => schema.nullable(),
    }),
    carte_grise: Yup.mixed().test(
      'carte-grise-required',
      'Carte Grise document is required',
      function (value, context) {
        const { carteGrise } = context.options.context;
        return !!carteGrise || !!value;
      }
    ),
    technician_id: Yup.number().when('warehouse_inspection', {
      is: false,
      then: (schema) =>
        schema
          .required('Technician selection is required')
          .test('is-available', 'Selected technician is not available', (value) => {
            const technician = technicians.find((t) => t.id === value);
            return technician ? technician.time_slots?.some((slot) => !slot._destroy) : false;
          }),
      otherwise: (schema) => schema.nullable(),
    }),
    inspection_date: Yup.date().when('warehouse_inspection', {
      is: false,
      then: (schema) =>
        schema
          .required('Appointment date is required')
          .test('is-valid-weekday', 'Invalid appointment day', function (value) {
            return isValidWeekday(value, this.parent.technician_id, technicians);
          }),
      otherwise: (schema) => schema.nullable(),
    }),
    inspection_start_time: Yup.string().when('warehouse_inspection', {
      is: false,
      then: (schema) =>
        schema
          .required('Start time is required')
          .test('is-valid-time-range', 'Start time is outside available hours', function (value) {
            return isWithinTimeRange(
              value,
              getAvailableTimeRange(this.parent.technician_id, this.parent.inspection_date)?.start,
              getAvailableTimeRange(this.parent.technician_id, this.parent.inspection_date)?.end
            );
          }),
      otherwise: (schema) => schema.nullable(),
    }),
  });

  const isWithinTimeRange = (value, start, end) => {
    if (!value || !start || !end) return false;

    const toMinutes = (t) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };

    const v = toMinutes(value);
    const s = toMinutes(start);
    const e = toMinutes(end);

    return s <= e ? v >= s && v <= e : v >= s || v <= e;
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      notIndividual: notIndividual,
      make: bike?.make || '',
      model: bike?.model || '',
      year: bike?.year || '',
      start_time: bike?.start_time ? new Date(bike.start_time).toISOString().split('T')[0] : '',
      vin: bike?.vin || '',
      keys: bike?.keys || '',
      mileage: bike?.mileage || '',
      odometer: bike?.odometer || '',
      odometer_unit: bike?.odometer_unit || 'km',
      fuel_type: bike?.fuel_type || '',
      transmission: bike?.transmission || '',
      color: bike?.color || '',
      trim: bike?.trim || '',
      seat_count: bike?.seat_count || '',
      powertrain: bike?.powertrain || '',
      vehicle_features: bike?.vehicle_features || '',
      condition: bike?.condition || [],
      starting_price: bike?.starting_price || '',
      reserve_price: bike?.reserve_price || '',
      lat: bike?.address.latitude ?? null,
      lng: bike?.address.longitude ?? null,
      auction_duration: bike?.auction_duration || '24h',
      inspection_required: bike?.inspection_required ?? true,
      warehouse_inspection: bike?.warehouse_inspection ?? false,
      show_reserve_price: bike?.show_reserve_price ?? false,
      is_parked: bike?.is_parked ?? false,
      accidented: bike?.accidented ?? false,
      accident_description: bike?.accident_description || '',
      images: [],
      accident_images: [],
      carte_grise: [],
      inspection_form: [],
      additional_docs: [],
      technician_id: bike?.technician?.id || '',
      inspection_date: bike?.inspection_start_time ? new Date(bike.inspection_start_time).toISOString().split('T')[0] : '',
      inspection_start_time: bike?.inspection_start_time ? new Date(bike.inspection_start_time).toISOString().split('T')[1].slice(0, 5) : '',
      address_attributes: bike?.address
        ? {
            id: bike?.address.id,
            street_address: bike?.address.street_address || '',
            city: bike?.address.city || '',
            state: bike?.address.state || '',
            country: bike?.address.country || '',
            postcode: bike?.address.postcode || '',
            full_address: bike?.address.full_address || '',
          }
        : {
            street_address: '',
            city: '',
            state: '',
            country: '',
            postcode: '',
            full_address: '',
          },
    },
    validationSchema,
    context: { images, accidentImages, carteGrise, inspectionForm, notIndividual },
    onSubmit: async (values) => {
      if (currentStep === 5 && images.length > 0) {
        const data = new FormData();
        const address = values.address_attributes;
        let inspectionStartTime = '';
        let inspectionEndTime = '';
        if (values.inspection_date && values.inspection_start_time && !values.warehouse_inspection) {
          const inspectionDate = values.inspection_date instanceof Date
            ? values.inspection_date
            : new Date(values.inspection_date);
          const dateStr = inspectionDate.toISOString().split('T')[0];
          inspectionStartTime = `${dateStr}T${values.inspection_start_time}:00Z`;
          const startTime = new Date(`2000-01-01T${values.inspection_start_time}:00Z`);
          const endTime = new Date(startTime.getTime() + 30 * 60 * 1000);
          inspectionEndTime = `${dateStr}T${String(endTime.getUTCHours()).padStart(2, '0')}:${String(endTime.getUTCMinutes()).padStart(2, '0')}:00Z`;
        }
        data.append('bike[make]', values.make);
        data.append('bike[model]', values.model);
        data.append('bike[year]', values.year);
        data.append('bike[vin]', values.vin);
        data.append('bike[keys]', values.keys);
        data.append('bike[mileage]', values.mileage);
        data.append('bike[start_time]', values.start_time);
        data.append('bike[odometer]', values.odometer);
        data.append('bike[odometer_unit]', values.odometer_unit);
        data.append('bike[fuel_type]', values.fuel_type);
        data.append('bike[transmission]', values.transmission);
        data.append('bike[color]', values.color);
        data.append('bike[trim]', values.trim);
        data.append('bike[seat_count]', values.seat_count);
        data.append('bike[powertrain]', values.powertrain);
        data.append('bike[vehicle_features]', values.vehicle_features);
        values.condition.forEach((condition) => {
          data.append('bike[condition][]', condition);
        });
        data.append('bike[starting_price]', values.starting_price);
        data.append('bike[reserve_price]', values.reserve_price || '');
        data.append('bike[auction_duration]', values.auction_duration);
        data.append('bike[inspection_required]', values.inspection_required ? 'true' : 'false');
        data.append('bike[warehouse_inspection]', values.warehouse_inspection ? 'true' : 'false');
        data.append('bike[show_reserve_price]', values.show_reserve_price ? 'true' : 'false');
        data.append('bike[is_parked]', values.is_parked ? 'true' : 'false');
        data.append('bike[accidented]', values.accidented ? 'true' : 'false');
        data.append('bike[accident_description]', values.accident_description || '');
        if (!values.warehouse_inspection) {
          data.append('bike[technician_id]', values.technician_id);
          data.append('bike[inspection_start_time]', inspectionStartTime);
          data.append('bike[inspection_end_time]', inspectionEndTime);
        }
        data.append('bike[address_attributes][street_address]', address.street_address);
        data.append('bike[address_attributes][city]', address.city);
        data.append('bike[address_attributes][state]', address.state);
        data.append('bike[address_attributes][country]', address.country);
        data.append('bike[address_attributes][postcode]', address.postcode);
        data.append('bike[address_attributes][full_address]', address.full_address);
        if (values.carte_grise instanceof File) {
          data.append('bike[carte_grise]', values.carte_grise);
        }
        if (values.inspection_form instanceof File) {
          data.append('bike[inspection_form]', values.inspection_form);
        }
        values.additional_docs.forEach((file) => {
          if (file instanceof File) {
            data.append('bike[additional_docs][]', file);
          }
        });
        images.forEach((img) => {
          if (img instanceof File) {
            data.append('bike[images][]', img);
          }
        });
        values.accident_images.forEach((img) => {
          if (img instanceof File) {
            data.append('bike[accident_images][]', img);
          }
        });
        if (isEdit) {
          setLoading(true);
          dispatch(editBikeRequest(id, data)).then(() => {
            refreshData();
            navigate('/dashboard');
            setImages([]);
            setAccidentImages([]);
            setCarteGrise(null);
            setInspectionForm(null);
            setAdditionalDocs([]);
            setCurrentStep(1);
            setSelectedTechnicianId('');
            setLoading(false);
          });
        } else {
          setLoading(true);
          try {
            await dispatch(addBikeRequest(data)).then(() => {
              refreshData();
              navigate('/dashboard');
              setImages([]);
              setAccidentImages([]);
              setCarteGrise(null);
              setInspectionForm(null);
              setAdditionalDocs([]);
              setCurrentStep(1);
              setSelectedTechnicianId('');
              setLoading(false);
            });
          } catch (error) {
            setFormError('Failed to add bike. Please check the inputs.');
            setLoading(false);
          }
        }
      }
    },
  });

  useEffect(() => {
    if (formik.values.lat !== null && formik.values.lng !== null) {
      dispatch(getTechnicianRequest({ lat: formik.values.lat, lng: formik.values.lng }));
    }
  }, [dispatch, formik.values.lat, formik.values.lng]);

  useEffect(() => {
    if (isEdit && bike) {
      setSelectedTechnicianId(bike.technician?.id?.toString() || '');
      setImages(bike.images || []);
      setCarteGrise(bike.carte_grise_url || null);
      setInspectionForm(bike.inspection_form_url || null);
      setAdditionalDocs(bike.additional_docs_urls || []);
      setAccidentImages(bike.accident_images || []);
      formik.setFieldValue('images', bike.images || []);
      formik.setFieldValue('accident_images', bike.accident_images || []);
      formik.setFieldValue('carte_grise', bike.carte_grise_url || null);
      formik.setFieldValue('inspection_form', bike.inspection_form_url || null);
      const validConditions = Array.isArray(bike.condition)
        ? bike.condition.filter((cond) => CONDITION_OPTIONS.some((opt) => opt.value === cond))
        : [];
      formik.setFieldValue('condition', validConditions);
    }
  }, [bike, isEdit]);

  const handleImageUpload = (e, type) => {
    const files = Array.from(e.target.files || []);
    const validImageTypes = ['image/png', 'image/jpeg', 'image/webp'];
    const maxImageSize = 5 * 1024 * 1024; // 5MB in bytes
    const invalidFiles = files.filter((file) => {
      if (!validImageTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          [type]: `Invalid file type for ${file.name}. Only PNG, JPEG, and WebP are allowed for images.`,
        }));
        return true;
      }
      if (file.size > maxImageSize) {
        setErrors((prev) => ({
          ...prev,
          [type]: `File ${file.name} is too large. Images should be less than 5MB.`,
        }));
        return true;
      }
      return false;
    });
    if (invalidFiles.length > 0) {
      return;
    }
    if (type === 'images') {
      const updatedImages = [...images, ...files];
      if (updatedImages.length > 10) {
        setErrors((prev) => ({ ...prev, images: 'Maximum 10 images allowed' }));
        return;
      }
      setImages(updatedImages);
      formik.setFieldValue('images', updatedImages);
    } else {
      const updatedAccidentImages = [...accidentImages, ...files];
      if (updatedAccidentImages.length > 5) {
        setErrors((prev) => ({ ...prev, accident_images: 'Maximum 5 accident images allowed' }));
        return;
      }
      setAccidentImages(updatedAccidentImages);
      formik.setFieldValue('accident_images', updatedAccidentImages);
    }
    setErrors((prev) => ({ ...prev, [type]: '' }));
  };

  const handleDocumentUpload = (e, type) => {
    const files = Array.from(e.target.files || []);
    const validDocTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    const maxDocSize = 10 * 1024 * 1024; // 10MB in bytes
    const invalidFiles = files.filter((file) => {
      if (!validDocTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          [type]: `Invalid file type for ${file.name}. Only PDF, JPEG, PNG, and WebP are allowed for documents.`,
        }));
        return true;
      }
      if (file.size > maxDocSize) {
        setErrors((prev) => ({
          ...prev,
          [type]: `File ${file.name} is too large. Documents should be less than 10MB.`,
        }));
        return true;
      }
      return false;
    });
    if (invalidFiles.length > 0) return;
    if (type === 'carte_grise') {
      const file = files[0];
      if (file) {
        setCarteGrise(file);
        formik.setFieldValue('carte_grise', file);
        setErrors((prev) => ({ ...prev, carte_grise: '' }));
      }
    } else if (type === 'inspection_form') {
      const file = files[0];
      if (file) {
        setInspectionForm(file);
        formik.setFieldValue('inspection_form', file);
        setErrors((prev) => ({ ...prev, inspection_form: '' }));
      }
    } else {
      const existingDocs = additionalDocs || [];
      const newFiles = files.filter(
        (file) =>
          !existingDocs.some(
            (doc) => (doc instanceof File ? doc.name : doc.split('/').pop()) === file.name
          )
      );
      const updatedDocs = [...existingDocs, ...newFiles];
      setAdditionalDocs(updatedDocs);
      formik.setFieldValue('additional_docs', updatedDocs);
      setErrors((prev) => ({ ...prev, additional_docs: '' }));
    }
  };

  const removeImage = (index, type) => {
    if (type === 'images') {
      const updatedImages = images.filter((_, i) => i !== index);
      setImages(updatedImages);
      formik.setFieldValue('images', updatedImages);
      setErrors((prev) => ({ ...prev, images: '' }));
    } else {
      const updatedAccidentImages = accidentImages.filter((_, i) => i !== index);
      setAccidentImages(updatedAccidentImages);
      formik.setFieldValue('accident_images', updatedAccidentImages);
      setErrors((prev) => ({ ...prev, accident_images: '' }));
    }
  };

  const nextStep = async (e) => {
    e.preventDefault();
    try {
      const stepFields = {
        1: [
          'make', 'model', 'year', 'start_time', 'vin', 'mileage', 'odometer', 'odometer_unit',
          'fuel_type', 'keys', 'transmission', 'color', 'trim', 'seat_count',
          'powertrain', 'vehicle_features', 'condition', 'starting_price', 'lat', 'lng',
          'accidented', 'show_reserve_price', 'is_parked', ...(formik.values.accidented ? ['accident_description'] : []),
        ],
        2: ['images', 'accident_images'],
        3: ['carte_grise', 'inspection_form'],
        4: ['technician_id', 'inspection_date', 'inspection_start_time', 'warehouse_inspection'],
        5: [],
      };
      if (currentStep === 1) {
        if (isCheckingVin) {
          setStepErrors(['Please wait while the VIN is being checked.']);
          return;
        }
        if (vinStatus === true) {
          formik.setFieldError('vin', 'A bike with this VIN already exists.');
          formik.setFieldTouched('vin', true);
          setStepErrors(['A bike with this VIN already exists.']);
          return;
        }
        if (vinStatus === null && formik.values.vin.length === 17) {
          setStepErrors(['VIN validation failed. Please try again.']);
          return;
        }
      }
      if (currentStep === 2) {
        if (images.length === 0) {
          formik.setFieldError('images', 'At least one bike image is required');
          formik.setFieldTouched('images', true);
          setStepErrors(['At least one bike image is required']);
          return;
        }
        if (formik.values.accidented && accidentImages.length === 0) {
          formik.setFieldError('accident_images', 'At least one accident image is required if the bike has been in an accident');
          formik.setFieldTouched('accident_images', true);
          setStepErrors(['At least one accident image is required if the bike has been in an accident']);
          return;
        }
      }
      if (currentStep === 3) {
        if (!carteGrise) {
          formik.setFieldError('carte_grise', 'Carte Grise document is required');
          formik.setFieldTouched('carte_grise', true);
          setStepErrors(['Carte Grise document is required']);
          return;
        }
      }
      if (currentStep === 4) {
        if (!formik.values.warehouse_inspection) {
          const selectedTechnician = technicians.find((t) => t.id === Number(formik.values.technician_id));
          if (technicians.length > 0 && !selectedTechnician) {
            formik.setFieldError('technician_id', 'Please select a technician');
            formik.setFieldTouched('technician_id', true);
            setStepErrors(['Please select a technician']);
            return;
          }
          if (!formik.values.inspection_date) {
            formik.setFieldError('inspection_date', 'Please select an appointment date');
            formik.setFieldTouched('inspection_date', true);
            setStepErrors(['Please select an appointment date']);
            return;
          }
          if (!formik.values.inspection_start_time) {
            formik.setFieldError('inspection_start_time', 'Please select a start time');
            formik.setFieldTouched('inspection_start_time', true);
            setStepErrors(['Please select a start time']);
            return;
          }
        }
      }
      const errors = await formik.validateForm();
      const touchedFields = Object.fromEntries(stepFields[currentStep].map((field) => [field, true]));
      formik.setTouched({ ...formik.touched, ...touchedFields });
      const hasErrors = stepFields[currentStep].some((field) => errors[field]);
      if (hasErrors) {
        const errorMessages = stepFields[currentStep].filter((field) => errors[field]).map((field) => errors[field]);
        setStepErrors(errorMessages);
        return;
      }
      setStepErrors([]);
      setErrors({ images: '', accident_images: '', carte_grise: '', inspection_form: '', additional_docs: '' });
      setCurrentStep((prev) => prev + 1);
    } catch (error) {
      setStepErrors(['An unexpected error occurred. Please try again.']);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setStepErrors([]);
      setErrors({ images: '', accident_images: '', carte_grise: '', inspection_form: '', additional_docs: '' });
      setCurrentStep(currentStep - 1);
      if (currentStep === 4) {
        setSelectedTechnicianId('');
        formik.setFieldValue('technician_id', '');
        formik.setFieldValue('inspection_date', null);
        formik.setFieldValue('inspection_start_time', '');
        formik.setFieldValue('warehouse_inspection', false);
      }
    }
  };

  const getCommissionRate = () => {
    switch (user?.seller_type) {
      case 'garage': return '3%';
      case 'wholesaler': return '3.5%';
      default: return '4%';
    }
  };

  const getAvailableTimeRange = (technicianId, date) => {
    if (!date) return null;

    let inspectionDate;

    if (typeof date === "string") {
      const [day, month, year] = date.split("-");
      inspectionDate = new Date(year, month - 1, day);
    } else if (date instanceof Date) {
      inspectionDate = date;
    } else {
      return null;
    }

    const weekday = inspectionDate.toLocaleDateString("en-US", { weekday: "long" });
    const technician = technicians.find((t) => t.id === Number(technicianId));
    if (!technician) return null;

    const timeSlot = technician.time_slots?.find(
      (slot) => slot.day === weekday.toLowerCase()
    );
    if (!timeSlot) return null;

    const startDateTime = new Date(timeSlot.start_time);
    const endDateTime = new Date(timeSlot.end_time);

    return {
      start: `${String(startDateTime.getHours()).padStart(2, "0")}:${String(
        startDateTime.getMinutes()
      ).padStart(2, "0")}`,
      end: `${String(endDateTime.getHours()).padStart(2, "0")}:${String(
        endDateTime.getMinutes()
      ).padStart(2, "0")}`,
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{isEdit ? 'Edit Bike' : 'Add New Bike'}</h1>
              <p className="text-gray-600">List your bike for auction</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Commission Rate</p>
              <p className="text-lg font-bold text-blue-600">{getCommissionRate()}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-2 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 md:gap-4 w-full">
            {[1, 2, 3, 4, 5].map((step) => (
              <div key={step} className="flex items-center flex-shrink-0">
                <div
                  className={`
                    flex items-center justify-center rounded-full
                    text-xs sm:text-sm md:text-base font-medium
                    transition-colors duration-200
                    ${step <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'}
                    w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10
                  `}
                >
                  {step < currentStep ? <Check className="h-3 w-3 sm:h-4 sm:w-4" /> : step}
                </div>

                {step < 5 && (
                  <div
                    className={`
                      mx-1 sm:mx-2 md:mx-3
                      h-0.5 sm:h-1 rounded-full transition-colors duration-200
                      ${step < currentStep ? 'bg-blue-600' : 'bg-gray-300'}
                      w-6 sm:w-10 md:w-16
                    `}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-600">
            <span>Basic Info</span>
            <span>Images</span>
            <span>Documents</span>
            <span>Technician</span>
            <span>Review</span>
          </div>
        </div>
        {formError && (
          <div className="mb-6 p-4 bg-red-50 rounded-lg text-red-700">
            <AlertCircle className="h-5 w-5 inline-block mr-2" />
            {formError}
          </div>
        )}
        {stepErrors.length > 0 && (
          <div className="mb-6 p-4 bg-red-50 rounded-lg text-red-700">
            <AlertCircle className="h-5 w-5 inline-block mr-2" />
            <div>
              <p>Please fix the following errors:</p>
              <ul className="list-disc list-inside">
                {stepErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            formik.handleSubmit(e);
          }}
        >
          {currentStep === 1 && (
            <BasicInfoStep
              formik={formik}
              isEdit={isEdit}
              bike={bike}
              notIndividual={notIndividual}
              setVinStatus={setVinStatus}
              setIsCheckingVin={setIsCheckingVin}
            />
          )}
          {currentStep === 2 && (
            <BikeImagesStep
              formik={formik}
              images={images}
              setImages={setImages}
              accidentImages={accidentImages}
              setAccidentImages={setAccidentImages}
              handleImageUpload={handleImageUpload}
              removeImage={removeImage}
              errors={errors}
            />
          )}
          {currentStep === 3 && (
            <DocumentsStep
              formik={formik}
              carteGrise={carteGrise}
              setCarteGrise={setCarteGrise}
              inspectionForm={inspectionForm}
              setInspectionForm={setInspectionForm}
              additionalDocs={additionalDocs}
              setAdditionalDocs={setAdditionalDocs}
              handleDocumentUpload={handleDocumentUpload}
              errors={errors}
              isEdit={isEdit}
            />
          )}
          {currentStep === 4 && (
            <TechnicianStep
              formik={formik}
              technicians={technicians}
              selectedTechnicianId={selectedTechnicianId}
              setSelectedTechnicianId={setSelectedTechnicianId}
              getAvailableTimeRange={getAvailableTimeRange}
              isValidWeekday={isValidWeekday}
              isEdit={isEdit}
            />
          )}
          {currentStep === 5 && (
            <ReviewStep
              formik={formik}
              images={images}
              accidentImages={accidentImages}
              technicians={technicians}
              getCommissionRate={getCommissionRate}
            />
          )}
          <div className="flex justify-between mt-8">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {currentStep < 5 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                {loading ? 'Submitting Bike...' : 'Submit Bike'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBike;
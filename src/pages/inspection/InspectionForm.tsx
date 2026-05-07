import React, { useState, useEffect, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '@/contexts/AuthContext';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import {
  createInspectionRequest,
  getInspectionDetailsRequest,
  updateInspectionRequest,
} from '../../redux/slices/inspectionSlice';
import { getMakesRequest, getModelsRequest, getTrimsRequest } from '@/redux/slices/bikeSlice';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { AlertCircle, Camera, FileText, Upload, X } from 'lucide-react';
import Select from 'react-select';

export const TRANSMISSION_OPTIONS = [
  { value: 'Automatic', label: 'Automatic' },
  { value: 'Manual', label: 'Manual' },
  { value: 'Hybrid', label: 'Hybrid' },
];

export const ENGINE_OPTIONS = [
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'bad', label: 'Bad' },
];

export const SUSPENSION_OPTIONS = [
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'bad', label: 'Bad' },
  { value: 'worn_out', label: 'Worn Out' },
  { value: 'needs_replacement', label: 'Needs Replacement' },
];

export const BRAKES_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'good', label: 'Good' },
  { value: 'worn', label: 'Worn' },
  { value: 'bad', label: 'Bad' },
  { value: 'squeaking', label: 'Squeaking' },
  { value: 'needs_replacement', label: 'Needs Replacement' },
];

export const AC_OPTIONS = [
  { value: 'working', label: 'Working' },
  { value: 'not_working', label: 'Not Working' },
  { value: 'weak', label: 'Weak' },
  { value: 'noisy', label: 'Noisy' },
  { value: 'leaking', label: 'Leaking' },
  { value: 'needs_gas_refill', label: 'Needs Gas Refill' },
];

export const ELECTRONICS_OPTIONS = [
  { value: 'functioning', label: 'Functioning' },
  { value: 'issues_found', label: 'Issues Found' },
  { value: 'non_functional', label: 'Non-Functional' },
  { value: 'partially_functional', label: 'Partially Functional' },
  { value: 'replaced', label: 'Replaced' },
  { value: 'tampered', label: 'Tampered' },
];

export const TYRES_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'slightly_used', label: 'Slightly Used' },
  { value: 'used', label: 'Used' },
  { value: 'worn_out', label: 'Worn Out' },
  { value: 'needs_replacement', label: 'Needs Replacement' },
  { value: 'mismatched', label: 'Mismatched' },
];

export const GLASS_OPTIONS = [
  { value: 'intact', label: 'Intact' },
  { value: 'minor_cracks', label: 'Minor Cracks' },
  { value: 'broken', label: 'Broken' },
];

export const PAINT_QUALITY_OPTIONS = [
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'faded', label: 'Faded' },
  { value: 'needs_repaint', label: 'Needs Repaint' },
];

export const INTERIOR_CLEANLINESS_OPTIONS = [
  { value: 'spotless', label: 'Spotless' },
  { value: 'clean', label: 'Clean' },
  { value: 'dirty', label: 'Dirty' },
  { value: 'heavily_soiled', label: 'Heavily Soiled' },
];

const selectStyles = {
  control: (base, state) => ({
    ...base,
    padding: '0.25rem',
    minHeight: '2.5rem',
    borderRadius: '0.5rem',
    borderColor: state.selectProps.error ? '#ef4444' : '#d1d5db',
    boxShadow: state.isFocused
      ? state.selectProps.error
        ? '0 0 0 2px #ef4444'
        : '0 0 0 2px #3b82f6'
      : 'none',
    '&:hover': {
      borderColor: state.selectProps.error ? '#ef4444' : '#9ca3af',
    },
    fontSize: '0.875rem',
  }),
  singleValue: (base) => ({ ...base, color: '#1f2937', fontSize: '0.875rem' }),
  placeholder: (base) => ({ ...base, color: '#9ca3af', fontSize: '0.875rem' }),
  menu: (base) => ({ ...base, zIndex: 20 }),
};

const InspectionForm = () => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { makes, models, trims } = useAppSelector((state) => state.bike);
  const inspection = useAppSelector((state) => state.inspection.inspectionDetail);
  const isEditMode = location.pathname.includes('/edit-inspection');
  const [isLoadingMakes, setIsLoadingMakes] = useState(false);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [isLoadingTrims, setIsLoadingTrims] = useState(false);
  const [accidentFileName, setAccidentFileName] = useState(null);
  const [legalFileName, setLegalFileName] = useState(null);
  const [accidentDiagramPreview, setAccidentDiagramPreview] = useState(null);
  const [legalReportPreview, setLegalReportPreview] = useState(null);
  const [removeAccidentDiagram, setRemoveAccidentDiagram] = useState(false);
  const [removeLegalReport, setRemoveLegalReport] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const accidentDiagramUrlRef = useRef(null);
  const legalReportUrlRef = useRef(null);

  const currentYear = new Date().getFullYear();
  const modelYears = Array.from({ length: currentYear - 1990 + 1 }, (_, i) => ({
    value: (currentYear - i).toString(),
    label: (currentYear - i).toString(),
  }));

  const validationSchema = Yup.object({
    bike_year: Yup.string().required('Bike year is required'),
    bike_make: Yup.string().required('Bike make is required'),
    bike_model: Yup.string().required('Bike model is required'),
    bike_trim: Yup.string().required('Bike trim is required'),
    vin: Yup.string().required('VIN is required').length(17, 'VIN must be 17 characters'),
    mileage: Yup.number().required('Fuel consumption is required').positive('Fuel consumption must be positive'),
    odometer: Yup.number().required('Odometer reading is required').positive('Odometer reading must be positive'),
    odometer_unit: Yup.string().required('Odometer unit is required').oneOf(['km', 'miles'], 'Invalid odometer unit'),
    engine: Yup.string().required('Engine condition is required'),
    transmission: Yup.string().required('Transmission condition is required'),
    suspension: Yup.string().required('Suspension condition is required'),
    brakes: Yup.string().required('Brakes condition is required'),
    ac: Yup.string().required('AC condition is required'),
    electronics: Yup.string().required('Electronics condition is required'),
    tyres: Yup.string().required('Tyres condition is required'),
    glass: Yup.string().required('Glass condition is required'),
    paint_quality: Yup.string().required('Paint quality is required'),
    interior_cleanliness: Yup.string().required('Interior cleanliness is required'),
    accident_diagram: Yup.mixed().nullable().test('accident-diagram-format', 'Invalid file format or size', function (value) {
      if (!value || value === '') return true; // Allow null or empty for optional field
      const validImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
      const maxSizeInMB = 5;
      return validImageTypes.includes(value.type) && value.size <= maxSizeInMB * 1024 * 1024;
    }),
    legal_report: Yup.mixed().test('legal-report-required', 'Legal report is required', function (value) {
      if (isEditMode && inspection?.legal_report && !removeLegalReport && !value) {
        return true;
      }
      if (!isEditMode && !value && !legalReportPreview) {
        return false;
      }
      if (isEditMode && removeLegalReport && !value && !legalReportPreview) {
        return false;
      }
      return true;
    }).test('legal-report-format', 'Invalid file format or size', function (value) {
      if (!value || typeof value === 'string') return true;
      const validTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];
      const maxSizeInMB = 5;
      return validTypes.includes(value.type) && value.size <= maxSizeInMB * 1024 * 1024;
    }),
  });

  const formik = useFormik({
    initialValues: {
      bike_make: '',
      bike_model: '',
      bike_trim: '',
      bike_year: '',
      vin: '',
      mileage: '',
      odometer: '',
      odometer_unit: 'km',
      engine: '',
      transmission: '',
      suspension: '',
      brakes: '',
      ac: '',
      electronics: '',
      tyres: '',
      glass: '',
      paint_quality: '',
      interior_cleanliness: '',
      accident_history: '',
      modifications: '',
      technician_notes: '',
      accident_diagram: null,
      legal_report: null,
      bike_id: isEditMode ? inspection?.bike?.id : id,
    },
    validationSchema,
    context: { isEditMode },
    onSubmit: async (values, { setSubmitting, setErrors }) => {
      setSubmitting(true);
      try {
        const formDataToSend = new FormData();
        Object.entries(values).forEach(([key, value]) => {
          if (value !== null && key !== 'accident_diagram' && key !== 'legal_report') {
            formDataToSend.append(`inspection[${key}]`, value);
          }
        });
        if (values.accident_diagram && values.accident_diagram !== '' && typeof values.accident_diagram !== 'string') {
          formDataToSend.append('inspection[accident_diagram]', values.accident_diagram);
        } else if (isEditMode && removeAccidentDiagram) {
          formDataToSend.append('inspection[accident_diagram]', '');
        }
        if (values.legal_report && values.legal_report !== '' && typeof values.legal_report !== 'string') {
          formDataToSend.append('inspection[legal_report]', values.legal_report);
        } else if (isEditMode && removeLegalReport) {
          formDataToSend.append('inspection[legal_report]', '');
        }
        if (isEditMode) {
          await dispatch(updateInspectionRequest({ id, data: formDataToSend }));
        } else {
          await dispatch(createInspectionRequest(formDataToSend));
        }
        navigate('/');
      } catch (error) {
        setErrors({ submit: error.message || `Failed to ${isEditMode ? 'update' : 'create'} inspection report. Please try again.` });
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    if (isEditMode && id) {
      dispatch(getInspectionDetailsRequest(id))
        .then(() => {})
        .catch((error) => {
          console.error('Failed to fetch inspection details:', error.message);
          formik.setErrors({ submit: 'Failed to load inspection details. Please try again.' });
        });
    }
  }, [dispatch, id, isEditMode]);

  useEffect(() => {
    if (isEditMode && inspection) {
      formik.setValues({
        bike_make: inspection.bike_make || '',
        bike_model: inspection.bike_model || '',
        bike_trim: inspection.bike_trim || '',
        bike_year: inspection.bike_year || '',
        vin: inspection.vin || '',
        mileage: inspection.mileage || '',
        odometer: inspection.odometer || '',
        odometer_unit: inspection.odometer_unit || 'km',
        engine: inspection.engine || '',
        transmission: inspection.transmission || '',
        suspension: inspection.suspension || '',
        brakes: inspection.brakes || '',
        ac: inspection.ac || '',
        electronics: inspection.electronics || '',
        tyres: inspection.tyres || '',
        glass: inspection.glass || '',
        paint_quality: inspection.paint_quality || '',
        interior_cleanliness: inspection.interior_cleanliness || '',
        accident_history: inspection.accident_history || '',
        modifications: inspection.modifications || '',
        technician_notes: inspection.technician_notes || '',
        accident_diagram: null, // Optional field, initialize as null
        legal_report: inspection.legal_report || null, // Preserve existing URL
        bike_id: inspection?.bike?.id || id,
      });
      setAccidentFileName(inspection.accident_diagram ? 'Existing Diagram' : null);
      setLegalFileName(inspection.legal_report ? 'Existing Report' : null);
      setRemoveAccidentDiagram(false);
      setRemoveLegalReport(false);
      if (inspection.legal_report) {
        setLegalReportPreview(inspection.legal_report); // Set preview for existing URL
      }
    }
  }, [inspection, isEditMode, id]);

  useEffect(() => {
    if (isEditMode && inspection?.bike_year) {
      setIsLoadingMakes(true);
      dispatch(getMakesRequest(inspection.bike_year))
        .then((response) => {
          if (!response.payload?.makes?.length) {
            console.warn(`No makes found for year: ${inspection.bike_year}`);
          }
        })
        .catch((error) => {
          console.error('Failed to fetch bike makes:', error.message);
        })
        .finally(() => setIsLoadingMakes(false));
    }
  }, [dispatch, isEditMode, inspection?.bike_year]);

  useEffect(() => {
    if (isEditMode && inspection?.bike_year && inspection?.bike_make) {
      setIsLoadingModels(true);
      dispatch(getModelsRequest(inspection.bike_year, inspection.bike_make))
        .then((response) => {
          if (!response.payload?.models?.length) {
            console.warn(`No models found for year: ${inspection.bike_year}, make: ${inspection.bike_make}`);
          }
        })
        .catch((error) => {
          console.error('Failed to fetch bike models:', error.message);
        })
        .finally(() => setIsLoadingModels(false));
    }
  }, [dispatch, isEditMode, inspection?.bike_year, inspection?.bike_make]);

  useEffect(() => {
    if (isEditMode && inspection?.bike_year && inspection?.bike_make && inspection?.bike_model) {
      setIsLoadingTrims(true);
      dispatch(getTrimsRequest(inspection.bike_year, inspection.bike_make, inspection.bike_model))
        .then((response) => {
          if (!response.payload?.trims?.length) {
            console.warn(
              `No trims found for year: ${inspection.bike_year}, make: ${inspection.bike_make}, model: ${inspection.bike_model}`
            );
          }
        })
        .catch((error) => {
          console.error('Failed to fetch bike trims:', error.message);
        })
        .finally(() => setIsLoadingTrims(false));
    }
  }, [dispatch, isEditMode, inspection?.bike_year, inspection?.bike_make, inspection?.bike_model]);

  useEffect(() => {
    if (!isEditMode || formik.values.bike_year !== inspection?.bike_year) {
      if (formik.values.bike_year) {
        setIsLoadingMakes(true);
        dispatch(getMakesRequest(formik.values.bike_year))
          .then((response) => {
            if (!response.payload?.makes?.length) {
              console.warn(`No makes found for year: ${formik.values.bike_year}`);
              formik.setValues((prev) => ({ ...prev, bike_make: '', bike_model: '', bike_trim: '' }));
            }
          })
          .catch((error) => {
            console.error('Failed to fetch bike makes:', error.message);
          })
          .finally(() => setIsLoadingMakes(false));
      }
    }
  }, [dispatch, formik.values.bike_year, isEditMode, inspection?.bike_year]);

  useEffect(() => {
    if (!isEditMode || formik.values.bike_year !== inspection?.bike_year || formik.values.bike_make !== inspection?.bike_make) {
      if (formik.values.bike_make && formik.values.bike_year) {
        setIsLoadingModels(true);
        dispatch(getModelsRequest(formik.values.bike_year, formik.values.bike_make))
          .then((response) => {
            if (!response.payload?.models?.length) {
              console.warn(`No models found for year: ${formik.values.bike_year}, make: ${formik.values.bike_make}`);
              formik.setValues((prev) => ({ ...prev, bike_model: '', bike_trim: '' }));
            }
          })
          .catch((error) => {
            console.error('Failed to fetch bike models:', error.message);
          })
          .finally(() => setIsLoadingModels(false));
      }
    }
  }, [dispatch, formik.values.bike_make, formik.values.bike_year, isEditMode, inspection?.bike_year, inspection?.bike_make]);

  useEffect(() => {
    if (
      !isEditMode ||
      formik.values.bike_year !== inspection?.bike_year ||
      formik.values.bike_make !== inspection?.bike_make ||
      formik.values.bike_model !== inspection?.bike_model
    ) {
      if (formik.values.bike_make && formik.values.bike_model && formik.values.bike_year) {
        setIsLoadingTrims(true);
        dispatch(getTrimsRequest(formik.values.bike_year, formik.values.bike_make, formik.values.bike_model))
          .then((response) => {
            if (!response.payload?.trims?.length) {
              console.warn(
                `No trims found for year: ${formik.values.bike_year}, make: ${formik.values.bike_make}, model: ${formik.values.bike_model}`
              );
              formik.setValues((prev) => ({ ...prev, bike_trim: '' }));
            }
          })
          .catch((error) => {
            console.error('Failed to fetch bike trims:', error.message);
          })
          .finally(() => setIsLoadingTrims(false));
      }
    }
  }, [
    dispatch,
    formik.values.bike_make,
    formik.values.bike_model,
    formik.values.bike_year,
    isEditMode,
    inspection?.bike_year,
    inspection?.bike_make,
    inspection?.bike_model,
  ]);

  const handleFileChange = (e, field) => {
    const file = e.target.files?.[0];
    setIsUploading(true);
    if (file) {
      const validImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
      const validDocTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];
      const maxSizeInMB = 5;

      if (field === 'accident_diagram' && !validImageTypes.includes(file.type)) {
        formik.setErrors({
          ...formik.errors,
          accident_diagram: 'Please upload a valid image (JPEG, PNG, or WEBP)',
        });
        setIsUploading(false);
        return;
      }
      if (field === 'legal_report' && !validImageTypes.concat(validDocTypes).includes(file.type)) {
        formik.setErrors({
          ...formik.errors,
          legal_report: 'Please upload a valid file (JPEG, PNG, WEBP, PDF, DOC, DOCX)',
        });
        setIsUploading(false);
        return;
      }
      if (file.size > maxSizeInMB * 1024 * 1024) {
        formik.setErrors({
          ...formik.errors,
          [field]: `File size must not exceed ${maxSizeInMB}MB`,
        });
        setIsUploading(false);
        return;
      }

      if (field === 'accident_diagram' && accidentDiagramUrlRef.current) {
        URL.revokeObjectURL(accidentDiagramUrlRef.current);
      }
      if (field === 'legal_report' && legalReportUrlRef.current) {
        URL.revokeObjectURL(legalReportUrlRef.current);
      }

      formik.setFieldValue(field, file);
      if (field === 'accident_diagram') {
        setAccidentFileName(file.name);
        const url = URL.createObjectURL(file);
        setAccidentDiagramPreview(url);
        accidentDiagramUrlRef.current = url;
        setRemoveAccidentDiagram(false);
      } else {
        setLegalFileName(file.name);
        if (file.type.startsWith('image/')) {
          const url = URL.createObjectURL(file);
          setLegalReportPreview(url);
          legalReportUrlRef.current = url;
        } else {
          setLegalReportPreview(file);
        }
        setRemoveLegalReport(false);
      }
      formik.setFieldError(field, undefined);
    } else {
      formik.setFieldValue(field, null);
      if (field === 'accident_diagram') {
        if (accidentDiagramUrlRef.current) {
          URL.revokeObjectURL(accidentDiagramUrlRef.current);
          accidentDiagramUrlRef.current = null;
        }
        setAccidentFileName(null);
        setAccidentDiagramPreview(null);
        setRemoveAccidentDiagram(true);
        const input = document.getElementById('accident-diagram-upload');
        if (input) input.value = '';
      } else {
        if (legalReportUrlRef.current) {
          URL.revokeObjectURL(legalReportUrlRef.current);
          legalReportUrlRef.current = null;
        }
        setLegalFileName(null);
        setLegalReportPreview(null);
        setRemoveLegalReport(true);
        const input = document.getElementById('legal-report-upload');
        if (input) input.value = '';
        if (!isEditMode || (isEditMode && !inspection?.legal_report)) {
          formik.setFieldError('legal_report', 'Legal report is required');
        }
      }
    }
    setIsUploading(false);
  };

  const removeFile = (field) => {
    formik.setFieldValue(field, null);
    if (field === 'accident_diagram') {
      if (accidentDiagramUrlRef.current) {
        URL.revokeObjectURL(accidentDiagramUrlRef.current);
        accidentDiagramUrlRef.current = null;
      }
      setAccidentFileName(null);
      setAccidentDiagramPreview(null);
      setRemoveAccidentDiagram(true);
      const input = document.getElementById('accident-diagram-upload');
      if (input) input.value = '';
    } else {
      if (legalReportUrlRef.current) {
        URL.revokeObjectURL(legalReportUrlRef.current);
        legalReportUrlRef.current = null;
      }
      setLegalFileName(null);
      setLegalReportPreview(null);
      setRemoveLegalReport(true);
      const input = document.getElementById('legal-report-upload');
      if (input) input.value = '';
      if (!isEditMode || (isEditMode && !inspection?.legal_report)) {
        formik.setFieldError('legal_report', 'Legal report is required');
      }
    }
  };

  useEffect(() => {
    return () => {
      if (accidentDiagramUrlRef.current) {
        URL.revokeObjectURL(accidentDiagramUrlRef.current);
      }
      if (legalReportUrlRef.current) {
        URL.revokeObjectURL(legalReportUrlRef.current);
      }
    };
  }, []);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">{isEditMode ? 'Edit Inspection Report' : 'Create Inspection Report'}</h2>
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-blue-800">Inspection Guidelines</h4>
              <ul className="text-sm text-blue-700 mt-1 list-disc list-inside">
                <li>Provide accurate details about the bike's condition</li>
                <li>Ensure VIN matches the bike being inspected</li>
                <li>Include all relevant inspection findings</li>
                <li>Be thorough in documenting any issues or repairs</li>
              </ul>
            </div>
          </div>
        </div>
        <form onSubmit={formik.handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bike Year *</label>
              <Select
                name="bike_year"
                options={modelYears}
                value={formik.values.bike_year ? { value: formik.values.bike_year, label: formik.values.bike_year } : null}
                onChange={(option) => {
                  formik.setFieldValue('bike_year', option ? option.value : '');
                  formik.setFieldValue('bike_make', '');
                  formik.setFieldValue('bike_model', '');
                  formik.setFieldValue('bike_trim', '');
                }}
                onBlur={() => formik.setFieldTouched('bike_year', true)}
                placeholder="Select a year"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.bike_year && formik.errors.bike_year}
              />
              {formik.touched.bike_year && formik.errors.bike_year && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.bike_year}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bike Make *</label>
              <Select
                name="bike_make"
                options={makes.map((make) => ({ value: make, label: make }))}
                value={formik.values.bike_make ? { value: formik.values.bike_make, label: formik.values.bike_make } : null}
                onChange={(option) => {
                  formik.setFieldValue('bike_make', option ? option.value : '');
                  formik.setFieldValue('bike_model', '');
                  formik.setFieldValue('bike_trim', '');
                }}
                onBlur={() => formik.setFieldTouched('bike_make', true)}
                placeholder={isLoadingMakes ? 'Loading makes...' : 'Select a make'}
                isSearchable
                isClearable
                isDisabled={!formik.values.bike_year || isLoadingMakes}
                styles={selectStyles}
                error={formik.touched.bike_make && formik.errors.bike_make}
              />
              {formik.touched.bike_make && formik.errors.bike_make && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.bike_make}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bike Model *</label>
              <Select
                name="bike_model"
                options={models.map((m) => ({ value: m, label: m }))}
                value={formik.values.bike_model ? { value: formik.values.bike_model, label: formik.values.bike_model } : null}
                onChange={(option) => {
                  formik.setFieldValue('bike_model', option ? option.value : '');
                  formik.setFieldValue('bike_trim', '');
                }}
                onBlur={() => formik.setFieldTouched('bike_model', true)}
                placeholder={isLoadingModels ? 'Loading models...' : 'Select a model'}
                isSearchable
                isClearable
                isDisabled={!formik.values.bike_make || isLoadingModels}
                styles={selectStyles}
                error={formik.touched.bike_model && formik.errors.bike_model}
              />
              {formik.touched.bike_model && formik.errors.bike_model && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.bike_model}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bike Trim *</label>
              <Select
                name="bike_trim"
                options={trims
                  .filter((t) => t && t.trim() !== '')
                  .map((t) => ({
                    value: t,
                    label: t,
                  }))}
                value={formik.values.bike_trim ? { value: formik.values.bike_trim, label: formik.values.bike_trim } : null}
                onChange={(option) => formik.setFieldValue('bike_trim', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('bike_trim', true)}
                placeholder={isLoadingTrims ? 'Loading trims...' : 'Select a trim'}
                isSearchable
                isClearable
                isDisabled={!formik.values.bike_model || isLoadingTrims}
                styles={selectStyles}
                error={formik.touched.bike_trim && formik.errors.bike_trim}
              />
              {formik.touched.bike_trim && formik.errors.bike_trim && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.bike_trim}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Transmission *</label>
              <Select
                name="transmission"
                options={TRANSMISSION_OPTIONS}
                value={formik.values.transmission ? TRANSMISSION_OPTIONS.find((opt) => opt.value === formik.values.transmission) : null}
                onChange={(option) => formik.setFieldValue('transmission', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('transmission', true)}
                placeholder="Select a transmission"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.transmission && formik.errors.transmission}
              />
              {formik.touched.transmission && formik.errors.transmission && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.transmission}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">VIN *</label>
              <input
                type="text"
                name="vin"
                value={formik.values.vin}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formik.touched.vin && formik.errors.vin ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="17-character VIN"
                maxLength={17}
              />
              {formik.touched.vin && formik.errors.vin && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.vin}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Fuel Consumption (L/100 km) *</label>
              <input
                type="number"
                name="mileage"
                value={formik.values.mileage}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formik.touched.mileage && formik.errors.mileage ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="e.g., 7.5"
              />
              {formik.touched.mileage && formik.errors.mileage && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.mileage}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Odometer Reading *</label>
              <input
                type="number"
                name="odometer"
                value={formik.values.odometer}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formik.touched.odometer && formik.errors.odometer ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="e.g., 50000"
              />
              {formik.touched.odometer && formik.errors.odometer && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.odometer}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Odometer Unit *</label>
              <select
                name="odometer_unit"
                value={formik.values.odometer_unit}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formik.touched.odometer_unit && formik.errors.odometer_unit ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
              >
                <option value="km">Kilometers</option>
                <option value="miles">Miles</option>
              </select>
              {formik.touched.odometer_unit && formik.errors.odometer_unit && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.odometer_unit}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Engine Condition *</label>
              <Select
                name="engine"
                options={ENGINE_OPTIONS}
                value={formik.values.engine ? ENGINE_OPTIONS.find((opt) => opt.value === formik.values.engine) : null}
                onChange={(option) => formik.setFieldValue('engine', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('engine', true)}
                placeholder="Select engine condition"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.engine && formik.errors.engine}
              />
              {formik.touched.engine && formik.errors.engine && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.engine}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Suspension *</label>
              <Select
                name="suspension"
                options={SUSPENSION_OPTIONS}
                value={formik.values.suspension ? SUSPENSION_OPTIONS.find((opt) => opt.value === formik.values.suspension) : null}
                onChange={(option) => formik.setFieldValue('suspension', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('suspension', true)}
                placeholder="Select suspension condition"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.suspension && formik.errors.suspension}
              />
              {formik.touched.suspension && formik.errors.suspension && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.suspension}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Brakes *</label>
              <Select
                name="brakes"
                options={BRAKES_OPTIONS}
                value={formik.values.brakes ? BRAKES_OPTIONS.find((opt) => opt.value === formik.values.brakes) : null}
                onChange={(option) => formik.setFieldValue('brakes', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('brakes', true)}
                placeholder="Select brakes condition"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.brakes && formik.errors.brakes}
              />
              {formik.touched.brakes && formik.errors.brakes && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.brakes}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">AC *</label>
              <Select
                name="ac"
                options={AC_OPTIONS}
                value={formik.values.ac ? AC_OPTIONS.find((opt) => opt.value === formik.values.ac) : null}
                onChange={(option) => formik.setFieldValue('ac', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('ac', true)}
                placeholder="Select AC condition"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.ac && formik.errors.ac}
              />
              {formik.touched.ac && formik.errors.ac && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.ac}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Electronics *</label>
              <Select
                name="electronics"
                options={ELECTRONICS_OPTIONS}
                value={formik.values.electronics ? ELECTRONICS_OPTIONS.find((opt) => opt.value === formik.values.electronics) : null}
                onChange={(option) => formik.setFieldValue('electronics', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('electronics', true)}
                placeholder="Select electronics condition"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.electronics && formik.errors.electronics}
              />
              {formik.touched.electronics && formik.errors.electronics && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.electronics}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tyres *</label>
              <Select
                name="tyres"
                options={TYRES_OPTIONS}
                value={formik.values.tyres ? TYRES_OPTIONS.find((opt) => opt.value === formik.values.tyres) : null}
                onChange={(option) => formik.setFieldValue('tyres', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('tyres', true)}
                placeholder="Select tyres condition"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.tyres && formik.errors.tyres}
              />
              {formik.touched.tyres && formik.errors.tyres && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.tyres}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Glass *</label>
              <Select
                name="glass"
                options={GLASS_OPTIONS}
                value={formik.values.glass ? GLASS_OPTIONS.find((opt) => opt.value === formik.values.glass) : null}
                onChange={(option) => formik.setFieldValue('glass', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('glass', true)}
                placeholder="Select glass condition"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.glass && formik.errors.glass}
              />
              {formik.touched.glass && formik.errors.glass && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.glass}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Paint Quality *</label>
              <Select
                name="paint_quality"
                options={PAINT_QUALITY_OPTIONS}
                value={formik.values.paint_quality ? PAINT_QUALITY_OPTIONS.find((opt) => opt.value === formik.values.paint_quality) : null}
                onChange={(option) => formik.setFieldValue('paint_quality', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('paint_quality', true)}
                placeholder="Select paint quality"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.paint_quality && formik.errors.paint_quality}
              />
              {formik.touched.paint_quality && formik.errors.paint_quality && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.paint_quality}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Interior Cleanliness *</label>
              <Select
                name="interior_cleanliness"
                options={INTERIOR_CLEANLINESS_OPTIONS}
                value={formik.values.interior_cleanliness ? INTERIOR_CLEANLINESS_OPTIONS.find((opt) => opt.value === formik.values.interior_cleanliness) : null}
                onChange={(option) => formik.setFieldValue('interior_cleanliness', option ? option.value : '')}
                onBlur={() => formik.setFieldTouched('interior_cleanliness', true)}
                placeholder="Select interior cleanliness"
                isSearchable
                isClearable
                styles={selectStyles}
                error={formik.touched.interior_cleanliness && formik.errors.interior_cleanliness}
              />
              {formik.touched.interior_cleanliness && formik.errors.interior_cleanliness && (
                <p className="text-red-500 text-sm mt-1">{formik.errors.interior_cleanliness}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Accident History</label>
              <input
                type="text"
                name="accident_history"
                value={formik.values.accident_history}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 border-gray-300 focus:ring-blue-500"
                placeholder="e.g., None, Minor"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Modifications</label>
              <input
                type="text"
                name="modifications"
                value={formik.values.modifications}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 border-gray-300 focus:ring-blue-500"
                placeholder="e.g., None, Aftermarket"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Technician Notes</label>
              <textarea
                name="technician_notes"
                value={formik.values.technician_notes}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 border-gray-300 focus:ring-blue-500"
                rows={4}
                placeholder="Additional notes about the inspection"
              />
            </div>
            <div className="mt-8 md:col-span-2">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Upload Accident Diagram</p>
                <p className="text-sm text-gray-600 mb-4">Add an image (JPEG, PNG, WEBP, up to 5MB) showing accident damage or repairs.</p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileChange(e, 'accident_diagram')}
                  className="hidden"
                  id="accident-diagram-upload"
                  disabled={isUploading}
                  aria-describedby="accident-diagram-error"
                />
                <label
                  htmlFor="accident-diagram-upload"
                  className={`bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer inline-flex items-center space-x-2 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Upload className="h-4 w-4" />
                  <span>{isUploading ? 'Uploading...' : 'Choose Accident Image'}</span>
                </label>
                {accidentFileName && (
                  <p className="text-sm text-gray-600 mt-2">Selected: {accidentFileName}</p>
                )}
                {formik.touched.accident_diagram && formik.errors.accident_diagram && (
                  <p id="accident-diagram-error" className="text-red-500 text-sm mt-2">{formik.errors.accident_diagram}</p>
                )}
              </div>
              {accidentDiagramPreview && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Uploaded Accident Diagram</h3>
                  <div className="relative w-full max-w-xs">
                    <img
                      src={accidentDiagramPreview}
                      alt="Accident diagram"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeFile('accident_diagram')}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      aria-label="Remove accident diagram"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              {isEditMode && inspection?.accident_diagram && !accidentDiagramPreview && !removeAccidentDiagram && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Existing Accident Diagram</h3>
                  <div className="relative w-full max-w-xs">
                    <img
                      src={inspection.accident_diagram}
                      alt="Existing accident diagram"
                      className="w-full h-32 object-cover rounded-lg"
                      onError={() => formik.setErrors({ accident_diagram: 'Failed to load existing diagram' })}
                    />
                    <button
                      type="button"
                      onClick={() => removeFile('accident_diagram')}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      aria-label="Remove existing accident diagram"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-8 md:col-span-2">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Upload Legal Technician Report {isEditMode ? '' : '*'}
                </p>
                <p className="text-sm text-gray-600 mb-4">Add a document (PDF, DOC, DOCX, JPEG, PNG, WEBP, up to 5MB).</p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => handleFileChange(e, 'legal_report')}
                  className="hidden"
                  id="legal-report-upload"
                  disabled={isUploading}
                  aria-describedby="legal-report-error"
                />
                <label
                  htmlFor="legal-report-upload"
                  className={`bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer inline-flex items-center space-x-2 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Upload className="h-4 w-4" />
                  <span>{isUploading ? 'Uploading...' : 'Choose Legal Report'}</span>
                </label>
                {legalFileName && (
                  <p className="text-sm text-gray-600 mt-2">Selected: {legalFileName}</p>
                )}
                {formik.touched.legal_report && formik.errors.legal_report && (
                  <p id="legal-report-error" className="text-red-500 text-sm mt-2">{formik.errors.legal_report}</p>
                )}
              </div>
              {legalReportPreview && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Uploaded Legal Technician Report</h3>
                  <div className="relative w-full max-w-xs">
                    {typeof legalReportPreview === 'string' ? (
                      <img
                        src={legalReportPreview}
                        alt="Legal technician report"
                        className="w-full h-32 object-cover rounded-lg"
                        onError={() => formik.setErrors({ legal_report: 'Failed to load uploaded report' })}
                      />
                    ) : (
                      <div className="w-full h-32 bg-gray-100 flex items-center justify-center rounded-lg">
                        <a
                          href={URL.createObjectURL(legalReportPreview)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center space-x-2"
                        >
                          <FileText className="h-6 w-6" />
                          <span>{legalFileName}</span>
                        </a>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile('legal_report')}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      aria-label="Remove legal report"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              {isEditMode && inspection?.legal_report && !legalReportPreview && !removeLegalReport && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Existing Legal Technician Report</h3>
                  <div className="relative w-full max-w-xs">
                    {inspection.legal_report.endsWith('.pdf') ||
                    inspection.legal_report.endsWith('.doc') ||
                    inspection.legal_report.endsWith('.docx') ? (
                      <div className="w-full h-32 bg-gray-100 flex items-center justify-center rounded-lg">
                        <a
                          href={inspection.legal_report}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center space-x-2"
                        >
                          <FileText className="h-6 w-6" />
                          <span>Existing Report</span>
                        </a>
                      </div>
                    ) : (
                      <img
                        src={inspection.legal_report}
                        alt="Existing legal report"
                        className="w-full h-32 object-cover rounded-lg"
                        onError={() => formik.setErrors({ legal_report: 'Failed to load existing report' })}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile('legal_report')}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      aria-label="Remove existing legal report"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors mt-6 disabled:bg-gray-400"
              disabled={formik.isSubmitting}
            >
              {formik.isSubmitting ? 'Submitting...' : isEditMode ? 'Update Report' : 'Submit Report'}
            </button>
          </div>
          {formik.errors.submit && <p className="text-red-500 text-sm mt-2 text-center">{formik.errors.submit}</p>}
        </form>
      </div>
    </div>
  );
};

export default InspectionForm;
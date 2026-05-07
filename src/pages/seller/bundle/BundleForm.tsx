import React, { useEffect, useState } from 'react';
import { Package, DollarSign, Bike as BikeIcon } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { getMyListingRequest, addBundleRequest, editBikeRequest } from '@/redux/slices/bikeSlice';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import BikeCard from './BikeCard';

interface Bike {
  id: string;
  make: string;
  model: string;
  price: number;
  images: string[];
  bike_status: string;
  is_bundle: boolean;
}

interface Bundle {
  id: string;
  bundle_name: string;
  starting_price: number;
  reserve_price: number;
  bundle_bike_ids: string[];
}

interface BundleFormProps {
  mode?: 'add' | 'edit';
}

const validationSchema = Yup.object({
  bundle_name: Yup.string()
    .required('Bundle name is required')
    .min(3, 'Bundle name must be at least 3 characters'),
  starting_price: Yup.number()
    .required('Starting Price is required')
    .min(0, 'Price must be non-negative')
    .test(
      'is-less-than-reserve',
      'Starting price must be lower than reserve price',
      function (value) {
        const { reserve_price } = this.parent;
        return reserve_price ? value < reserve_price : true;
      }
    )
    .typeError('Price must be a number'),
  reserve_price: Yup.number()
    .required('Reserve Price is required')
    .min(0, 'Price must be non-negative')
    .typeError('Price must be a number'),
});

const BundleForm: React.FC<BundleFormProps> = ({ mode = 'add' }) => {
  const { refreshData } = useApp();
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { bundleId } = useParams<{ bundleId?: string }>();
  const { myBikes } = useAppSelector((state: RootState) => state.bike);
  const [selectedBikes, setSelectedBikes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const bundle = location.state?.bike as Bundle | undefined;

  const [initialValues, setInitialValues] = useState({
    bundle_name: '',
    starting_price: '',
    reserve_price: '',
  });

  useEffect(() => {
    if (user && user.role === 'seller' && user.user_status !== 'verified') {
      navigate('/', { replace: true });
    } else {
      dispatch(getMyListingRequest());
      if (mode === 'edit' && bundle) {
        setInitialValues({
          bundle_name: bundle.bundle_name || '',
          starting_price: bundle.starting_price?.toString() || '',
          reserve_price: bundle.reserve_price?.toString() || '',
        });
        setSelectedBikes((bundle.bundle_bikes || []).map(bike => bike.id));
      }
    }
  }, [dispatch, user, navigate, mode, bundle]);

  if (!user || user.role !== 'seller' || user.user_status !== 'verified') {
    return null;
  }

  const myListing = Array.isArray(myBikes)
    ? myBikes.filter(
        (bike) =>
          !['active', 'pending', 'closing', 'sold'].includes(bike.bike_status) &&
          !bike.is_bundle &&
          bike.approved
      )
    : [];

  const handleBikeToggle = (id: string) => {
    setSelectedBikes((prev) =>
      prev.includes(id) ? prev.filter((bike) => bike !== id) : [...prev, id]
    );
  };

  const calculateTotal = (startingPrice: string): number => {
    if (startingPrice && !isNaN(Number(startingPrice))) {
      return Number(startingPrice);
    }
    const carsPrice = myListing
      .filter((bike) => selectedBikes.includes(bike.id))
      .reduce((sum, bike) => sum + (Number(bike.starting_price) || 0), 0);
    return carsPrice;
  };

  const handleSubmit = async (values: { bundle_name: string; starting_price: string, reserve_price: string }, { setSubmitting }: any) => {
    setFormError(null);
    if (selectedBikes.length < 2) {
      setFormError('Please select at least two bikes.');
      setSubmitting(false);
      return;
    }
    const data = new FormData();
    data.append('bike[bundle_name]', values.bundle_name);
    if (values.starting_price) {
      data.append('bike[starting_price]', values.starting_price);
    }
    if (values.reserve_price) {
      data.append('bike[reserve_price]', values.reserve_price);
    }
    selectedBikes.forEach((bikeId) => {
      data.append('bike[bundle_bike_ids][]', bikeId);
    });
    setLoading(true);
    try {
      const action = mode === 'edit' && bundleId ? editBikeRequest(bundleId, data) : addBundleRequest(data);
      await dispatch(action).then(() => {
        refreshData();
        navigate('/dashboard');
        setSelectedBikes([]);
        setSubmitting(false);
        setLoading(false);
      });
    } catch (error) {
      setFormError(`Failed to ${mode === 'edit' ? 'update' : 'create'} bundle. Please check the inputs.`);
      setSubmitting(false);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white border-b border-gray-200 mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold text-gray-900">{mode === 'edit' ? 'Edit Bike Bundle' : 'Create Bike Bundle'}</h1>
            <p className="text-gray-600">{mode === 'edit' ? 'Modify your existing bike bundle' : 'Build a custom bike bundle for your customers'}</p>
          </div>
        </div>
        {formError && (
          <div className="mb-6 p-4 bg-red-50 rounded-lg text-red-700">
            <svg className="h-5 w-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
            </svg>
            {formError}
          </div>
        )}
        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, isSubmitting }) => (
            <Form className="bg-white rounded-lg shadow p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bundle Name
                </label>
                <div className="relative max-w-sm">
                  <Package className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Field
                    type="text"
                    name="bundle_name"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter bundle name"
                  />
                </div>
                <ErrorMessage
                  name="bundle_name"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Bikes</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {myListing.map((bike) => (
                    <BikeCard
                      key={bike.id}
                      bike={bike}
                      checked={selectedBikes.includes(bike.id)}
                      onToggle={handleBikeToggle}
                    />
                  ))}
                </div>
                {myListing.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BikeIcon className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No bikes found</h3>
                    <p className="text-gray-600">You haven't listed any bikes yet.</p>
                  </div>
                )}
              </div>
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Starting Price</h2>
                <div className="relative max-w-xs">
                  <Field
                    type="number"
                    name="starting_price"
                    className="w-full pr-12 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter bundle start price"
                  />
                  <span className="absolute right-3 top-3 text-gray-400 text-xs font-medium">
                    MAD
                  </span>
                </div>
                <ErrorMessage
                  name="starting_price"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Reserve Price</h2>
                <div className="relative max-w-xs">
                  <Field
                    type="number"
                    name="reserve_price"
                    className="w-full pr-12 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter bundle reserve price"
                  />
                  <span className="absolute right-3 top-3 text-gray-400 text-xs font-medium">
                    MAD
                  </span>
                </div>
                <ErrorMessage
                  name="reserve_price"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>
              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Bundle Summary</h2>
                <p className="text-gray-700">
                  <strong>Bundle Name:</strong> {values.bundle_name || 'None'}
                </p>
                <p className="text-gray-700">
                  <strong>Bikes:</strong>{' '}
                  {selectedBikes.length > 0
                    ? selectedBikes
                        .map((id) => {
                          const bike = myBikes.find((bike) => bike.id === id);
                          return bike ? `${bike.make} ${bike.model}` : null;
                        })
                        .filter(Boolean)
                        .join(', ')
                    : 'None'}
                </p>
                <p className="text-lg font-bold text-gray-900 mt-4">
                  Total Start Price: {calculateTotal(values.starting_price).toLocaleString()} MAD
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting || loading}
                  className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300"
                >
                  {loading ? `${mode === 'edit' ? 'Updating' : 'Saving'} Bundle...` : `${mode === 'edit' ? 'Update' : 'Save'} Bundle`}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default BundleForm;
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bike, Mail, Lock, Eye, EyeOff, User, Phone, FileUp, FileText, File } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { registerRequest } from '../redux/slices/userSlice';
import { useAppDispatch } from '../hooks/reduxHooks';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

interface FormValues {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phone: string;
  nationalIdentity: File | null;
  role: 'buyer' | 'seller';
  sellerType: 'individual' | 'wholesaler' | 'garage';
  buyerType: 'individual' | 'wholesaler' | 'garage';
}

const validationSchema = Yup.object().shape({
  role: Yup.string()
    .oneOf(['buyer', 'seller'], 'Invalid role')
    .required('Role is required'),
  sellerType: Yup.string().when('role', {
    is: 'seller',
    then: () =>
      Yup.string()
        .oneOf(['individual', 'wholesaler', 'garage'], 'Invalid seller type')
        .required('Seller type is required'),
    otherwise: () => Yup.string().notRequired(),
  }),
  buyerType: Yup.string().when('role', {
    is: 'buyer',
    then: () =>
      Yup.string()
        .oneOf(['individual', 'wholesaler', 'garage'], 'Invalid buyer type')
        .required('Buyer type is required'),
    otherwise: () => Yup.string().notRequired(),
  }),
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  phone: Yup.string().required('Phone number is required'),
  nationalIdentity: Yup.mixed()
    .required('National Identity is required')
    .test('fileSize', 'File is too large (max 5MB)', (value) => {
      return !value || (value && value.size <= 5 * 1024 * 1024);
    })
    .test('fileType', 'Unsupported File Format', (value) => {
      return (
        !value ||
        (value &&
          ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(value.type))
      );
    }),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});

const Register: React.FC = () => {
  const { login } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  const initialValues: FormValues = {
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    nationalIdentity: null,
    role: 'buyer',
    sellerType: 'individual',
    buyerType: 'individual',
  };

  const handleSubmit = async (
    values: FormValues,
    { setSubmitting }: any
  ) => {
    setError('');
    const formData = new FormData();
    formData.append('user[first_name]', values.firstName);
    formData.append('user[last_name]', values.lastName);
    formData.append('user[email]', values.email);
    formData.append('user[password]', values.password);
    formData.append('user[password_confirmation]', values.confirmPassword);
    formData.append('user[role]', values.role);
    formData.append('user[phone]', values.phone);

    if (values.role === 'seller' && values.sellerType) {
      formData.append('user[seller_type]', values.sellerType);
    }

    if (values.role === 'buyer' && values.buyerType) {
      formData.append('user[buyer_type]', values.buyerType);
    }

    if (values.nationalIdentity && values.nationalIdentity instanceof window.File) {
      formData.append('user[national_identity]', values.nationalIdentity);
    } else {
      setError('Invalid national identity file.');
      setSubmitting(false);
      return;
    }

    try {
      await dispatch(registerRequest(formData)).then(()=>{
        navigate('/dashboard');
      })
    } catch (error) {
      setError(error.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[550px] w-full space-y-8 border bg-white p-4 rounded-lg">
        <div className="text-center">
          <Link to="/" className="flex items-center justify-center space-x-2 mb-6">
            <Bike className="h-12 w-12 text-blue-600" />
            <span className="text-3xl font-bold text-gray-900">Bikebid</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Create your account</h2>
          <p className="mt-2 text-sm text-gray-600">
            Or{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
              sign in to your existing account
            </Link>
          </p>
        </div>
        <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
          {({ values, isSubmitting, setFieldValue }) => (
            <Form className="mt-8 space-y-6">
              <div className="space-y-4">
                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Account Type</label>
                  <div className="mt-2 flex space-x-4">
                    {['buyer', 'seller'].map((role) => (
                      <label key={role} className="flex items-center">
                        <Field type="radio" name="role" value={role} className="mr-2" />
                        {role.charAt(0).toUpperCase() + role.slice(1)}
                      </label>
                    ))}
                  </div>
                  <ErrorMessage name="role" component="div" className="text-red-600 text-sm" />
                </div>
                {values.role === 'seller' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Seller Type</label>
                    <Field
                      as="select"
                      name="sellerType"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="individual">Private</option>
                      <option value="wholesaler">Wholesaler</option>
                      <option value="garage">Garage</option>
                    </Field>
                    <ErrorMessage name="sellerType" component="div" className="text-red-600 text-sm" />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Buyer Type</label>
                    <Field
                      as="select"
                      name="buyerType"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="individual">Private</option>
                      <option value="wholesaler">Wholesaler</option>
                      <option value="garage">Garage</option>
                    </Field>
                    <ErrorMessage name="buyerType" component="div" className="text-red-600 text-sm" />
                  </div>
                )}
                {/* Text Fields */}
                {[
                  { name: 'firstName', label: 'First Name', icon: <User /> },
                  { name: 'lastName', label: 'Last Name', icon: <User /> },
                  { name: 'email', label: 'Email', icon: <Mail />, type: 'email' },
                ].map(({ name, label, icon, type = 'text' }) => (
                  <div key={name}>
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
                    <div className="mt-1 relative">
                      {name === 'email' ? <Mail className="absolute left-3 top-4 h-5 w-5 text-gray-400 z-10"/> : <User className="absolute left-3 top-4 h-5 w-5 text-gray-400 z-10"/>}
                      
                      <Field
                        id={name}
                        name={name}
                        type={type}
                        className="appearance-none relative block w-full px-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder={label}
                      />
                    </div>
                    <ErrorMessage name={name} component="div" className="text-red-600 text-sm" />
                  </div>
                ))}
                {/* Phone Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <PhoneInput
                    country={'us'}
                    value={values.phone}
                    onChange={(phone) => setFieldValue('phone', phone)}
                    inputClass="!w-full !h-[50px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    containerClass="!w-full"
                    buttonClass="h-full"
                    disabled={isSubmitting}
                  />
                  <ErrorMessage name="phone" component="div" className="text-red-600 text-sm" />
                </div>
                {/* National Identity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    National Identity
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition ${
                      values.nationalIdentity
                        ? 'border-green-400 bg-green-50'
                        : 'border-gray-300 hover:border-blue-400'
                    }`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files[0];
                      if (file) {
                        setFieldValue('nationalIdentity', file);
                      }
                    }}
                    onClick={() => document.getElementById('nationalIdentityInput')?.click()}
                  >
                    {!values.nationalIdentity ? (
                      <div className="flex flex-col items-center">
                        <FileUp className="h-8 w-8 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500">
                          Drag & drop a file here, or click to select
                        </p>
                        <p className="text-xs text-gray-400">
                          PNG, JPG, WEBP, PDF (max 5MB)
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        {values.nationalIdentity.type.startsWith('image/') ? (
                          <img
                            src={URL.createObjectURL(values.nationalIdentity)}
                            alt="Preview"
                            className="max-h-40 object-contain rounded-md border mb-2"
                          />
                        ) : (
                          <div className="flex flex-col items-center">
                            <FileText className="h-12 w-12 text-red-500 mb-1" />
                            <p className="text-xs text-gray-700">
                              {values.nationalIdentity.name}
                            </p>
                          </div>
                        )}
                        <button
                          type="button"
                          className="text-sm text-red-600 hover:underline mt-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFieldValue('nationalIdentity', null);
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                  <input
                    id="nationalIdentityInput"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    style={{ display: 'none' }}
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      if (file) {
                        setFieldValue('nationalIdentity', file);
                      }
                    }}
                  />
                  <ErrorMessage
                    name="nationalIdentity"
                    component="div"
                    className="text-red-600 text-sm mt-1"
                  />
                </div>
                {/* Password Fields */}
                {[
                  {
                    name: 'password',
                    label: 'Password',
                    show: showPassword,
                    toggle: () => setShowPassword((prev) => !prev),
                  },
                  {
                    name: 'confirmPassword',
                    label: 'Confirm Password',
                    show: showConfirmPassword,
                    toggle: () => setShowConfirmPassword((prev) => !prev),
                  },
                ].map(({ name, label, show, toggle }) => (
                  <div key={name}>
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
                    <div className="mt-1 relative">
                      <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <Field
                        id={name}
                        name={name}
                        type={show ? 'text' : 'password'}
                        className="appearance-none relative block w-full px-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder={label}
                      />
                      <button
                        type="button"
                        onClick={toggle}
                        className="absolute left-3 top-3 h-5 w-5 text-gray-400 hover:text-gray-600"
                      >
                        {show ? <EyeOff /> : <Eye />}
                      </button>
                    </div>
                    <ErrorMessage name={name} component="div" className="text-red-600 text-sm" />
                  </div>
                ))}
              </div>
              {error && <div className="text-red-600 text-sm text-center">{error}</div>}
              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                    isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <LoadingSpinner size="small" color="white" inline />
                      <span>Creating account...</span>
                    </div>
                  ) : (
                    <span>Create account</span>
                  )}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default Register;
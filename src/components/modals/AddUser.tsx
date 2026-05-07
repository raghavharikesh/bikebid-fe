import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/hooks/reduxHooks';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import {
  AlertCircle,
  User,
  Mail,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { loadGoogleMapsScript } from '@/config/googleMaps';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { addUserRequest } from '@/redux/slices/admin/userSlice';

interface UserFormData {
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  password: string;
  wallet_access?: boolean;
}

const UserSchema = Yup.object().shape({
  first_name: Yup.string().required('First name is required'),
  last_name: Yup.string().required('Last name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  role: Yup.string().required('Role is required').oneOf(['technician', 'admin'], 'Invalid role'),
});

interface AddUserProps {
  isOpen: boolean;
  onClose: () => void;
  setAddUser: () => void;
  role: 'technician' | 'admin';
}

const AddUser: React.FC<AddUserProps> = ({ isOpen, onClose, role, setAddUser }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    loadGoogleMapsScript()
      .then(() => setScriptLoaded(true))
      .catch(console.error);
  }, []);

  const initialValues: UserFormData = {
    first_name: '',
    last_name: '',
    email: '',
    role: role,
    password: 'Password',
    wallet_access: false,
  };

  const handleSubmit = async (values: UserFormData, { setSubmitting, resetForm }: any) => {
    setFormError(null);
    setAddUser(true);
    const formData = new FormData();
    formData.append('user[first_name]', values.first_name);
    formData.append('user[last_name]', values.last_name);
    formData.append('user[email]', values.email);
    formData.append('user[role]', values.role);
    formData.append('user[password]', values.password);
    if (values.role === 'admin') {
      formData.append('user[wallet_access]', values.wallet_access ? 'true' : 'false');
    }

    try {
      await dispatch(addUserRequest(formData)).then(() => {
        resetForm();
        onClose();
        navigate('/');
      });
    } catch (error) {
      setFormError(`Failed to add ${values.role}. Please check the inputs.`);
    } finally {
      setSubmitting(false);
      setAddUser(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-40 flex">
      <div className="relative p-8 bg-white w-full max-w-md m-auto flex-col flex rounded-lg shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={24} />
        </button>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Add New {role.charAt(0).toUpperCase() + role.slice(1)}</h2>
          <p className="mt-2 text-sm text-gray-600">
            Enter {role} details to list them for service
          </p>
        </div>
        <Formik
          initialValues={initialValues}
          validationSchema={UserSchema}
          validateOnMount={true}
          validateOnBlur={true}
          onSubmit={handleSubmit}
        >
          {({ values, isSubmitting }) => (
            <Form className="mt-6 space-y-4">
              <div className="space-y-4">
                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">First Name</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 h-5 w-5 text-gray-400">
                      <User />
                    </span>
                    <Field
                      name="first_name"
                      type="text"
                      className="block w-full px-10 py-3 border border-gray-300 rounded-lg"
                      placeholder="First Name"
                    />
                  </div>
                  <ErrorMessage name="first_name" component="div" className="text-red-600 text-sm" />
                </div>
                {/* Last Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Name</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 h-5 w-5 text-gray-400">
                      <User />
                    </span>
                    <Field
                      name="last_name"
                      type="text"
                      className="block w-full px-10 py-3 border border-gray-300 rounded-lg"
                      placeholder="Last Name"
                    />
                  </div>
                  <ErrorMessage name="last_name" component="div" className="text-red-600 text-sm" />
                </div>
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 h-5 w-5 text-gray-400">
                      <Mail />
                    </span>
                    <Field
                      name="email"
                      type="email"
                      className="block w-full px-10 py-3 border border-gray-300 rounded-lg"
                      placeholder="Email"
                    />
                  </div>
                  <ErrorMessage name="email" component="div" className="text-red-600 text-sm" />
                </div>
                {/* Role (Hidden) */}
                <Field type="hidden" name="role" value={role} />
                {/* Wallet Access (for Admin only) */}
                {role === 'admin' && (
                  <div>
                    <label className="flex items-center space-x-2">
                      <Field
                        type="checkbox"
                        name="wallet_access"
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                      />
                      <span className="text-sm font-medium text-gray-700">Grant Wallet Access</span>
                    </label>
                  </div>
                )}
                <Field type="hidden" name="password" />
              </div>
              {formError && (
                <div className="text-red-600 text-sm text-center">
                  <AlertCircle className="h-5 w-5 inline-block mr-2" />
                  {formError}
                </div>
              )}
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 px-4 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700"
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <LoadingSpinner size="small" color="white" inline />
                      <span>Adding...</span>
                    </div>
                  ) : (
                    <span>Add {role.charAt(0).toUpperCase() + role.slice(1)}</span>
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

export default AddUser;
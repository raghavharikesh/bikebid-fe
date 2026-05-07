import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bike, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { loginRequest, forgotPasswordRequest } from '@/redux/slices/userSlice';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import LoadingSpinner from '@/components/common/LoadingSpinner';


const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [formError, setFormError] = useState('');
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const LoginSchema = Yup.object().shape({
    email: Yup.string().email('Invalid email').required('Email is required'),
    password: Yup.string().required('Password is required'),
  });

  const ForgotPasswordSchema = Yup.object().shape({
    email: Yup.string().email('Invalid email').required('Email is required'),
  });

  const initialValues = {
    email: '',
    password: '',
  };

  const handleLoginSubmit = async (values: typeof initialValues) => {
    setFormError('');
    const payload = {
      user: {
        email: values.email,
        password: values.password,
      },
    };

    try {
      await dispatch(loginRequest(payload)).then((item) => {
        if(item?.user){
          if (item?.user?.role === 'admin') {
            navigate('/');
          } else if (item?.user?.role === 'technician') {
            navigate('/');
          } else {
            navigate('/auctions');
          }
        }
      });
    } catch (error) {
      setFormError('Invalid email or password');
    }
  };

  const handleForgotPassword = async (values: { email: string }) => {
    setFormError('');

    const payload = {
      api_v1_user: {
        email: values.email,
      },
    };

    try {
      // Replace with your actual forgot password logic
      await dispatch(forgotPasswordRequest(payload));
      // setMode('login');
    } catch (error) {
      setFormError('Unable to send reset email. Please try again.');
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
          <h2 className="text-3xl font-bold text-gray-900">
            {mode === 'login' ? 'Sign in to your account' : 'Forgot your password?'}
          </h2>
          {mode === 'login' && (
            <p className="mt-2 text-sm text-gray-600">
              Or{' '}
              <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
                create a new account
              </Link>
            </p>
          )}
        </div>

        <Formik
          initialValues={initialValues}
          validationSchema={mode === 'login' ? LoginSchema : ForgotPasswordSchema}
          onSubmit={(values, { setSubmitting }) => {
            if (mode === 'login') {
              handleLoginSubmit(values).finally(() => setSubmitting(false));
            } else {
              handleForgotPassword(values).finally(() => setSubmitting(false));
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email address
                  </label>
                  <div className="mt-1 relative">
                    <Mail className="absolute left-3 top-4 h-5 w-5 text-gray-400 z-10" />
                    <Field
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className="appearance-none relative block w-full px-10 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your email"
                    />
                  </div>
                  <ErrorMessage name="email" component="div" className="text-red-600 text-sm mt-1" />
                </div>

                {mode === 'login' && (
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <div className="mt-1 relative">
                      <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <Field
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        className="appearance-none relative block w-full px-10 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        className="absolute left-3 top-3 h-5 w-5 text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </button>
                    </div>
                    <ErrorMessage name="password" component="div" className="text-red-600 text-sm mt-1" />
                  </div>
                )}
              </div>

              {formError && (
                <div className="text-red-600 text-sm text-center">{formError}</div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <LoadingSpinner size="small" color="white" inline/>
                      <span>{mode === 'login' ? 'Signing in...' : 'Sending...'}</span>
                    </div>
                  ) : (
                    <span>{mode === 'login' ? 'Sign in' : 'Send Reset Link'}</span>
                  )}
                </button>
              </div>

              <div className="text-center">
                {mode === 'login' ? (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-sm text-blue-600 hover:text-blue-500"
                  >
                    Forgot your password?
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-sm text-blue-600 hover:text-blue-500"
                  >
                    Back to login
                  </button>
                )}
              </div>
            </Form>
          )}
        </Formik>
      </div>

    </div>
  );
};

export default Login;

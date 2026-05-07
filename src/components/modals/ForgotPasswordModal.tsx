// components/modals/ResetPasswordModal.tsx
import React from 'react';
import Modal from '../ui/Modal';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Lock } from 'lucide-react';
import { useAppDispatch } from '../../hooks/reduxHooks';
import { forgotPasswordUpdate } from '../../redux/slices/userSlice';
import LoadingSpinner from '../common/LoadingSpinner';

interface Props {
  token: string;
  isOpen: boolean;
  onClose: () => void;
}

const ResetPasswordSchema = Yup.object().shape({
  password: Yup.string().min(6, 'Minimum 6 characters').required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Confirm Password is required'),
});

const ForgotPasswordModal: React.FC<Props> = ({ token, isOpen, onClose }) => {
  const dispatch = useAppDispatch();

  const handleSubmit = async (values: { password: string; confirmPassword: string }) => {

    const payload = {
      "api_v1_user": {
          reset_password_token: token,
          password: values?.password,
          password_confirmation: values?.confirmPassword
        }
    };

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await dispatch(forgotPasswordUpdate(payload)).then(()=>{
        const url = new URL(window.location.href);
        url.searchParams.delete("reset_password_token");
        window.history.replaceState({}, document.title, url.pathname + url.search);

        onClose();
      });
    } catch (error) {
      console.error('Reset failed', error);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reset Password">
      <Formik
        initialValues={{ password: '', confirmPassword: '' }}
        validationSchema={ResetPasswordSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5">
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Field
                name="password"
                type="password"
                placeholder="New password"
                className="w-full px-10 py-3 border border-gray-300 rounded-lg"
              />
              <ErrorMessage name="password" component="div" className="text-red-600 text-sm mt-1" />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Field
                name="confirmPassword"
                type="password"
                placeholder="Confirm password"
                className="w-full px-10 py-3 border border-gray-300 rounded-lg"
              />
              <ErrorMessage name="confirmPassword" component="div" className="text-red-600 text-sm mt-1" />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center items-center py-3 px-4 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <div className="flex items-center space-x-2">
                {isSubmitting && <LoadingSpinner size="small" color="white" inline />}
                <span>Reset Password</span>
              </div>
            </button>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default ForgotPasswordModal;

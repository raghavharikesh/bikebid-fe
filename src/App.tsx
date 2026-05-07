import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { AppProvider } from '@/contexts/AppContext';
import RedirectIfAuthenticated from '@/components/RedirectIfAuthenticated';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import ScrollToTop from '@/components/common/ScrollToTop';

import { HowItWorks } from '@/pages/HowItWorks';
import { About } from '@/pages/About';
import { Contact } from '@/pages/Contact';

// Pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Auctions from '@/pages/Auctions';
import Notifications from '@/pages/Notifications';
import Dashboard from '@/pages/Dashboard';
import HomePage from '@/pages/HomePage';
import BikeDetails from '@/pages/BikeDetails';
import Wallet from '@/pages/Wallet';
import Reviews from '@/pages/Reviews';
import Disputes from '@/pages/Disputes';
import Inspections from '@/pages/Inspections';
import InspectionForm from '@/pages/inspection/InspectionForm';
import Unauthorized from '@/pages/Unauthorized';
import ForgotPasswordModal from '@/components/modals/ForgotPasswordModal';

// Role-specific pages
import BuyerDashboard from '@/pages/buyer/BuyerDashboard';
import SellerDashboard from '@/pages/seller/SellerDashboard';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import Technicians from '@/pages/technician/Technicians';
import AddBike from '@/pages/seller/bike/AddBike';
import BundleForm from '@/pages/seller/bundle/BundleForm';
// import MyListings from '@/pages/seller/MyListings';
import Profile from '@/pages/Profile';
import LiveBids from '@/pages/LiveBids';
import Settings from '@/pages/Settings';
import { ToastContainer } from 'react-toastify';
//redux
import { userConfirmationRequest } from '@/redux/slices/userSlice';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';

function App() {
  const dispatch = useAppDispatch()
  const params = new URLSearchParams(window.location.search);
  const confirmationToken = params.get('confirmation_token');
  const forgotPasswordToken = params.get('reset_password_token');

  const [showModal, setShowModal] = useState(false);

  // verify email confimation token
  useEffect(() => {
    // Email confirmation
    if (confirmationToken) {
      dispatch(userConfirmationRequest(confirmationToken)).then((res: any) => {
        if (res?.token) {
          // dispatch(getUserProfile());
          // const url = new URL(window.location.href);
          // url.searchParams.delete("confirmation_token");
          // window.history.replaceState({}, document.title, url.pathname + url.search);
        }
      });
    }

    // Forgot password modal
    if (forgotPasswordToken) {
      setShowModal(true);
    }

    // Load user if already logged in
    // if (localStorage.getItem("accessToken")) {
    //   dispatch(getUserProfile());
    // }
  }, [dispatch, confirmationToken, forgotPasswordToken]);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppProvider>
          <Router>
            <div className="min-h-screen bg-gray-100">
              <ScrollToTop/>
              <ToastContainer position="top-right" autoClose={3000} />
              <Routes>
                {/* Public routes */}
                <Route
                  path="/login"
                  element={
                    <RedirectIfAuthenticated>
                      <Login />
                    </RedirectIfAuthenticated>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <RedirectIfAuthenticated>
                      <Register />
                    </RedirectIfAuthenticated>
                  }
                />
                <Route path="/unauthorized" element={<Unauthorized />} />

                <Route path="/how-it-works" element={
                  <>
                    <Header />
                    <HowItWorks />
                    <Footer />
                  </>
                } />
                <Route path="/about" element={
                  <>
                    <Header />
                    <About />
                    <Footer />
                  </>
                } />
                <Route path="/contact" element={
                  <>
                    <Header />
                    <Contact />
                    <Footer />
                  </>
                } />
                <Route path="/" element={
                  <>
                    <Header />
                    <HomePage />
                    <Footer />
                  </>
                } />

                <Route path="/auctions" element={
                  <>
                    <Header />
                    <Auctions />
                    <Footer />
                  </>
                } />

                <Route path="/notifications" element={
                  <>
                    <Header />
                    <Notifications />
                    <Footer />
                  </>
                } />

                <Route path="/bike/:id" element={
                  <>
                    <Header />
                    <BikeDetails />
                    <Footer />
                  </>
                } />

                {/* Protected routes */}
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <Dashboard />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                <Route path="/profile" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <Profile />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                <Route path="/settings" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <Settings />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                <Route path="/bike/:id/bids" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <LiveBids />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />
                
                <Route path="/wallet" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <Wallet />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />
                
                <Route path="/reviews" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <Reviews />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />
                
                {/*<Route path="/disputes" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <Disputes />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />*/}
                
                <Route path="/inspections" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <Inspections />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                <Route path="/create-inspection/:id" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <InspectionForm />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                <Route path="/edit-inspection/:id" element={
                  <ProtectedRoute>
                    <>
                      <Header />
                      <InspectionForm />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />
                
                {/* Role-specific routes */}
                <Route path="/buyer" element={
                  <ProtectedRoute allowedRoles={['buyer']}>
                    <>
                      <Header />
                      <BuyerDashboard />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />
                
                <Route path="/seller" element={
                  <ProtectedRoute allowedRoles={['seller']}>
                    <>
                      <Header />
                      <SellerDashboard />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                {/*<Route path="/my-bikes" element={
                  <ProtectedRoute allowedRoles={['seller']}>
                    <>
                      <Header />
                      <MyListings />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />*/}

                <Route
                  path="/seller/add-bundle"
                  element={
                    <ProtectedRoute allowedRoles={['seller']}>
                      <>
                        <Header />
                        <BundleForm mode="add" />
                        <Footer />
                      </>
                    </ProtectedRoute>
                  }
                />
                {/* Route for editing a bundle */}
                <Route
                  path="/seller/edit-bundle/:bundleId"
                  element={
                    <ProtectedRoute allowedRoles={['seller']}>
                      <>
                        <Header />
                        <BundleForm mode="edit" />
                        <Footer />
                      </>
                    </ProtectedRoute>
                  }
                />

                <Route path="/seller/add-bike" element={
                  <ProtectedRoute allowedRoles={['seller']}>
                    <>
                      <Header />
                      <AddBike />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                <Route path="/seller/edit-bike/:id" element={
                  <ProtectedRoute allowedRoles={['seller']}>
                    <>
                      <Header />
                      <AddBike isEdit={true} />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                <Route path="/technicians" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <>
                      <Header />
                      <Technicians />
                      <Footer />
                    </>
                  </ProtectedRoute>
                } />

                {/* Catch all */}
                <Route path="*" element={
                  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                      <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                      <p className="text-gray-600 mb-4">Page not found</p>
                      <a href="/" className="text-blue-600 hover:text-blue-700">
                        Go back home
                      </a>
                    </div>
                  </div>
                } />
              </Routes>
              <ForgotPasswordModal
                token={forgotPasswordToken}
                isOpen={showModal}
                onClose={() => setShowModal(false)}
              />
            </div>
          </Router>
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
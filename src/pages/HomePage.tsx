import React from 'react';
import LandingPage from '@/pages/LandingPage';
import Auctions from '@/pages/Auctions';
import Dashboard from '@/pages/Dashboard';
import { useAuth } from '@/contexts/AuthContext';

const HomePage: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <LandingPage />;
  }

  switch (user?.role) {
    case 'buyer':
      return <Auctions />;
    case 'seller':
      return <Auctions />;
    case 'admin':
      return <Dashboard />;
    case 'technician':
      return <Dashboard />;
    default:
      return <Auctions />;
  }
};

export default HomePage;

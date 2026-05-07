import React from 'react';
import BuyerDashboard from '@/pages/buyer/BuyerDashboard';
import SellerDashboard from '@/pages/seller/SellerDashboard';
import AdminDash from '@/pages/admin/AdminDash';
import TechnicianDashboard from '@/pages/technician/TechnicianDashboard';
import { useAuth } from '@/contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  switch (user.role) {
    case 'buyer':
      return <BuyerDashboard />;
    case 'seller':
      return <SellerDashboard />;
    case 'admin':
      return <AdminDash />;
    case 'technician':
      return <TechnicianDashboard />;
    default:
      return <BuyerDashboard />;
  }
};

export default Dashboard;

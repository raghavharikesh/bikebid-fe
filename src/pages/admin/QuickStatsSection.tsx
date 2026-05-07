import React, { useMemo } from 'react';
import { Users, Bike, DollarSign } from 'lucide-react';
import QuickStatCard from '@/components/ui/QuickStatCard';
import Spinner from '@/components/common/Spinner';
import { DashboardData } from '@/type';

interface QuickStatsSectionProps {
  dashboardData: DashboardData | null;
  loading: boolean;
  setActiveTab: (tab: 'users' | 'bikes') => void;
  setShowSoldBikes: (show: boolean) => void;
  setShowPendingApprovals: (show: boolean) => void;
}

const QuickStatsSection: React.FC<QuickStatsSectionProps> = ({ dashboardData, loading, setActiveTab, setShowSoldBikes, setShowPendingApprovals }) => {

  const handleRevenueClick = () => {
    setActiveTab('bikes');
    setShowSoldBikes(true);
  }

  const handleTotalBikesClick = () => {
    setActiveTab('bikes');
    setShowSoldBikes(false);
  }

  const stats = useMemo(
    () => [
      {
        icon: <Users className="h-8 w-8 text-blue-600" />,
        title: 'Total Users',
        value: dashboardData?.users_count?.toLocaleString() || '0',
        onClick: () => {
          setActiveTab('users');
          setShowPendingApprovals(false);
        }
      },
      {
        icon: <Bike className="h-8 w-8 text-green-600" />,
        title: 'Total Bikes',
        value: dashboardData?.bikes_count || '0',
        onClick: () => handleTotalBikesClick(),
      },
      {
        icon: <DollarSign className="h-8 w-8 text-orange-600" />,
        title: 'Total Revenue',
        value: `${dashboardData?.total_revenue || '0'} MAD`,
        onClick: () => handleRevenueClick(),
      },
    ],
    [dashboardData]
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {loading ? (
        <Spinner />
      ) : (
        stats.map((stat, index) => <QuickStatCard key={index} {...stat} />)
      )}
    </div>
  );
};

export default QuickStatsSection;
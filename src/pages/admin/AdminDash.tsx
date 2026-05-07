import React, { useEffect, useCallback, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { getDashboardDataRequest } from '@/redux/slices/admin/dashboardSlice';
import DashboardHeader from './DashboardHeader';
import TabNavigation from './TabNavigation';
import OverviewTab from './OverviewTab';
import UsersTab from './UsersTab';
import WalletTransactionsTab from './WalletTransactionsTab';
import BikesTab from './BikesTab';
import ClosingBikesTab from './ClosingBikesTab';
import DisputesTab from './DisputesTab';
import TechniciansTab from './TechniciansTab';
import InspectionsTab from './InspectionsTab';
import QuickStatsSection from './QuickStatsSection';
import AlertsSection from './AlertsSection';
import WarehouseInspectionsTab from './WarehouseInspectionsTab';
import ActivityModal from './ActivityModal';
import { useApp } from '@/contexts/AppContext';
import { Activity } from '@/type';

const AdminDashboard: React.FC = () => {
  const { bikes, bikesLoading } = useApp();
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const { dashboardData, loading: dashboardLoading } = useAppSelector((state) => state.dashboardAdmin);

  const [activeTab, setActiveTab] = useState<
    'overview' | 'admin users' | 'users' | 'wallet Transactions' | 'bikes' | 'closing' | 'disputes' | 'technicians' | 'inspections' | 'warehouse Inspections'
  >('overview');
  const [pendingInspections, setPendingInspections] = useState(0);
  const [showSoldBikes, setShowSoldBikes] = useState(false);
  const [showPendingApprovals, setShowPendingApprovals] = useState(false);
  const [showActiveDisputes, setShowActiveDisputes] = useState(false);
  const [showPendingInspections, setShowPendingInspections] = useState(false);

  const fetchDashData = useCallback(async () => {
    if (dashboardData) return;

    try {
      await dispatch(getDashboardDataRequest());
    } catch (err) {
      console.log('Failed to fetch dashboard data. Please try again.');
    } finally {
    }
  }, [dispatch, dashboardData]);

  useEffect(() => {
    if (activeTab !== 'bikes') {
      setShowSoldBikes(false);
    }
    if (activeTab !== 'users') {
      setShowPendingApprovals(false);
    }
    if (activeTab !== 'disputes') {
      setShowActiveDisputes(false);
    }
    if (activeTab !== 'disputes') {
      setShowPendingInspections(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchDashData();
  }, [fetchDashData]);

  const allTabs = [
    'overview',
    'admin users',
    'users',
    'wallet Transactions',
    'bikes',
    'closing',
    'disputes',
    'technicians',
    'inspections',
    'warehouse Inspections',
  ];

  const getTabs = (user) => {
    if (user.role === 'admin' && !user.super_admin) {
      return allTabs.filter(tab => tab !== 'wallet Transactions');
    }
    return allTabs;
  };

  const tabs = getTabs(user);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <DashboardHeader onToggleUserMenu={() => {}} />

      {/* Main Content */}
      <main
        className="
          flex-1
          w-full
          mx-auto
          px-3 sm:px-4 md:px-6 lg:px-8
          py-4 sm:py-6
          max-w-full sm:max-w-5xl md:max-w-6xl lg:max-w-7xl
        "
      >
        {/* Quick Stats */}
        <div className="mb-4 sm:mb-6">
          <QuickStatsSection
            dashboardData={dashboardData}
            loading={dashboardLoading}
            setActiveTab={setActiveTab}
            setShowSoldBikes={setShowSoldBikes}
            setShowPendingApprovals={setShowPendingApprovals}
          />
        </div>

        {/* Alerts */}
        <div className="mb-4 sm:mb-6">
          <AlertsSection
            dashboardData={dashboardData}
            setActiveTab={setActiveTab}
            setShowPendingApprovals={setShowPendingApprovals}
            setShowActiveDisputes={setShowActiveDisputes}
            setShowPendingInspections={setShowPendingInspections}
          />
        </div>

        {/* Main Card Section */}
        <div className="bg-white rounded-lg shadow mb-8 overflow-hidden border border-gray-100">

          {/* Scrollable Tab Navigation */}
          <div className="overflow-x-auto scrollbar-hide">
            <div className="min-w-max flex">
              <TabNavigation
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                tabs={tabs}
              />
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">
            {activeTab === 'overview' && (
              <OverviewTab
                setActiveTab={setActiveTab}
                dashboardData={dashboardData}
              />
            )}

            {['admin users', 'users'].includes(activeTab) && (
              <UsersTab
                walletAccess={!!user?.wallet_access}
                activeTab={activeTab}
                showPendingApprovals={showPendingApprovals}
              />
            )}

            {user.super_admin && activeTab === 'wallet Transactions' && (
              <WalletTransactionsTab />
            )}

            {activeTab === 'bikes' && (
              <BikesTab
                bikes={bikes}
                user={user}
                bikesLoading={bikesLoading}
                showSoldBikes={showSoldBikes}
              />
            )}

            {activeTab === 'closing' && (
              <ClosingBikesTab
                bikes={bikes}
                user={user}
                bikesLoading={bikesLoading}
              />
            )}

            {activeTab === 'disputes' && (
              <DisputesTab showActiveDisputes={showActiveDisputes} />
            )}

            {activeTab === 'technicians' && <TechniciansTab />}

            {activeTab === 'inspections' && (
              <InspectionsTab
                activeTab={activeTab}
                showPendingInspections={showPendingInspections}
              />
            )}

            {activeTab === 'warehouse Inspections' && (
              <WarehouseInspectionsTab bikes={bikes} user={user} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
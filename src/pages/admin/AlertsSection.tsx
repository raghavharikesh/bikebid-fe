import React, { useMemo } from 'react';
import { AlertCircle, Clock } from 'lucide-react';
import AlertCard from '@/components/ui/AlertCard';
import { DashboardData } from '@/type';

interface AlertsSectionProps {
  dashboardData: DashboardData | null;
  setActiveTab: (tab: 'users' | 'disputes' | 'inspections') => void;
  setShowPendingApprovals: (show: boolean) => void;
  setShowActiveDisputes: (show: boolean) => void;
  setShowPendingInspections: (show: boolean) => void;
}

const AlertsSection: React.FC<AlertsSectionProps> = ({ dashboardData, setActiveTab, setShowPendingApprovals, setShowActiveDisputes, setShowPendingInspections }) => {

  const handlePendingApprovalsClick = () => {
    setActiveTab('users');
    setShowPendingApprovals(true);
  }

  const handleActiveDisputesClick = () => {
    setActiveTab('disputes');
    setShowActiveDisputes(true);
  }

  const handlePendingInspectionsClick = () => {
    setActiveTab('inspections');
    setShowPendingInspections(true);
  }

  const alerts = useMemo(
    () => [
      {
        icon: <AlertCircle className="h-6 w-6 text-yellow-600" />,
        title: 'Pending Approvals',
        value: dashboardData?.pending_users_approvals || 0,
        borderColor: 'border-yellow-400',
        onClick: () => handlePendingApprovalsClick(),
      },
      {
        icon: <AlertCircle className="h-6 w-6 text-red-600" />,
        title: 'Active Disputes',
        value: dashboardData?.active_disputes || 0,
        borderColor: 'border-red-400',
        onClick: () => handleActiveDisputesClick(),
      },
      {
        icon: <Clock className="h-6 w-6 text-blue-600" />,
        title: 'Pending Inspections',
        value: dashboardData?.pending_inspections || 0,
        borderColor: 'border-blue-400',
        onClick: () => handlePendingInspectionsClick(),
      },
    ],
    [dashboardData]
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {alerts.map((alert, index) => (
        <AlertCard key={index} {...alert} />
      ))}
    </div>
  );
};

export default AlertsSection;
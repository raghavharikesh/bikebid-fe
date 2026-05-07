import React from 'react';
import { Link } from 'react-router-dom';
import { Settings } from 'lucide-react';

interface DashboardHeaderProps {
  onToggleUserMenu: () => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onToggleUserMenu }) => {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600">Manage your Bikebid platform</p>
          </div>
          <Link
            to="/settings"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            onClick={onToggleUserMenu}
            aria-label="Go to settings"
          >
            <Settings className="h-4 w-4 mr-2" />
            <span>Settings</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
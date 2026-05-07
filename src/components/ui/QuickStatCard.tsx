import React from 'react';

interface QuickStatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  onClick?: () => void;
}

const QuickStatCard: React.FC<QuickStatCardProps> = ({ icon, title, value, onClick }) => (
  <div
    className="bg-white p-6 rounded-lg shadow cursor-pointer hover:bg-gray-50 transition"
    onClick={onClick}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
  >
    <div className="flex items-center">
      {icon}
      <div className="ml-4">
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  </div>
);

export default QuickStatCard;
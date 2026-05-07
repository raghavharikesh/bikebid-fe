import React from 'react';

interface AlertCardProps {
  icon: React.ReactNode;
  title: string;
  value: number;
  borderColor: string;
  onClick?: () => void;
}

const AlertCard: React.FC<AlertCardProps> = ({ icon, title, value, borderColor, onClick }) => (
  <div
    className={`bg-white p-6 rounded-lg shadow border-l-4 ${borderColor} cursor-pointer hover:bg-gray-50 transition`}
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

export default AlertCard;
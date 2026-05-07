import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Eye, Lock, Unlock } from 'lucide-react';
import AddUser from '@/components/modals/AddUser';
import TechnicianActivity from '@/components/modals/TechnicianActivity';
import { Technician } from '@/type';

// Define component props
interface TechnicianProps {
  inspectionsList: Technician[];
  handleBlocked: (id: number) => void;
  isLoading: boolean;
}

const Technicians: React.FC<TechnicianProps> = ({ techniciansList, handleBlocked, isLoading, setAddUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [technicianId, setTechnicianId] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleView = (techId) => {
    setTechnicianId(techId);
    setIsModalOpen(true);
  };

  const handleAddTech = () => {
    setIsAddModalOpen(true);
  }

  const handleAddTechClose = () => {
    setIsAddModalOpen(false);
  }

  const handleToggleBlock = useCallback(
    async (id: number, user_status: string) => {
      try {
        await handleBlocked(id, user_status);
      } catch (err) {
        console.error('Failed to toggle block status:', err);
      }
    },
    [handleBlocked]
  );

  const formatTechnicianStatus = (status?: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      technician_active: { label: 'Active', color: 'bg-green-100 text-green-800' },
      technician_draft: { label: 'Draft', color: 'bg-blue-100 text-blue-800' },
    };
    return statusMap[status || ''] || { label: '—', color: 'bg-gray-100 text-gray-800' };
  };

  function formatStatus(userStatus: string, technicianStatus: string) {
    if (userStatus === "blocked") {
      return { label: "Blocked", color: "bg-red-100 text-red-800" };
    }

    switch (technicianStatus) {
      case "technician_draft":
        return { label: "Draft", color: "bg-yellow-100 text-yellow-800" };
      case "technician_active":
        return { label: "Active", color: "bg-green-100 text-green-800" };
      default:
        return { label: "Pending", color: "bg-gray-100 text-gray-800" };
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-gray-900">Technician Management</h3>
        <button
          onClick={handleAddTech}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          Add Technician
        </button>
      </div>

      {/* No data case */}
      {!techniciansList?.length ? (
        <div className="text-center text-gray-600">No Technicians found</div>
      ) : (
        /* Scrollable wrapper */
        <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Technician', 'Role', 'Status', 'Joined', '', 'Actions'].map((header) => (
                    <th
                      key={header}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {techniciansList.map((tech: Technician) => (
                  <tr key={tech.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={tech.profile_photo_url || '/default-profile.png'}
                          alt={`${tech.first_name || ''} ${tech.last_name || ''}`}
                          className="h-10 w-10 rounded-full object-cover bg-gray-200"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {tech.first_name || ''} {tech.last_name || ''}
                          </div>
                          <div className="text-sm text-gray-500">{tech.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                        {tech.role === 'technician' ? 'Technician' : '—'}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${formatStatus(
                          tech.user_status,
                          tech.technician_status
                        ).color}`}
                      >
                        {formatStatus(tech.user_status, tech.technician_status).label}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tech.created_at ? new Date(tech.created_at).toLocaleDateString() : '—'}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <select
                        value={tech.user_status}
                        onChange={(e) => handleToggleBlock(tech.id, e.target.value)}
                        disabled={isLoading}
                        className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium border shadow-sm focus:outline-none transition-colors
                          ${tech.user_status === 'blocked'
                            ? 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100'
                            : 'bg-green-50 text-green-800 border-green-200 hover:bg-green-100'}
                          disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed`}
                      >
                        <option value="verified" className="bg-green-50 text-green-800">
                          Unblock
                        </option>
                        <option value="blocked" className="bg-red-50 text-red-800">
                          Block
                        </option>
                      </select>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleView(tech.id)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-900 mr-4"
                        aria-label={`View details for ${tech.email}`}
                      >
                        <Eye className="h-4 w-4" />
                        <span>View Activity</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddUser
        isOpen={isAddModalOpen}
        onClose={handleAddTechClose}
        setAddUser={setAddUser}
        role='technician'
      />

      {isModalOpen &&
        createPortal(
          <TechnicianActivity
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            technicianId={technicianId}
          />,
          document.body
        )}
    </div>
  );
};

export default Technicians;
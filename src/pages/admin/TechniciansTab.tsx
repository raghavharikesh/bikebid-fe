import React, { useEffect, useState, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { fetchTechniciansRequest } from '@/redux/slices/admin/technicianSlice';
import { updateUserStatusRequest } from '@/redux/slices/admin/userSlice';
import Technicians from '../technician/Technicians';
import { Technician } from '@/type';

const TechniciansTab: React.FC = () => {
  const dispatch = useAppDispatch();
  const { techniciansList } = useAppSelector((state) => state.technicianAdmin);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addUser, setAddUser] = useState(false);
  const [reloadToggle, setReloadToggle] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await dispatch(fetchTechniciansRequest());
    } catch (err) {
      setError('Failed to fetch technicians data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchData();
  }, [fetchData, reloadToggle]);

  const handleBlocked = useCallback(
    async (userId: string, status: string) => {
      setIsLoading(true);
      setError(null);
      try {
        await dispatch(updateUserStatusRequest(userId, status as 'pending' | 'verified' | 'blocked'));
        setReloadToggle((prev) => !prev);
      } catch (error) {
        setError('Failed to update technician status. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch]
  );

  useEffect(() => {
    if (!addUser) {
      setReloadToggle((prev) => !prev);
    }
  }, [addUser]);

  return (
    <div>
      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg" role="alert">
          {error}
        </div>
      )}

      {!techniciansList ? (
        <div className="text-center text-gray-600">Loading technicians...</div>
      ) : (
        <Technicians
          techniciansList={techniciansList}
          handleBlocked={handleBlocked}
          isLoading={isLoading}
          setAddUser={setAddUser}
        />
      )}
    </div>
  );
};

export default TechniciansTab;

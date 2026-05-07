import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAppDispatch } from '@/hooks/reduxHooks';
import {
  getUsersListRequest,
  getAdminUsersRequest,
  updateUserStatusRequest,
  creditWalletRequest,
  debitWalletRequest,
  garageSubscriptionRequest,
  cancelSubscriptionRequest,
} from '@/redux/slices/admin/userSlice';
import UserTableRow from '@/components/ui/UserTableRow';
import AddUser from '@/components/modals/AddUser';
import { User } from '@/type';

interface UsersTabProps {
  walletAccess: boolean;
  activeTab: 'admin users' | 'users';
  showPendingApprovals: boolean;
}

const UsersTab: React.FC<UsersTabProps> = ({ walletAccess, activeTab, showPendingApprovals }) => {
  const dispatch = useAppDispatch();
  const [users, setUsers] = useState<User[]>([]);
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userStatus, setUserStatus] = useState<string>('all');
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addUser, setAddUser] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMoreUsers, setHasMoreUsers] = useState(true);
  const [hasMoreAdminUsers, setHasMoreAdminUsers] = useState(true);

  const fetchUsers = useCallback(async () => {
    if (
      (activeTab === 'users' && !hasMoreUsers) ||
      (activeTab === 'admin users' && !hasMoreAdminUsers)
    ) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (activeTab === 'users') {
        const response = await dispatch(getUsersListRequest(page));
        const newUsers = response || [];
        setUsers((prev) => {
          const existingIds = new Set(prev.map((user) => user.id));
          const filteredNewUsers = newUsers.filter((user: User) => !existingIds.has(user.id));
          return [...prev, ...filteredNewUsers];
        });
        setHasMoreUsers(newUsers.length >= 10);
      } else {
        const response = await dispatch(getAdminUsersRequest(page));
        const newAdminUsers = response || [];
        setAdminUsers((prev) => {
          const existingIds = new Set(prev.map((user) => user.id));
          const filteredNewAdminUsers = newAdminUsers.filter((user: User) => !existingIds.has(user.id));
          return [...prev, ...filteredNewAdminUsers];
        });
        setHasMoreAdminUsers(newAdminUsers.length >= 10);
      }
    } catch (err) {
      setError('Failed to fetch users data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, activeTab, page, hasMoreUsers, hasMoreAdminUsers]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers, activeTab, userStatus, page]);

  useEffect(() => {
    setPage(1);
    if (activeTab === 'users') {
      setUsers([]);
      setHasMoreUsers(true);
    } else {
      setAdminUsers([]);
      setHasMoreAdminUsers(true);
    }
  }, [activeTab, userStatus]);

  useEffect(() => {
    setUserStatus(showPendingApprovals ? 'pending' : 'all');
  }, [showPendingApprovals]);

  useEffect(() => {
    if (!addUser) {
      setPage(1);
      setAdminUsers([]);
      setHasMoreAdminUsers(true);
    }
  }, [addUser]);

  const handleStatusChange = useCallback(
    async (userId: string, status: string) => {
      setIsLoading(true);
      setError(null);
      try {
        await dispatch(updateUserStatusRequest(userId, status as 'pending' | 'verified' | 'blocked'));
        setPage(1);
        if (activeTab === 'users') {
          setUsers([]);
          setHasMoreUsers(true);
        } else {
          setAdminUsers([]);
          setHasMoreAdminUsers(true);
        }
        await fetchUsers();
      } catch (error) {
        setError('Failed to update user status. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, activeTab, fetchUsers]
  );

  const handleWalletRequest = useCallback(
    async (id: string, formData: FormData, action: 'credit' | 'debit') => {
      setIsLoading(true);
      setError(null);
      try {
        if (action === 'credit') {
          await dispatch(creditWalletRequest(id, formData));
        } else {
          await dispatch(debitWalletRequest(id, formData));
        }
        setPage(1);
        setUsers([]);
        setHasMoreUsers(true);
        await fetchUsers();
      } catch (error) {
        setError(`Failed to ${action} wallet. Please try again.`);
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, fetchUsers]
  );

  const handleSubscription = useCallback(
    async (id: string, months: number) => {
      setIsLoading(true);
      setError(null);
      try {
        await dispatch(garageSubscriptionRequest(id, months));
        setPage(1);
        setUsers([]);
        setHasMoreUsers(true);
        await fetchUsers();
      } catch (error) {
        setError('Failed to activate garage subscription. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, fetchUsers]
  );

  const handleCancelSubscription = useCallback(
    async (id: string) => {
      setIsLoading(true);
      setError(null);
      try {
        await dispatch(cancelSubscriptionRequest(id));
        setPage(1);
        setUsers([]);
        setHasMoreUsers(true);
        await fetchUsers();
      } catch (error) {
        setError('Failed to cancel subscription. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, fetchUsers]
  );

  const filteredUsers = useMemo(() => {
    if (activeTab === 'users' && users) {
      return userStatus === 'all'
        ? users
        : users.filter((user) => user.user_status.toLowerCase() === userStatus.toLowerCase());
    }
    return [];
  }, [users, activeTab, userStatus]);

  const renderTable = useCallback(
    (usersList: User[], isAdmin: boolean) => (
      <div className="bg-white border rounded-lg overflow-hidden overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              {isAdmin ? (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
              ) : (
                <>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Type</th>
                </>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
              <th className="px-2 py-3"></th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {usersList.map((user) => (
              <UserTableRow
                key={user.id}
                user={user}
                walletAccess={isAdmin ? false : walletAccess}
                handleStatusChange={handleStatusChange}
                handleWalletRequest={handleWalletRequest}
                handleSubscription={handleSubscription}
                handleCancelSubscription={handleCancelSubscription}
                isLoading={isLoading}
              />
            ))}
          </tbody>
        </table>
      </div>
    ),
    [walletAccess, handleStatusChange, handleWalletRequest, handleSubscription, handleCancelSubscription, isLoading]
  );

  const handleLoadMore = useCallback(() => {
    setPage((prevPage) => prevPage + 1);
  }, []);

  return (
    <div>
      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg" role="alert">
          {error}
        </div>
      )}
      {activeTab === 'admin users' && (
        <>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Admin User Management</h3>
            <button
              onClick={() => setAddUserOpen(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Admin
            </button>
          </div>
          {adminUsers.length === 0 && isLoading ? (
            <div className="text-center text-gray-600">Loading admin users...</div>
          ) : adminUsers.length === 0 ? (
            <div className="text-center text-gray-600">No admin users found</div>
          ) : (
            <>
              {renderTable(adminUsers, true)}
              {hasMoreAdminUsers && (
                <div className="mt-4 text-center">
                  <button
                    onClick={handleLoadMore}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Loading...' : 'Load More'}
                  </button>
                </div>
              )}
            </>
          )}
          <AddUser isOpen={addUserOpen} onClose={() => setAddUserOpen(false)} setAddUser={setAddUser} role="admin" />
        </>
      )}
      {activeTab === 'users' && (
        <>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">User Management</h3>
          {users.length === 0 && isLoading ? (
            <div className="text-center text-gray-600">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="text-center text-gray-600">No users found</div>
          ) : (
            <>
              {renderTable(filteredUsers, false)}
              {hasMoreUsers && (
                <div className="mt-4 text-center">
                  <button
                    onClick={handleLoadMore}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Loading...' : 'Load More'}
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default UsersTab;
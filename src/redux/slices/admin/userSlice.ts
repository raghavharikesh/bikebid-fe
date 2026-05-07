import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppDispatch } from '../../store';
import { fetchWithToken, postWithToken, patchWithToken, deleteWithToken } from '../../../config/apiRequests';
import { handleApiResponse } from '../../apiStatus';
import { User } from '../../type';

interface UserState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  users: User[] | null;
  adminUsers: User[] | null;
}

const initialState: UserState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  users: null,
  adminUsers: null,
  creditWallet: null,
  debitWallet: null,
};

export const userSlice = createSlice({
  name: 'userAdmin',
  initialState,
  reducers: {
    fetchUsersList: (state, action: PayloadAction<{ status: number; payload: User }>) => {
      const { status, payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/users';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: null,
        stateKey: 'users',
        updateState: true,
      });
    },

    fetchAdminUsers: (state, action: PayloadAction<{ status: number; payload: User }>) => {
      const { status, payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/users/admin_users';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: null,
        stateKey: 'adminUsers',
        updateState: true,
      });
    },

    addUser: (state, action: PayloadAction<{ status: number; user: User }>) => {
      const { status, user, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/users';

      handleApiResponse({
        state,
        status,
        payload: user,
        successMessage: message || 'User added successfully!',
        stateKey: 'users',
        updateState: false,
      });
    },

    updateUserStatus: (state, action: PayloadAction<{ status: number; payload: User }>) => {
      const { status, ...payload } = action.payload

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/users/:id';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: 'User status updated successfully',
        stateKey: '',
        updateState: true,
      });
    },

    cancelSubscription: (state, action: PayloadAction<{ status: number; user: User }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/users/:id/cancel_subscription';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: payload?.message,
        stateKey: '',
        updateState: false,
      });
    },

    setGarageSubscription: (state, action: PayloadAction<{ status: number; payload: any }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'admin/wallets/:id/set_subscription';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: payload?.message,
        stateKey: '',
        updateState: true,
      });
    },

    setCreditWallet: (state, action: PayloadAction<{ status: number; payload: any }>) => {
      const { status, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'admin/wallets/:id/credit';

      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: message || 'Wallet credit request sent successfully',
        stateKey: '',
        updateState: true,
      });
    },

    setDebitWallet: (state, action: PayloadAction<{ status: number; payload: any }>) => {
      const { status, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'admin/wallets/:id/debit';

      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: message || 'Wallet debit request sent successfully',
        stateKey: '',
        updateState: true,
      });
    },
  },
});

export const { 
  fetchUsersList,
  fetchAdminUsers,
  addUser,
  updateUserStatus,
  cancelSubscription,
  setGarageSubscription,
  setCreditWallet,
  setDebitWallet
} = userSlice.actions;

// Async thunk
export const getUsersListRequest = (page: number | string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/admin/users?page=${page}`, dispatch, fetchUsersList);
};

export const getAdminUsersRequest = (page: number | string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/admin/users/admin_users?page=${page}`, dispatch, fetchAdminUsers);
}

export const addUserRequest = (userData: FormData) => async (dispatch: AppDispatch) =>{
  return postWithToken('/admin/users', userData, dispatch, addUser);
};

export const updateUserStatusRequest = (id: number | string, userStatus: number | string) => async (dispatch: AppDispatch) => {
  return patchWithToken(`/admin/users/${id}`, {userStatus}, dispatch, updateUserStatus);
};

export const cancelSubscriptionRequest = (id: number | string) => async (dispatch: AppDispatch) => {
  return deleteWithToken(`/admin/users/${id}/cancel_subscription`, dispatch, cancelSubscription);
};

export const garageSubscriptionRequest = (id: string | number, months: string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/admin/users/${id}/set_subscription`, {months: months}, dispatch, setGarageSubscription);
};

export const creditWalletRequest = (id: string | number, formData: FormData) => async (dispatch: AppDispatch) => {
  return postWithToken(`/admin/wallets/${id}/credit`, formData, dispatch, setCreditWallet);
};

export const debitWalletRequest = (id: string | number, formData: FormData) => async (dispatch: AppDispatch) => {
  return postWithToken(`/admin/wallets/${id}/debit`, formData, dispatch, setDebitWallet);
};

export default userSlice.reducer;

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../../store';
import { Transaction } from '../../../type';
import { handleApiResponse } from '../../apiStatus';
import {
  postWithToken,
  fetchWithToken,
} from '../../../config/apiRequests';

interface TransactionState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  transactionsList: Transaction[] | null;
}

const initialState: TransactionState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  transactionsList: null,
};

export const transactionSlice = createSlice({
  name: 'transactionAdmin',
  initialState,
  reducers: {
    fetchTransactionsList: (state, action: PayloadAction<{ status: number; transaction: Transaction }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/transactions';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'transactionsList',
        updateState: true,
      });
    },

    approveTransaction: (state, action: PayloadAction<{ status: number; transaction: Transaction }>) => {
      const { status, message } = action.payload

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/transactions/:id/approve';


      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: 'Transaction approved successfully!',
        stateKey: '',
        updateState: true,
      });
    },

    rejectTransaction: (state, action: PayloadAction<{ status: number; transaction: Transaction }>) => {
      const { status, message } = action.payload

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/transactions/:id/reject';


      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: 'Transaction reject successfully!',
        stateKey: '',
        updateState: true,
      });
    },
  },
});

export const { 
  fetchTransactionsList,
  approveTransaction,
  rejectTransaction,
} = transactionSlice.actions;

// Async thunks
export const getTransactionsListRequest = (page: number | string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/admin/transactions?page=${page}`, dispatch, fetchTransactionsList);
};

export const approveTransactionRequest = (id: number | string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/admin/transactions/${id}/approve`, {}, dispatch, approveTransaction);
};

export const rejectTransactionRequest = (id: number | string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/admin/transactions/${id}/reject`, {}, dispatch, rejectTransaction);
};

export default transactionSlice.reducer;
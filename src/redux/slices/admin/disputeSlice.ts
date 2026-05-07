import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../../store';
import { Dispute } from '../../../type';
import { handleApiResponse } from '../../apiStatus';
import {
	fetchWithToken,
  patchWithToken,
  deleteWithToken,
} from '../../../config/apiRequests';

interface DisputeState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  dispute: Dispute;
  disputes: Dispute[];
}

const initialState: DisputeState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  dispute: null,
  disputes: null,
};

export const disputeSlice = createSlice({
  name: 'disputeAdmin',
  initialState,
  reducers: {
  	getDisputes: (state, action: PayloadAction<{ status: number; dispute: Dispute }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/disputes';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'disputes',
        updateState: true,
      });
    },

    updateDispute: (state, action: PayloadAction<{ status: number; dispute: Dispute }>) => {
      const { status, dispute, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/disputes/:id';

      handleApiResponse({
        state,
        status,
        payload: dispute,
        successMessage: message || 'Dispute edit successfully!',
        stateKey: 'dispute',
        updateState: false,
      });
    },

    cancelDispute: (state, action: PayloadAction<{ status: number; message: string }>) => {
      const { status, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/disputes/:id';

      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: 'Dispute cancelled successfully!',
        stateKey: '',
        updateState: false,
      });
    },
  },
});

export const { getDisputes, updateDispute, cancelDispute } = disputeSlice.actions;

// Async thunks
export const getDisputesRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/admin/disputes', dispatch, getDisputes);
};

export const updateDisputeRequest = (id: string | number, disputeData: FormData) => async (dispatch: AppDispatch) =>{
  return patchWithToken(`/admin/disputes/${id}`, { dispute: disputeData }, dispatch, updateDispute);
};

export const cancelDisputeRequest = (id: string, disputeId: number | string) => async (dispatch: AppDispatch) => {
  return deleteWithToken(`/admin/disputes/${id}`, dispatch, cancelDispute);
};

export default disputeSlice.reducer;
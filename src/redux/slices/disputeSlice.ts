import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { Dispute } from '../../type';
import { handleApiResponse } from '../apiStatus';
import {
	fetchWithToken,
  postWithToken,
  patchWithToken,
  deleteWithToken,
} from '../../config/apiRequests';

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
  name: 'dispute',
  initialState,
  reducers: {
  	getDisputes: (state, action: PayloadAction<{ status: number; dispute: Dispute }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/disputes';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'disputes',
        updateState: true,
      });
    },

    createDispute: (state, action: PayloadAction<{ status: number; dispute: Dispute }>) => {
      const { status, dispute, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:bike_id/disputes';

      handleApiResponse({
        state,
        status,
        payload: dispute,
        successMessage: message || 'Dispute raised successfully!',
        stateKey: 'dispute',
        updateState: false,
      });
    },

    updateDispute: (state, action: PayloadAction<{ status: number; dispute: Dispute }>) => {
      const { status, dispute, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:bike_id/disputes/:id';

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
      state.endPoints = 'api/v1/bikes/:bike_id/disputes/:id';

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

export const { getDisputes, createDispute, updateDispute, cancelDispute } = disputeSlice.actions;

// Async thunks
export const getDisputesRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/disputes', dispatch, getDisputes);
};

export const createDisputeRequest = (id: string, disputeData: FormData) => async (dispatch: AppDispatch) => {
  return postWithToken(`/bikes/${id}/disputes`, disputeData, dispatch, createDispute);
};

export const updateDisputeRequest = (id: string, disputeId: number | string, description: string) => async (dispatch: AppDispatch) =>{
  return patchWithToken(`/bikes/${id}/disputes/${disputeId}`, {dispute: {description: description}}, dispatch, updateDispute);
};

export const cancelDisputeRequest = (id: string, disputeId: number | string) => async (dispatch: AppDispatch) => {
  return deleteWithToken(`/bikes/${id}/disputes/${disputeId}`, dispatch, cancelDispute);
};

export default disputeSlice.reducer;
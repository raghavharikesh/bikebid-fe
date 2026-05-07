import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { Inspection, User } from '../../type';
import { handleApiResponse } from '../apiStatus';
import {
  postWithToken,
  fetchWithToken,
  patchWithToken,
} from '../../config/apiRequests';

interface InspectionState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  inspectionDetail: Inspection | null;
}

const initialState: InspectionState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  inspectionDetail: null,
};

export const inspectionSlice = createSlice({
  name: 'inspection',
  initialState,
  reducers: {
    fetchInspectionDetails: (state, action: PayloadAction<{ status: number; inspection: Inspection }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/inspections/:id';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'inspectionDetail',
        updateState: true,
      });
    },

    createInspection: (state, action: PayloadAction<{ status: number; inspection: Inspection }>) => {
      const { status, ...payload } = action.payload as Inspection & { status?: number };

      state.isLoading = false;
      state.endPoints = 'api/v1/inspections';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: 'Inspection Submitted successfully!',
        stateKey: '',
        updateState: false,
      });
    },

    updateInspection: (state, action: PayloadAction<{ status: number; inspection: Inspection }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = `api/v1/inspections/${payload.id}`;

      handleApiResponse({
        state,
        status,
        payload: payload,
        successMessage: 'Inspection updated successfully!',
        stateKey: '',
        updateState: true,
      });
    },
  },
});

export const { 
  fetchInspectionDetails,
  createInspection,
  updateInspection,
} = inspectionSlice.actions;

// Async thunks
export const getInspectionDetailsRequest = (id: number | string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/inspections/${id}`, dispatch, fetchInspectionDetails);
};

export const createInspectionRequest = (inspectionData: FormData) => async (dispatch: AppDispatch) =>{
  return postWithToken('/inspections', inspectionData, dispatch, createInspection);
};

export const updateInspectionRequest = ({ id, data }: { id: number | string; data: FormData }) => async (dispatch: AppDispatch) => {
  return patchWithToken(`/inspections/${id}`, data, dispatch, updateInspection);
};

export default inspectionSlice.reducer;
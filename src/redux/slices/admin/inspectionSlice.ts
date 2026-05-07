import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../../store';
import { Inspection, User } from '../../../type';
import { handleApiResponse } from '../../apiStatus';
import {
  postWithToken,
  fetchWithToken,
} from '../../../config/apiRequests';

interface InspectionState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  inspectionsList: Inspection[] | null;
}

const initialState: InspectionState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  inspectionsList: null,
};

export const inspectionSlice = createSlice({
  name: 'inspectionAdmin',
  initialState,
  reducers: {
    fetchInspectionList: (state, action: PayloadAction<{ status: number; inspection: Inspection }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/inspections';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'inspectionsList',
        updateState: true,
      });
    },

    approveInspection: (state, action: PayloadAction<{ status: number; inspection: Inspection }>) => {
      const { status, ...payload } = action.payload

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/inspections/:id/approve';


      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: 'Inspection approved successfully!',
        stateKey: '',
        updateState: true,
      });
    },
  },
});

export const { 
  fetchInspectionList,
  approveInspection,
} = inspectionSlice.actions;

// Async thunks
export const getInspectionListRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/admin/inspections', dispatch, fetchInspectionList);
};

export const approveInspectionRequest = (id: number | string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/admin/inspections/${id}/approve`, {}, dispatch, approveInspection);
};

export default inspectionSlice.reducer;
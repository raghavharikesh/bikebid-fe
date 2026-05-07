import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../../store';
import { Bike } from '../../../type';
import { handleApiResponse } from '../../apiStatus';
import {
  fetchWithToken,
  patchWithToken,
  postWithToken,
} from '../../../config/apiRequests';

interface BikeState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  bikes: Bike[];
}

const initialState: BikeState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  bikes: [],
};

export const bikeSlice = createSlice({
  name: 'carAdmin',
  initialState,
  reducers: {
    fetchBikes: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/bikes';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'bikes',
        updateState: true,
      });
    },

    carQaDisable: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, bike } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1//admin/bikes/:id/qa_disable';

      handleApiResponse({
        state,
        status,
        payload: bike,
        successMessage: 'Bike Q/A Disable update successfully!',
        stateKey: 'bikes',
        updateState: false,
      });
    },

    markBikeSold: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, bike } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:id/mark_sold';

      handleApiResponse({
        state,
        status,
        payload: bike,
        successMessage: 'Bike marked sold successfully!',
        stateKey: 'bikes',
        updateState: false,
      });
    },

    addBikeSlot: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, bike } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:id/add_slot';

      handleApiResponse({
        state,
        status,
        payload: bike,
        successMessage: 'Bike parked slot added successfully!',
        stateKey: 'bikes',
        updateState: false,
      });
    },
  },
});

export const { 
  fetchBikes,
  carQaDisable,
  markBikeSold,
  addBikeSlot,
} = bikeSlice.actions;

// Async thunks
export const getBikesRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/admin/bikes', dispatch, fetchBikes);
};

export const carQaDisableRequest = (id: string, qaDisable: boolean) => async (dispatch: AppDispatch) =>{
  return patchWithToken(`/admin/bikes/${id}/qa_disable`, qaDisable, dispatch, carQaDisable);
};

export const addBikeSlotRequest = (id: string, slotNumber: string) => async (dispatch: AppDispatch) =>{
  return postWithToken(`/admin/bikes/${id}/add_slot`, {slot_number: slotNumber}, dispatch, addBikeSlot);
};

export const markBikeSoldRequest = (id: string) => async (dispatch: AppDispatch) =>{
  return postWithToken(`/admin/bikes/${id}/mark_sold`, {}, dispatch, markBikeSold);
};

export default bikeSlice.reducer;
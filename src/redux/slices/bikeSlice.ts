import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { Bike } from '../../type';
import { handleApiResponse } from '../apiStatus';
import {
  postRequest,
  fetchWithToken,
  patchWithToken,
  postWithToken,
} from '../../config/apiRequests';

interface BikeState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  bikes: Bike[];
  myBikes: Bike[];
  technicians: User[];
  carDetail: Bike | null;
  makes: { label: string; value: string }[];
  models: { label: string; value: string }[];
  trims: { label: string; value: string }[];
}

const initialState: BikeState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  bikes: [],
  myBikes: [],
  technicians: [],
  carDetail: null,
  makes: [],
  models: [],
  trims: [],
};

export const bikeSlice = createSlice({
  name: 'bike',
  initialState,
  reducers: {
    addCar: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, bike, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes';

      handleApiResponse({
        state,
        status,
        payload: bike,
        successMessage: message || 'Bike added successfully!',
        stateKey: 'bikes',
        updateState: false,
      });
    },

    addBundle: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, bike, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/add_bundle';

      handleApiResponse({
        state,
        status,
        payload: bike,
        successMessage: message || 'Bike bundle added successfully!',
        stateKey: 'carsBundle',
        updateState: false,
      });
    },

    editCar: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, bike, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes';

      handleApiResponse({
        state,
        status,
        payload: bike,
        successMessage: message || 'Bike edit successfully!',
        stateKey: 'bikes',
        updateState: false,
      });
    },


    fetchBikes: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'bikes',
        updateState: true,
      });
    },

    fetchMyBikes: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/mylistings';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'myBikes',
        updateState: true,
      });
    },

    fetchBuyerBikes: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/buyer_bikes';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'myBikes',
        updateState: true,
      });
    },

    fetchTechnicians: (state, action: PayloadAction<{ lat: number; lng: number }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/nearby_technicians';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'technicians',
        updateState: true,
      });
    },

    fetchBikeDetails: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:id';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: payload?.payload?.message,
        stateKey: 'carDetail',
        updateState: true,
      });
    },

    checkVin: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, exists } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/check_vin';

      handleApiResponse({
        state,
        status,
        payload: exists,
        successMessage: '',
        stateKey: 'exists',
        updateState: true,
      });
    },

    fetchMakes: (state, action: PayloadAction<{ status: number; payload: any }>) => {
      const { status, payload } = action.payload;
      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/makes';

      handleApiResponse({
        state,
        status,
        payload: payload?.makes,
        successMessage: null,
        stateKey: 'makes',
        updateState: true,
      });
    },

    fetchModels: (state, action: PayloadAction<{ status: number; payload: any }>) => {
      const { status, payload } = action.payload;
      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/models';

      handleApiResponse({
        state,
        status,
        payload: payload?.models,
        successMessage: null,
        stateKey: 'models',
        updateState: true,
      });
    },

    fetchTrims: (state, action: PayloadAction<{ status: number; payload: any }>) => {
      const { status, payload } = action.payload;
      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/trims';

      handleApiResponse({
        state,
        status,
        payload: payload?.trims,
        successMessage: null,
        stateKey: 'trims',
        updateState: true,
      });
    },
  },
});

export const { 
  addCar,
  addBundle,
  editCar,
  fetchBikes,
  fetchMyBikes,
  fetchBuyerBikes,
  fetchTechnicians,
  fetchBikeDetails,
  checkVin,
  fetchMakes,
  fetchModels,
  fetchTrims,
} = bikeSlice.actions;

// Async thunks
export const addBikeRequest = (bikeData: FormData) => async (dispatch: AppDispatch) =>{
  return postWithToken('/bikes', bikeData, dispatch, addCar);
};

export const addBundleRequest = (bikeData: FormData) => async (dispatch: AppDispatch) =>{
  return postWithToken('/bikes/add_bundle', bikeData, dispatch, addBundle);
};

export const editBikeRequest = (id: string, bikeData: FormData) => async (dispatch: AppDispatch) =>{
  return patchWithToken(`/bikes/${id}`, bikeData, dispatch, editCar);
};

export const getBikesRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/bikes', dispatch, fetchBikes);
};

export const getMyListingRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/bikes/mylistings', dispatch, fetchMyBikes);
};

export const getBuyerListingRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/bikes/buyer_bikes', dispatch, fetchBuyerBikes);
};

export const getTechnicianRequest = (payload: { lat: number; lng: number }) => async (dispatch: AppDispatch) => {
  const { lat, lng } = payload;
  return fetchWithToken(`/bikes/nearby_technicians?lat=${lat}&lng=${lng}`, dispatch, fetchTechnicians);
};

export const getBikeDetailsRequest = (id: number | string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/bikes/${id}`, dispatch, fetchBikeDetails);
};

export const checkVinRequest = (vin: string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/bikes/check_vin?vin=${vin}`, dispatch, checkVin);
};

export const getMakesRequest = (year: string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/bikes/makes?year=${year}`, dispatch, fetchMakes);
};

export const getModelsRequest = (year: string, make: string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/bikes/models?year=${year}&make=${make}`, dispatch, fetchModels);
};

export const getTrimsRequest = (year: string, make: string, model: string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/bikes/trims?year=${year}&make=${make}&model=${model}`, dispatch, fetchTrims);
};

export default bikeSlice.reducer;
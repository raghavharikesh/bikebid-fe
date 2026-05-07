import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { handleApiResponse } from '../apiStatus';
import { postWithToken } from '../../config/apiRequests';

interface ContactState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
}

const initialState: ContactState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
};

export const contactSlice = createSlice({
  name: 'contact',
  initialState,
  reducers: {
    createContact: (state, action: PayloadAction<{ status: number; }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/contacts';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: payload?.message,
        stateKey: 'contact',
        updateState: false,
      });
    },
  },
});

export const { createContact } = contactSlice.actions;

// Async thunks
export const createContactRequest = (contactData: FormData) => async (dispatch: AppDispatch) => {
  return postWithToken('/contacts', contactData, dispatch, createContact);
};

export default contactSlice.reducer;
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify'
// project import
import {
  postRequest,
  patchWithToken,
  fetchWithToken,
  postWithToken,
  getRequest,
  patchRequest,
  deleteRequest,
} from '../../config/apiRequests';
import { RootState, AppDispatch } from '../store';
import { User, Wallet, PasswordChangePayload} from '../../type';
import { handleApiResponse } from '../apiStatus'


// === Load User from LocalStorage ===
const storedUser = localStorage.getItem('user');
const initialUser: User | null = storedUser ? JSON.parse(storedUser) : null;

// ===== Types =====

interface UserState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  currentUser: User | null;
  wallet: Wallet | null;
}

const initialState: UserState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  currentUser: initialUser,
  wallet: null,
  userSettings: '',
  updateUserSettings: '',
};

// ===== Slice =====

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    signIn: (state, action: PayloadAction<User>) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = "/signin"

      if(payload?.access_token){
        localStorage.setItem('token', payload?.access_token || '');
      }

      handleApiResponse({
        state,
        status,
        payload: payload?.user,
        successMessage: payload?.message,
        stateKey: 'currentUser',
        updateState : true,
      });
    },

    signUp: (state, action: PayloadAction<User>) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = "/signup"

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: 'Account instructions sent to your email.',
        stateKey: 'currentUser',
        updateState: false,
      });
    },

    accountConfirmation: (state, action: PayloadAction<User>) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = "/confirmation"

      if(payload?.access_token){
        localStorage.setItem('token', payload?.access_token || '');
      }
      
      handleApiResponse({
        state,
        status,
        payload: payload.user,
        successMessage: 'Account verified successfully',
        stateKey: 'currentUser',
        updateState: true,
      });
    },

    forgotPassword: (state, action: PayloadAction<User>) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = "/password"

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: 'Forgot instructions sent to your email.',
        stateKey: 'currentUser',
        updateState: false,
      });
    },

    forgotPasswordResponse: (state, action: PayloadAction<User>) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = "/password"

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: 'Password has been reset successfully.',
        stateKey: 'currentUser',
        updateState: false,
      });
    },

    logout: (state) => {
      state.isLoading = false;
      state.success = false;
      state.currentUser = null;
    },

    updateProfile: (state, action: PayloadAction<User>) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = '/users';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: 'Profile updated successfully',
        stateKey: 'currentUser',
        updateState: true,
      });
    },

    markRead: (state, action: PayloadAction<User>) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = '/users/mark_read';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: '',
        stateKey: '',
        updateState: true,
      });
    },

    updateSettings: (state, action) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = '/users/settings';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: 'Settings updated successfully',
        stateKey: 'updateUserSettings',
        updateState: true,
      });
    },

    fetchSettings: (state, action) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = '/users/show_settings';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload.settings,
        // successMessage: 'Settings updated successfully',
        stateKey: 'userSettings',
        updateState: true,
      });
    },

    fetchWallet: (state, action) => {
      const { status, ...payload } = action.payload as User & { status?: number };

      state.isLoading = false;
      state.endPoints = '/users/wallet';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: payload?.payload?.message,
        stateKey: 'wallet',
        updateState: true,
      });
    },

    fetchCurrentUser: (state, action) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = '/users/:id/profile';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: payload?.payload?.message,
        stateKey: 'currentUser',
        updateState: true,
      });
    },

    updatePassword: (state, action) => {
      const { status, ...payload } = action.payload as User & { status?: number };
      state.isLoading = false;
      state.endPoints = '/users/change_password';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: 'Password updated successfully',
        stateKey: '',
        updateState: false,
      });
    },
  },
});

export const {
  signIn,
  signUp,
  accountConfirmation,
  forgotPassword,
  forgotPasswordResponse,
  logout,
  markRead,
  updateProfile,
  updateSettings,
  fetchSettings,
  fetchWallet,
  fetchCurrentUser,
  updatePassword,
} = userSlice.actions;

// ===== Thunk =====

export const registerRequest = (user: User) => async (dispatch: AppDispatch) => {
  const res = await postRequest('/signup', user);
  if (res?.data) {
    dispatch(signUp({ status: res.status, ...res.data }));
    return res.data;
  }
};

export const userConfirmationRequest = (token: string) => async (dispatch: AppDispatch) => {
  const res = await getRequest(`/confirmation?confirmation_token=${token}`);
  if (res){
    dispatch(accountConfirmation({ status: res.status, ...res.data }));
    return res.data
  }
};

export const loginRequest = (user: User) => async (dispatch: AppDispatch) => {
  const res = await postRequest('/login', user);
  if (res){
    dispatch(signIn({ status: res.status, ...res.data }));
    return res.data
  }
};

export const forgotPasswordRequest = (data: any) => async (dispatch: AppDispatch) => {
  const res = await postRequest('/password', data);
  if (res){
    dispatch(forgotPassword({ status: res.status, ...res.data }));
    return res.data
  };
};

export const forgotPasswordUpdate = (data: any) => async (dispatch: AppDispatch) => {
  const res = await patchRequest('/password', data );
  if (res){
    dispatch(forgotPasswordResponse({ status: res.status, ...res.data }));
    return res.data
  };
};

export const logoutRequest = () => async (dispatch: AppDispatch) => {
  await deleteRequest('/logout');
  localStorage.clear();
  dispatch(logout());
};

export const updateProfileRequest = (updatedData: Partial<User>) => async (dispatch: AppDispatch) => {
  const isFormData = updatedData instanceof FormData;
  return patchWithToken('/users', isFormData ? updatedData : { user: updatedData }, dispatch, updateProfile);
};

export const markReadRequest = (id: string) => async (dispatch: AppDispatch) =>{
  return patchWithToken('/users/mark_read', {id: id}, dispatch, markRead);
};

export const updateSettingRequest = (updatedData: Partial<User>) => async (dispatch: AppDispatch) =>{
  return postWithToken('/users/settings', { user: updatedData }, dispatch, updateSettings);
};

export const getSettingsRequest = () => async (dispatch: AppDispatch) =>{
  return fetchWithToken('/users/show_settings', dispatch, fetchSettings);
};

export const getWalletRequest = () => async (dispatch: AppDispatch) =>{
  return fetchWithToken('/users/wallet', dispatch, fetchWallet);
};

export const getCurrentUserRequest = () => async (dispatch: AppDispatch) =>{
  return fetchWithToken('/users/profile', dispatch, fetchCurrentUser);
};

export const changePasswordRequest = (updatedData: Partial<PasswordChangePayload>) => async (dispatch: AppDispatch) =>{
  return postWithToken('/users/change_password',  updatedData, dispatch, updatePassword);
};

export const fetchUserRequest = () => async (dispatch: AppDispatch) =>{
  return fetchWithToken('users/profile', dispatch, fetchUsers);
};
export default userSlice.reducer;









// import { createSlice } from '@reduxjs/toolkit';
// import { toast } from 'react-toastify';

// import {
//   postRequest,
//   patchWithToken,
//   fetchWithToken,
//   postWithToken,
//   getRequest,
//   patchRequest,
//   deleteRequest,
// } from '../../config/apiRequests';

// import { handleApiResponse } from '../apiStatus';

// // Load user from localStorage
// const storedUser = localStorage.getItem('user');
// const initialUser = storedUser ? JSON.parse(storedUser) : null;

// const initialState = {
//   isLoading: false,
//   success: false,
//   message: '',
//   error: null,
//   endPoints: '',
//   currentUser: initialUser,
//   wallet: null,
//   userSettings: '',
//   updateUserSettings: '',
// };

// export const userSlice = createSlice({
//   name: 'user',
//   initialState,
//   reducers: {
//     signIn: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/signin';

//       if (payload?.access_token) {
//         localStorage.setItem('token', payload.access_token);
//       }

//       handleApiResponse({
//         state,
//         status,
//         payload: payload.user,
//         successMessage: payload.message,
//         stateKey: 'currentUser',
//         updateState: true,
//       });
//     },

//     signUp: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/signup';

//       handleApiResponse({
//         state,
//         status,
//         payload,
//         successMessage: 'Account instructions sent to your email.',
//         stateKey: 'currentUser',
//         updateState: false,
//       });
//     },

//     accountConfirmation: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/confirmation';

//       if (payload?.access_token) {
//         localStorage.setItem('token', payload.access_token);
//       }

//       handleApiResponse({
//         state,
//         status,
//         payload: payload.user,
//         successMessage: 'Account verified successfully',
//         stateKey: 'currentUser',
//         updateState: true,
//       });
//     },

//     forgotPassword: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/password';

//       handleApiResponse({
//         state,
//         status,
//         payload,
//         successMessage: 'Forgot instructions sent to your email.',
//         stateKey: 'currentUser',
//         updateState: false,
//       });
//     },

//     forgotPasswordResponse: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/password';

//       handleApiResponse({
//         state,
//         status,
//         payload,
//         successMessage: 'Password has been reset successfully.',
//         stateKey: 'currentUser',
//         updateState: false,
//       });
//     },

//     logout: (state) => {
//       state.isLoading = false;
//       state.success = false;
//       state.currentUser = null;
//     },

//     updateProfile: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/users';

//       handleApiResponse({
//         state,
//         status,
//         payload,
//         successMessage: 'Profile updated successfully',
//         stateKey: 'currentUser',
//         updateState: true,
//       });
//     },

//     markRead: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/users/mark_read';

//       handleApiResponse({
//         state,
//         status,
//         payload,
//         successMessage: '',
//         stateKey: '',
//         updateState: true,
//       });
//     },

//     updateSettings: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/users/settings';

//       handleApiResponse({
//         state,
//         status,
//         payload,
//         successMessage: 'Settings updated successfully',
//         stateKey: 'updateUserSettings',
//         updateState: true,
//       });
//     },

//     fetchSettings: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/users/show_settings';

//       handleApiResponse({
//         state,
//         status,
//         payload: payload?.payload.settings,
//         stateKey: 'userSettings',
//         updateState: true,
//       });
//     },

//     fetchWallet: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/users/wallet';

//       handleApiResponse({
//         state,
//         status,
//         payload: payload?.payload,
//         successMessage: payload?.payload?.message,
//         stateKey: 'wallet',
//         updateState: true,
//       });
//     },

//     fetchCurrentUser: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/users/:id/profile';

//       handleApiResponse({
//         state,
//         status,
//         payload: payload?.payload,
//         successMessage: payload?.payload?.message,
//         stateKey: 'currentUser',
//         updateState: true,
//       });
//     },

//     updatePassword: (state, action) => {
//       const { status, ...payload } = action.payload;
//       state.isLoading = false;
//       state.endPoints = '/users/change_password';

//       handleApiResponse({
//         state,
//         status,
//         payload,
//         successMessage: 'Password updated successfully',
//         stateKey: '',
//         updateState: false,
//       });
//     },
//   },
// });

// export const {
//   signIn,
//   signUp,
//   accountConfirmation,
//   forgotPassword,
//   forgotPasswordResponse,
//   logout,
//   markRead,
//   updateProfile,
//   updateSettings,
//   fetchSettings,
//   fetchWallet,
//   fetchCurrentUser,
//   updatePassword,
// } = userSlice.actions;


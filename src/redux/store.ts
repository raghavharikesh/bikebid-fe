import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

import userReducer from './slices/userSlice';
import carReducer from './slices/bikeSlice';
import disputeReducer from './slices/disputeSlice';
import reviewReducer from './slices/reviewSlice';
import bidReducer from './slices/bidSlice';
import contactReducer from './slices/contactSlice';
import likeReducer from './slices/likeSlice';
import questionReducer from './slices/questionSlice';
import technicianReducer from './slices/technicianSlice';
import inspectionReducer from './slices/inspectionSlice';
import activityAdminReducer from './slices/admin/activitySlice';
import inspectionAdminReducer from './slices/admin/inspectionSlice';
import technicianAdminReducer from './slices/admin/technicianSlice';
import dashboardAdminReducer from './slices/admin/dashboardSlice';
import userAdminReducer from './slices/admin/userSlice';
import transactionAdminReducer from './slices/admin/transactionSlice';
import carAdminReducer from './slices/admin/bikeSlice';
import disputeAdminReducer from './slices/admin/disputeSlice';

// Persist config only for auth slice
const authPersistConfig = {
  key: 'user',
  storage,
  whitelist: ['currentUser'],
};

const rootReducer = combineReducers({
  user: persistReducer(authPersistConfig, userReducer),
  bike: carReducer,
  dispute: disputeReducer,
  review: reviewReducer,
  bid: bidReducer,
  contact: contactReducer,
  like: likeReducer,
  question: questionReducer,
  technician: technicianReducer,
  inspection: inspectionReducer,
  activity: activityAdminReducer,
  carAdmin: carAdminReducer,
  disputeAdmin: disputeAdminReducer,
  technicianAdmin: technicianAdminReducer,
  inspectionAdmin: inspectionAdminReducer,
  dashboardAdmin: dashboardAdminReducer,
  userAdmin: userAdminReducer,
  transactionAdmin: transactionAdminReducer,
});

// Typed store & root reducer
export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

















// import { configureStore, combineReducers } from '@reduxjs/toolkit';
// import {
//   persistStore,
//   persistReducer,
//   FLUSH,
//   REHYDRATE,
//   PAUSE,
//   PERSIST,
//   PURGE,
//   REGISTER,
// } from 'redux-persist';
// import storage from 'redux-persist/lib/storage';

// import userReducer from './slices/userSlice';
// import carReducer from './slices/bikeSlice';
// import disputeReducer from './slices/disputeSlice';
// import reviewReducer from './slices/reviewSlice';
// import bidReducer from './slices/bidSlice';
// import contactReducer from './slices/contactSlice';
// import likeReducer from './slices/likeSlice';
// import questionReducer from './slices/questionSlice';
// import technicianReducer from './slices/technicianSlice';
// import inspectionReducer from './slices/inspectionSlice';
// import activityAdminReducer from './slices/admin/activitySlice';
// import inspectionAdminReducer from './slices/admin/inspectionSlice';
// import technicianAdminReducer from './slices/admin/technicianSlice';
// import dashboardAdminReducer from './slices/admin/dashboardSlice';
// import userAdminReducer from './slices/admin/userSlice';
// import transactionAdminReducer from './slices/admin/transactionSlice';
// import carAdminReducer from './slices/admin/bikeSlice';
// import disputeAdminReducer from './slices/admin/disputeSlice';

// const authPersistConfig = {
//   key: 'user',
//   storage,
//   whitelist: ['currentUser'],
// };

// const rootReducer = combineReducers({
//   user: persistReducer(authPersistConfig, userReducer),
//   bike: carReducer,
//   dispute: disputeReducer,
//   review: reviewReducer,
//   bid: bidReducer,
//   contact: contactReducer,
//   like: likeReducer,
//   question: questionReducer,
//   technician: technicianReducer,
//   inspection: inspectionReducer,
//   activity: activityAdminReducer,
//   carAdmin: carAdminReducer,
//   disputeAdmin: disputeAdminReducer,
//   technicianAdmin: technicianAdminReducer,
//   inspectionAdmin: inspectionAdminReducer,
//   dashboardAdmin: dashboardAdminReducer,
//   userAdmin: userAdminReducer,
//   transactionAdmin: transactionAdminReducer,
// });

// export const store = configureStore({
//   reducer: rootReducer,
//   middleware: (getDefaultMiddleware) =>
//     getDefaultMiddleware({
//       serializableCheck: {
//         ignoredActions: [
//           FLUSH,
//           REHYDRATE,
//           PAUSE,
//           PERSIST,
//           PURGE,
//           REGISTER,
//         ],
//       },
//     }),
// });

// export const persistor = persistStore(store);

import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import savedReducer from './slices/savedSlice';
import applicationReducer from './slices/applicationSlice';
import employerJobReducer from './slices/employerJobSlice';
import notificationReducer from './slices/notification';

export const store = configureStore({
    reducer: {
        user: userReducer,
        saved: savedReducer,
        application: applicationReducer,
        employerJob: employerJobReducer,
        notification: notificationReducer,
    },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "../../utils/axios/axios";


interface Notification {
    id: string;
    userId: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    applicationId: string;
    createdAt: string;
    updatedAt: string;
}


interface NotificationState {
    notifications: Notification[];
    unreadCount: number;
    loading: boolean;
    error: string;
}

const initialState: NotificationState = {
    notifications: [],
    unreadCount: 0,
    loading: false,
    error: ''
}

export const getNotification = createAsyncThunk<any, void, {
    rejectValue: string
}>(
    'notification/getNotification', async (_, { rejectWithValue }) => {
        try {
            const res = await api.get('/notification');
            return res.data;
        } catch (error: any) {
            return rejectWithValue(error.response.data.message);
        }
    })


const NotifiactionSlice = createSlice({
    name: 'notification',
    initialState,
    reducers: {
        clearError(state) {
            state.error = '';
            state.loading = false;
        },
        // Optimistically mark all as read in UI before API call returns
        markAllReadLocal(state) {
            state.notifications = state.notifications.map(n => ({ ...n, isRead: true }));
            state.unreadCount = 0;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getNotification.fulfilled, (state, action) => {
                // API returns { success, notifications, unreadCount }
                state.notifications = action.payload.notifications ?? [];
                state.unreadCount = action.payload.unreadCount ?? 0;
                state.loading = false;
                state.error = '';
            })
            .addCase(getNotification.pending, (state) => {
                state.loading = true;
            })
            .addCase(getNotification.rejected, (state, action) => {
                state.error = action.payload || '';
                state.loading = false;
            })
    }
})

export const { clearError, markAllReadLocal } = NotifiactionSlice.actions;
export default NotifiactionSlice.reducer;
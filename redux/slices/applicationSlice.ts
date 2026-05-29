import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios/axios';
import { ApplicationPayload } from '../../types';

export interface Application {
    id: string;
    resumeUrl: string;
    status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
    createdAt: string;
    jobId: string;
    jobTitle?: string;
    experience?: number | null;
    expectedSalary?: number | null;
    noticePeriod?: number | null;
    availableDate?: string | null;
    job?: {
        id: string;
        title: string;
        location: string;
        salary: number | null;
        description: string;
        tags?: string[];
        vacancy?: number;
        available?: boolean;
        createdAt: string;
    };
    [key: string]: any;
}

export interface ApplicationState {
    applications: Application[];
    loading: boolean;
    error: string | null;
}

const initialState: ApplicationState = {
    applications: [],
    loading: false,
    error: null,
};

// Async thunk to fetch user's applied jobs
export const fetchApplications = createAsyncThunk<
    Application[],
    void,
    { rejectValue: string }
>(
    'application/fetchApplications',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/user/jobs');
            const applications = response.data?.applications || response.data || [];
            return Array.isArray(applications) ? applications : [];
        } catch (err: any) {
            console.error('Fetch Applications Error:', err);
            return rejectWithValue(
                err?.response?.data?.message || err?.response?.data?.error || 'Failed to load applications'
            );
        }
    }
);

// Async thunk to accept or reject an application
export const acceptApplication = createAsyncThunk<
    any,
    { id: string; status: 'ACCEPTED' | 'REJECTED' },
    { rejectValue: string }
>(
    'application/accept',
    async ({ id, status }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/application/accept/${id}`, { status });
            return response.data;
        } catch (err: any) {
            console.error('Accept Application Error:', err);
            return rejectWithValue(
                err?.response?.data?.message || err?.response?.data?.error || 'Failed to update application status'
            );
        }
    }
);



const applicationSlice = createSlice({
    name: 'application',
    initialState,
    reducers: {
        clearApplications(state) {
            state.applications = [];
            state.loading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchApplications.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchApplications.fulfilled, (state, action) => {
                state.applications = action.payload;
                state.loading = false;
                state.error = null;
            })
            .addCase(fetchApplications.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Something went wrong';
            });
    },
});

export const { clearApplications } = applicationSlice.actions;
export default applicationSlice.reducer;

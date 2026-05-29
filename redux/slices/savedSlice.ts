import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios/axios';
import type { RootState } from '../store';

export interface SavedJob {
    id: string;
    title: string;
    location?: string;
    salary?: number | null;
    description?: string;
    tags?: string[];
    vacancy?: number;
    createdAt?: string;
    [key: string]: any;
}

export interface SavedState {
    jobs: SavedJob[];
    loading: boolean;
    saving: boolean;
    error: string | null;
    saveError: string | null;
}

const initialState: SavedState = {
    jobs: [],
    loading: false,
    saving: false,
    error: null,
    saveError: null,
};

// Async thunk to fetch saved jobs
export const fetchSavedJobs = createAsyncThunk<
    SavedJob[],
    void,
    { state: RootState; rejectValue: string }
>(
    'saved/fetchSavedJobs',
    async (_, { getState, rejectWithValue }) => {
        const { user } = getState().user;
        const userId = user?.id;

        if (!userId) {
            return rejectWithValue('User not logged in');
        }

        try {
            const response = await api.get(`/user/jobs/saved/${userId}`);
            const jobs = response.data?.data
            const formattedJobs: SavedJob[] = Array.isArray(jobs)
                ? jobs.map((j: any) => j.job || j)
                : [];
            return formattedJobs;
        } catch (err: any) {
            console.error('Fetch Saved Jobs Error:', err);
            return rejectWithValue(
                err?.response?.data?.message || 'Failed to load saved jobs'
            );
        }
    }
);

// Async thunk to save a job
export const saveJob = createAsyncThunk<
    SavedJob,
    { jobId: string; job: any },
    { state: RootState; rejectValue: string }
>(
    'saved/saveJob',
    async ({ jobId, job }, { rejectWithValue }) => {
        try {
            await api.post(`/user/jobs/save/${jobId}`);
            // Return the job data so we can add it to the saved list
            return {
                id: job.id || jobId,
                title: job.title || '',
                location: job.location,
                salary: job.salary,
                description: job.description,
                tags: job.tags,
                vacancy: job.vacancy,
                createdAt: job.createdAt,
            } as SavedJob;
        } catch (err: any) {
            console.error('Job Save Error:', err);
            return rejectWithValue(
                err?.response?.data?.message || 'Failed to save job'
            );
        }
    }
);

const savedSlice = createSlice({
    name: 'saved',
    initialState,
    reducers: {
        clearSavedJobs(state) {
            state.jobs = [];
            state.loading = false;
            state.saving = false;
            state.error = null;
            state.saveError = null;
        },
        clearSaveError(state) {
            state.saveError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // fetchSavedJobs
            .addCase(fetchSavedJobs.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSavedJobs.fulfilled, (state, action) => {
                state.jobs = action.payload;
                state.loading = false;
                state.error = null;
            })
            .addCase(fetchSavedJobs.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Something went wrong';
            })
            // saveJob
            .addCase(saveJob.pending, (state) => {
                state.saving = true;
                state.saveError = null;
            })
            .addCase(saveJob.fulfilled, (state, action) => {
                state.saving = false;
                state.saveError = null;
                // Add the job to the saved list if not already present
                const exists = state.jobs.some(j => j.id === action.payload.id);
                if (!exists) {
                    state.jobs.push(action.payload);
                }
            })
            .addCase(saveJob.rejected, (state, action) => {
                state.saving = false;
                state.saveError = action.payload ?? 'Failed to save job';
            });
    },
});

export const { clearSavedJobs, clearSaveError } = savedSlice.actions;
export default savedSlice.reducer;

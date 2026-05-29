import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios/axios';

export interface ApplicantPersonal {
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    zipCode?: string | null;
    dob?: string | null;
    gender?: string | null;
    bio?: string | null;
    avatar?: string | null;
    website?: string | null;
}

export interface ApplicantProfessional {
    title?: string | null;
    experience?: number | null;
    skills?: string[] | string | null;
    education?: string | null;
    certifications?: string[];
    currentSalary?: number | null;
    expectedSalary?: number | null;
    noticePeriod?: number | null;
    resume?: string | null;
    linkedin?: string | null;
    github?: string | null;
    portfolio?: string | null;
    companyName?: string | null;
}

export interface ApplicantUser {
    name: string;
    email: string;
    personal?: ApplicantPersonal | null;
    professional?: ApplicantProfessional | null;
}

export interface JobApplication {
    id: string;
    resumeUrl: string;
    status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
    createdAt: string;
    user: ApplicantUser;
}

export interface EmployerJob {
    id: string;
    title: string;
    location: string;
    salary: number | null;
    description: string;
    tags?: string[];
    vacancy?: number;
    available?: boolean;
    createdAt: string;
    applications: JobApplication[];
    [key: string]: any;
}


export interface UpdateJobPayload {
    id: string;
    title: string;
    vacancy: number;
    description: string;
    location: string;
    salary: number | null;
    available: boolean;
}

export interface EmployerJobState {
    jobs: EmployerJob[];
    loading: boolean;
    updateLoading: boolean;
    updateStatusLoading: boolean;
    error: string | null;
}

const initialState: EmployerJobState = {
    jobs: [],
    loading: false,
    updateLoading: false,
    updateStatusLoading: false,
    error: null,
};

export const fetchEmployerJobs = createAsyncThunk<
    EmployerJob[],
    void,
    { rejectValue: string }
>(
    'employerJob/fetchEmployerJobs',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/employ/job');
            const jobs = response.data?.employerJob || response.data?.jobs || [];
            return Array.isArray(jobs) ? jobs : [];
        } catch (err: any) {
            console.error('Fetch Employer Jobs Error:', err);
            return rejectWithValue(
                err?.response?.data?.error || 'Failed to load your jobs'
            );
        }
    }
);

export const createEmployerJob = createAsyncThunk<
    EmployerJob,
    any,
    { rejectValue: string }
>(
    'employerJob/createEmployerJob',
    async (jobData, { rejectWithValue }) => {
        try {
            const response = await api.post('/job/create', jobData);
            return response.data?.job || response.data?.employerJob || response.data;
        } catch (err: any) {
            console.error('Create Employer Job Error:', err);
            return rejectWithValue(
                err?.response?.data?.error || 'Failed to create job'
            );
        }
    }
);

export const updateEmployerJob = createAsyncThunk<
    EmployerJob,
    UpdateJobPayload,
    { rejectValue: string }
>(
    'employerJob/updateEmployerJob',
    async ({ id, ...body }, { rejectWithValue }) => {
        try {
            const response = await api.patch(`/employ/job/update/${id}`, body);
            return response.data?.data || response.data?.job || response.data;
        } catch (err: any) {
            console.error('Update Employer Job Error:', err);
            return rejectWithValue(
                err?.response?.data?.message || err?.response?.data?.error || 'Failed to update job'
            );
        }
    }
);

const employerJobSlice = createSlice({
    name: 'employerJob',
    initialState,
    reducers: {
        clearEmployerJobs(state) {
            state.jobs = [];
            state.loading = false;
            state.updateLoading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchEmployerJobs.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEmployerJobs.fulfilled, (state, action) => {
                state.jobs = action.payload;
                state.loading = false;
                state.error = null;
            })
            .addCase(fetchEmployerJobs.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Something went wrong';
            })
            .addCase(createEmployerJob.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createEmployerJob.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload) {
                    state.jobs.push(action.payload);
                }
                state.error = null;
            })
            .addCase(createEmployerJob.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Something went wrong';
            })
            // ── Update Job ──
            .addCase(updateEmployerJob.pending, (state) => {
                state.updateLoading = true;
                state.error = null;
            })
            .addCase(updateEmployerJob.fulfilled, (state, action) => {
                state.updateLoading = false;
                state.error = null;
                // Update the job in-place inside the jobs array
                const updated = action.payload;
                if (updated?.id) {
                    const idx = state.jobs.findIndex(j => j.id === updated.id);
                    if (idx !== -1) {
                        state.jobs[idx] = { ...state.jobs[idx], ...updated };
                    }
                }
            })
            .addCase(updateEmployerJob.rejected, (state, action) => {
                state.updateLoading = false;
                state.error = action.payload ?? 'Something went wrong';
            })
    },
});

export const { clearEmployerJobs } = employerJobSlice.actions;
export default employerJobSlice.reducer;

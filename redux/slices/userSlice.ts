import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { CompanyForm } from '../../components/screens/AddCompany';
// Shape of the user object returned from signup/signin API

export interface CompanyProfile {
    id: string,
    name: string,
    description: string | null,
    logoUrl: string | null,
    website: string | null,
    userId: string

}

export interface Profesional {
    id: string;
    title: string;
    experience: number;
    skills: string;
    education: string;
    certifications: string;
    currentSalary: number;
    expectedSalary: number;
    noticePeriod: number;
    resume: string;
    linkedin: string;
    github: string;
    portfolio: string;
    companyName: string | null;
}

export interface Personal {
    id: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    country: string,
    zipCode: string | null,
    dob: string | null,
    gender: string,
    bio: string,
    avatar: string,
    website: string
}

export interface UserProfile {
    id?: string;
    name?: string;
    email?: string;
    role: 'USER' | 'EMPLOYER';
    companies?: CompanyProfile[];
    personal?: Personal;
    profesional?: Profesional;

}

export interface UserState {
    token: string | null;
    user: UserProfile | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

const initialState: UserState = {
    token: null,
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null,
};

import api from '../../utils/axios/axios';

export const checkAuth = createAsyncThunk(
    'user/checkAuth',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/checkauth/');
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Check auth failed');
        }
    }
);

export const createProfessionalDetail = createAsyncThunk(
    'user/createProfessionalDetail',
    async (payload: {
        title?: string;
        companyName?: string;
        experience?: string;
        skills?: string;
        education?: string;
        certifications?: string;
        currentSalary?: string;
        expectedSalary?: string;
        noticePeriod?: string;
        resume?: string;
        linkedin?: string;
        github?: string;
        portfolio?: string;
    }, { rejectWithValue, getState }) => {
        try {
            const state: any = getState();
            const userId = state.user.user?.id;
            if (!userId) {
                return rejectWithValue('User not authenticated');
            }
            const response = await api.post(`/user/profesionaldetail/${userId}`, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || err.response?.data?.error || 'Failed to create professional detail');
        }
    }
);

export const updateProfessionalDetail = createAsyncThunk(
    'user/updateProfessionalDetail',
    async (payload: {
        id: string;
        data: {
            title?: string;
            companyName?: string;
            experience?: string;
            skills?: string;
            education?: string;
            certifications?: string;
            currentSalary?: string;
            expectedSalary?: string;
            noticePeriod?: string;
            resume?: string;
            linkedin?: string;
            github?: string;
            portfolio?: string;
        };
    }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/user/profesionaldetail/${payload.id}`, payload.data);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || err.response?.data?.error || 'Failed to update professional detail');
        }
    }
);

export const createPersonalDetail = createAsyncThunk(
    'user/createPersonalDetail',
    async (payload: any, { rejectWithValue }) => {
        try {
            const response = await api.post(`/user/personaldetail/`, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || err.response?.data?.error || 'Failed to create personal detail');
        }
    }
);

export const updatePersonalDetail = createAsyncThunk(
    'user/updatePersonalDetail',
    async (payload: { id: string, data: any }, { rejectWithValue }) => {
        try {
            const { id, data } = payload;
            const response = await api.put(`/user/personaldetail/${id}`, data);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || err.response?.data?.error || 'Failed to update personal detail');
        }
    }
);

export const CreateCompany = createAsyncThunk(
    'employer/company',
    async (payload: { data: CompanyForm }, { rejectWithValue }) => {
        try {
            const response = await api.post('/employer/company', payload.data);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || err.response?.data?.error || 'Failed to create company');
        }
    }
)

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        // Call when signup/signin request starts
        authStart(state) {
            state.loading = true;
            state.error = null;
        },

        // Call on successful signup/signin with the API response data
        authSuccess(state, action: PayloadAction<{ token: string; user: UserProfile }>) {
            state.token = action.payload.token;
            state.user = action.payload.user;
            state.isAuthenticated = true;
            state.loading = false;
            state.error = null;
        },

        // Call when signup/signin fails
        authFailure(state, action: PayloadAction<string>) {
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = action.payload;
        },

        // Call on logout to reset state
        logout(state) {
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
        },

        // Restore session from persisted token (e.g., on app launch)
        restoreSession(state, action: PayloadAction<{ token: string; user: UserProfile }>) {
            state.token = action.payload.token;
            state.user = action.payload.user;
            state.isAuthenticated = true;
            state.loading = false;
            state.error = null;
        },

        // Clear any auth error messages
        clearError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(checkAuth.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(checkAuth.fulfilled, (state, action) => {
                const userData = action.payload.user || action.payload;
                // Map API field name 'professional' to Redux state field 'profesional'
                if (userData && userData.professional && !userData.profesional) {
                    userData.profesional = userData.professional;
                    delete userData.professional;
                }
                state.user = userData;
                state.isAuthenticated = true;
                state.loading = false;
                state.error = null;
            })
            .addCase(checkAuth.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
                // DO NOT wipe the user here on network errors.
                // If it's a real 401, the axios interceptor will handle the logout globally.
            })
            .addCase(createProfessionalDetail.fulfilled, (state, action) => {
                if (state.user) {
                    state.user.profesional = action.payload.data || action.payload;
                }
            })
            .addCase(updateProfessionalDetail.fulfilled, (state, action) => {
                if (state.user) {
                    state.user.profesional = action.payload.data || action.payload;
                }
            })
            .addCase(createPersonalDetail.fulfilled, (state, action) => {
                if (state.user) {
                    state.user.personal = action.payload.data || action.payload;
                }
            })
            .addCase(updatePersonalDetail.fulfilled, (state, action) => {
                if (state.user) {
                    state.user.personal = action.payload.data || action.payload;
                }
            })
            .addCase(CreateCompany.fulfilled, (state, action) => {
                if (state.user) {
                    if (!state.user.companies) {
                        state.user.companies = [];
                    }
                    state.user.companies.push(action.payload.data || action.payload);
                }
            })
            .addCase(CreateCompany.pending, (state) => {
                state.loading = true;
            })
            .addCase(CreateCompany.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
    },
});

export const { authStart, authSuccess, authFailure, logout, restoreSession, clearError } = userSlice.actions;
export default userSlice.reducer;

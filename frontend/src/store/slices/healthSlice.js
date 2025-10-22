import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';

// 비동기 액션들
export const fetchHealthData = createAsyncThunk(
  'health/fetchHealthData',
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const response = await apiService.getHealthData(startDate, endDate);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const saveHealthData = createAsyncThunk(
  'health/saveHealthData',
  async (healthData, { rejectWithValue }) => {
    try {
      const response = await apiService.saveHealthMetric(healthData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateProfile = createAsyncThunk(
  'health/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await apiService.updateProfile(profileData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  healthData: {},
  profile: null,
  goals: {},
  loading: false,
  error: null,
  lastUpdated: null,
};

const healthSlice = createSlice({
  name: 'health',
  initialState,
  reducers: {
    clearHealthError: (state) => {
      state.error = null;
    },
    setGoals: (state, action) => {
      state.goals = action.payload;
    },
    updateHealthMetric: (state, action) => {
      const { metric, value } = action.payload;
      state.healthData[metric] = value;
      state.lastUpdated = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      // 건강 데이터 조회
      .addCase(fetchHealthData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHealthData.fulfilled, (state, action) => {
        state.loading = false;
        state.healthData = action.payload;
        state.lastUpdated = new Date().toISOString();
        state.error = null;
      })
      .addCase(fetchHealthData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // 건강 데이터 저장
      .addCase(saveHealthData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveHealthData.fulfilled, (state, action) => {
        state.loading = false;
        state.healthData = { ...state.healthData, ...action.payload };
        state.lastUpdated = new Date().toISOString();
        state.error = null;
      })
      .addCase(saveHealthData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // 프로필 업데이트
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearHealthError, setGoals, updateHealthMetric } = healthSlice.actions;
export default healthSlice.reducer;







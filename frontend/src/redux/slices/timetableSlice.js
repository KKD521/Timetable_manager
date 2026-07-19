// src/redux/slices/timetableSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { timetableService } from '../../services/timetableService';

export const generateTimetableAsync = createAsyncThunk('timetable/generate', async (requestData, { rejectWithValue }) => {
  try {
    const response = await timetableService.generate(requestData);
    return response.data.data; // List of TimetableResponse
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to generate timetable');
  }
});

export const fetchTimetableBySection = createAsyncThunk('timetable/fetchBySection', async (sectionId, { rejectWithValue }) => {
  try {
    const response = await timetableService.getBySection(sectionId);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch timetable');
  }
});

export const fetchWorkingHours = createAsyncThunk('timetable/fetchWorkingHours', async (_, { rejectWithValue }) => {
  try {
    const response = await timetableService.getWorkingHours();
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch working hours');
  }
});

export const updateWorkingHoursAsync = createAsyncThunk('timetable/updateWorkingHours', async (data, { rejectWithValue }) => {
  try {
    const response = await timetableService.updateWorkingHours(data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update working hours');
  }
});

const defaultWorkingHours = {
  startTime: '08:00',
  endTime: '16:00',
  lectureDuration: 60,
  lunchStart: '12:00',
  lunchEnd: '13:00',
  teaBreakStart: '10:00',
  teaBreakEnd: '10:15',
  workingDays: JSON.stringify(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']),
};

const timetableSlice = createSlice({
  name: 'timetable',
  initialState: {
    entries: [],
    workingHours: defaultWorkingHours,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Generate
      .addCase(generateTimetableAsync.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(generateTimetableAsync.fulfilled, (s, { payload }) => { s.loading = false; s.entries = payload; })
      .addCase(generateTimetableAsync.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      // Fetch Section
      .addCase(fetchTimetableBySection.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchTimetableBySection.fulfilled, (s, { payload }) => { s.loading = false; s.entries = payload; })
      .addCase(fetchTimetableBySection.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      // Working Hours
      .addCase(fetchWorkingHours.fulfilled, (s, { payload }) => { s.workingHours = payload; })
      .addCase(updateWorkingHoursAsync.fulfilled, (s, { payload }) => { s.workingHours = payload; });
  },
});

export default timetableSlice.reducer;

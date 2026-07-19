// src/redux/slices/classroomsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { classroomsService } from '../../services/classroomsService';

export const fetchClassrooms = createAsyncThunk('classrooms/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await classroomsService.getAll();
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch classrooms');
  }
});

export const addClassroomAsync = createAsyncThunk('classrooms/add', async (data, { rejectWithValue }) => {
  try {
    const response = await classroomsService.create(data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add classroom');
  }
});

export const updateClassroomAsync = createAsyncThunk('classrooms/update', async (data, { rejectWithValue }) => {
  try {
    const response = await classroomsService.update(data.id, data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update classroom');
  }
});

export const deleteClassroomAsync = createAsyncThunk('classrooms/delete', async (id, { rejectWithValue }) => {
  try {
    await classroomsService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete classroom');
  }
});

const classroomsSlice = createSlice({
  name: 'classrooms',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchClassrooms.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchClassrooms.fulfilled, (s, { payload }) => { s.loading = false; s.items = payload; })
      .addCase(fetchClassrooms.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      .addCase(addClassroomAsync.fulfilled, (s, { payload }) => { s.items.push(payload); })
      .addCase(updateClassroomAsync.fulfilled, (s, { payload }) => {
        const idx = s.items.findIndex(x => x.id === payload.id);
        if (idx !== -1) s.items[idx] = payload;
      })
      .addCase(deleteClassroomAsync.fulfilled, (s, { payload }) => {
        s.items = s.items.filter(x => x.id !== payload);
      });
  },
});

export default classroomsSlice.reducer;

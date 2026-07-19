// src/redux/slices/teachersSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { teachersService } from '../../services/teachersService';

export const fetchTeachers = createAsyncThunk('teachers/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await teachersService.getAll();
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch teachers');
  }
});

export const addTeacherAsync = createAsyncThunk('teachers/add', async (data, { rejectWithValue }) => {
  try {
    // data.departmentId is expected by backend instead of department object
    const response = await teachersService.create(data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add teacher');
  }
});

export const updateTeacherAsync = createAsyncThunk('teachers/update', async (data, { rejectWithValue }) => {
  try {
    const response = await teachersService.update(data.id, data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update teacher');
  }
});

export const deleteTeacherAsync = createAsyncThunk('teachers/delete', async (id, { rejectWithValue }) => {
  try {
    await teachersService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete teacher');
  }
});

const teachersSlice = createSlice({
  name: 'teachers',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchTeachers.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchTeachers.fulfilled, (s, { payload }) => { s.loading = false; s.items = payload; })
      .addCase(fetchTeachers.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      // Add
      .addCase(addTeacherAsync.fulfilled, (s, { payload }) => { s.items.push(payload); })
      // Update
      .addCase(updateTeacherAsync.fulfilled, (s, { payload }) => {
        const idx = s.items.findIndex(t => t.id === payload.id);
        if (idx !== -1) s.items[idx] = payload;
      })
      // Delete
      .addCase(deleteTeacherAsync.fulfilled, (s, { payload }) => {
        s.items = s.items.filter(t => t.id !== payload);
      });
  },
});

export default teachersSlice.reducer;

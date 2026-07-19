// src/redux/slices/departmentsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { departmentsService } from '../../services/departmentsService';

export const fetchDepartments = createAsyncThunk('departments/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await departmentsService.getAll();
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch departments');
  }
});

export const addDepartmentAsync = createAsyncThunk('departments/add', async (data, { rejectWithValue }) => {
  try {
    const response = await departmentsService.create(data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add department');
  }
});

export const updateDepartmentAsync = createAsyncThunk('departments/update', async (data, { rejectWithValue }) => {
  try {
    const response = await departmentsService.update(data.id, data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update department');
  }
});

export const deleteDepartmentAsync = createAsyncThunk('departments/delete', async (id, { rejectWithValue }) => {
  try {
    await departmentsService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete department');
  }
});

const departmentsSlice = createSlice({
  name: 'departments',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchDepartments.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchDepartments.fulfilled, (s, { payload }) => { s.loading = false; s.items = payload; })
      .addCase(fetchDepartments.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      // Add
      .addCase(addDepartmentAsync.fulfilled, (s, { payload }) => { s.items.push(payload); })
      // Update
      .addCase(updateDepartmentAsync.fulfilled, (s, { payload }) => {
        const idx = s.items.findIndex(d => d.id === payload.id);
        if (idx !== -1) s.items[idx] = payload;
      })
      // Delete
      .addCase(deleteDepartmentAsync.fulfilled, (s, { payload }) => {
        s.items = s.items.filter(d => d.id !== payload);
      });
  },
});

export default departmentsSlice.reducer;

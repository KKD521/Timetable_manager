// src/redux/slices/subjectsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { subjectsService } from '../../services/subjectsService';

export const fetchSubjects = createAsyncThunk('subjects/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await subjectsService.getAll();
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch subjects');
  }
});

export const addSubjectAsync = createAsyncThunk('subjects/add', async (data, { rejectWithValue }) => {
  try {
    const response = await subjectsService.create(data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add subject');
  }
});

export const updateSubjectAsync = createAsyncThunk('subjects/update', async (data, { rejectWithValue }) => {
  try {
    const response = await subjectsService.update(data.id, data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update subject');
  }
});

export const deleteSubjectAsync = createAsyncThunk('subjects/delete', async (id, { rejectWithValue }) => {
  try {
    await subjectsService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete subject');
  }
});

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchSubjects.fulfilled, (s, { payload }) => { s.loading = false; s.items = payload; })
      .addCase(fetchSubjects.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      .addCase(addSubjectAsync.fulfilled, (s, { payload }) => { s.items.push(payload); })
      .addCase(updateSubjectAsync.fulfilled, (s, { payload }) => {
        const idx = s.items.findIndex(x => x.id === payload.id);
        if (idx !== -1) s.items[idx] = payload;
      })
      .addCase(deleteSubjectAsync.fulfilled, (s, { payload }) => {
        s.items = s.items.filter(x => x.id !== payload);
      });
  },
});

export default subjectsSlice.reducer;

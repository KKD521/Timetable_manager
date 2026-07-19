// src/redux/slices/sectionsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { sectionsService } from '../../services/sectionsService';

export const fetchSections = createAsyncThunk('sections/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await sectionsService.getAll();
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch sections');
  }
});

export const addSectionAsync = createAsyncThunk('sections/add', async (data, { rejectWithValue }) => {
  try {
    const response = await sectionsService.create(data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add section');
  }
});

export const updateSectionAsync = createAsyncThunk('sections/update', async (data, { rejectWithValue }) => {
  try {
    const response = await sectionsService.update(data.id, data);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update section');
  }
});

export const deleteSectionAsync = createAsyncThunk('sections/delete', async (id, { rejectWithValue }) => {
  try {
    await sectionsService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete section');
  }
});

const sectionsSlice = createSlice({
  name: 'sections',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSections.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchSections.fulfilled, (s, { payload }) => { s.loading = false; s.items = payload; })
      .addCase(fetchSections.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      .addCase(addSectionAsync.fulfilled, (s, { payload }) => { s.items.push(payload); })
      .addCase(updateSectionAsync.fulfilled, (s, { payload }) => {
        const idx = s.items.findIndex(x => x.id === payload.id);
        if (idx !== -1) s.items[idx] = payload;
      })
      .addCase(deleteSectionAsync.fulfilled, (s, { payload }) => {
        s.items = s.items.filter(x => x.id !== payload);
      });
  },
});

export default sectionsSlice.reducer;

// src/redux/slices/uiSlice.js
import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    sidebarMobileOpen: false,
    theme: localStorage.getItem('theme') || 'light',
    activeModal: null,
  },
  reducers: {
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen; },
    toggleMobileSidebar(state) { state.sidebarMobileOpen = !state.sidebarMobileOpen; },
    closeMobileSidebar(state) { state.sidebarMobileOpen = false; },
    setTheme(state, action) {
      state.theme = action.payload;
      localStorage.setItem('theme', action.payload);
    },
    openModal(state, action) { state.activeModal = action.payload; },
    closeModal(state) { state.activeModal = null; },
  },
});

export const { toggleSidebar, toggleMobileSidebar, closeMobileSidebar, setTheme, openModal, closeModal } = uiSlice.actions;
export default uiSlice.reducer;

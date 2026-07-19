// src/redux/store.js
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import uiReducer from './slices/uiSlice';
import teachersReducer from './slices/teachersSlice';
import subjectsReducer from './slices/subjectsSlice';
import departmentsReducer from './slices/departmentsSlice';
import sectionsReducer from './slices/sectionsSlice';
import classroomsReducer from './slices/classroomsSlice';
import timetableReducer from './slices/timetableSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    teachers: teachersReducer,
    subjects: subjectsReducer,
    departments: departmentsReducer,
    sections: sectionsReducer,
    classrooms: classroomsReducer,
    timetable: timetableReducer,
  },
});

export default store;

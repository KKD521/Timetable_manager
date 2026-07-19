// src/utils/constants.js
export const APP_NAME = 'EduSched Pro';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const TIME_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
];

export const LECTURE_DURATIONS = [
  { label: '45 Minutes', value: 45 },
  { label: '60 Minutes', value: 60 },
];

export const SEMESTERS = [
  'Fall 2024', 'Spring 2025', 'Fall 2025', 'Spring 2026',
  'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
  'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8',
];

export const CELL_COLORS = [
  'tt-cell-blue', 'tt-cell-green', 'tt-cell-purple',
  'tt-cell-orange', 'tt-cell-pink', 'tt-cell-teal',
];

export const ROLES = {
  ADMIN: 'admin',
  FACULTY: 'faculty',
  STUDENT: 'student',
};

export const ITEMS_PER_PAGE = 10;

export const TOAST_CONFIG = {
  position: 'top-right',
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

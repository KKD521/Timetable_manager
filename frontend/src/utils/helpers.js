// src/utils/helpers.js
import { CELL_COLORS } from './constants';

export const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

export const formatTime = (time) => {
  if (!time) return '';
  return time;
};

export const getCellColor = (index) =>
  CELL_COLORS[index % CELL_COLORS.length];

export const getSubjectColor = (subjectName, subjects = []) => {
  const idx = subjects.findIndex(s => s.name === subjectName);
  return getCellColor(idx >= 0 ? idx : 0);
};

export const paginate = (items = [], page = 1, perPage = 10) => {
  const start = (page - 1) * perPage;
  return items.slice(start, start + perPage);
};

export const filterBySearch = (items = [], query = '', fields = []) => {
  if (!query.trim()) return items;
  const q = query.toLowerCase();
  return items.filter(item =>
    fields.some(f => String(item[f] ?? '').toLowerCase().includes(q))
  );
};

export const generateId = () =>
  Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

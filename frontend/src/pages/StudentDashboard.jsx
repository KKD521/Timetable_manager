// src/pages/StudentDashboard.jsx
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { TimetableGrid } from '../components/common/TimetableGrid';
import { SearchBar } from '../components/common/SearchBar';
import SchoolIcon from '@mui/icons-material/School';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { DAYS } from '../utils/constants';

const todayName = DAYS[Math.max(0, new Date().getDay() - 1)] || 'Monday';

export default function StudentDashboard() {
  const { activeTimetable } = useSelector(s => s.timetable);
  const { user } = useSelector(s => s.auth);
  const [search, setSearch] = useState('');

  const todayClasses = [];
  if (activeTimetable?.slots) {
    Object.entries(activeTimetable.slots).forEach(([time, dayData]) => {
      if (typeof dayData === 'string') return;
      const cell = dayData?.[todayName];
      if (cell) todayClasses.push({ time, ...cell });
    });
  }

  const allClasses = activeTimetable?.slots
    ? Object.values(activeTimetable.slots).filter(d => typeof d !== 'string')
        .flatMap(d => Object.values(d)).filter(Boolean)
    : [];

  const filteredTt = search.trim()
    ? {
        ...activeTimetable,
        slots: activeTimetable?.slots
          ? Object.fromEntries(
              Object.entries(activeTimetable.slots).map(([time, dayData]) => {
                if (typeof dayData === 'string') return [time, dayData];
                return [time, Object.fromEntries(
                  Object.entries(dayData).map(([day, cell]) => [
                    day,
                    cell && (
                      cell.subject?.toLowerCase().includes(search.toLowerCase()) ||
                      cell.teacher?.toLowerCase().includes(search.toLowerCase()) ||
                      cell.room?.toLowerCase().includes(search.toLowerCase())
                    ) ? cell : null
                  ])
                )];
              })
            )
          : {}
      }
    : activeTimetable;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Student Dashboard</h1>
          <p className="page-subtitle">Your academic timetable and schedule</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center">
          <SchoolIcon className="text-white" style={{ fontSize: 24 }} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: "Today's Classes", value: todayClasses.length, Icon: CalendarMonthIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Weekly Classes', value: allClasses.length, Icon: MenuBookIcon, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Subjects', value: [...new Set(allClasses.map(c => c.subject))].length, Icon: AccessTimeIcon, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(({ label, value, Icon, color, bg }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon className={color} style={{ fontSize: 22 }} />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Schedule */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Today's Schedule — {todayName}</h2>
          <span className="badge badge-blue">{todayClasses.length} classes</span>
        </div>
        {todayClasses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
            {todayClasses.map((cls, i) => {
              const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500'];
              return (
                <div key={i} className="rounded-xl border border-gray-100 p-4 hover:shadow-card-hover transition-shadow">
                  <div className={`w-2 h-8 ${colors[i % colors.length]} rounded-full mb-3`} />
                  <p className="font-bold text-gray-900">{cls.subject}</p>
                  <p className="text-xs text-gray-500 mt-1">{cls.teacher}</p>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                    <span className="text-xs text-primary-600 font-medium">{cls.time}</span>
                    <span className="text-xs text-gray-400">{cls.room}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400">No classes today</div>
        )}
      </div>

      {/* Search + Weekly View */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-semibold text-gray-800">Full Weekly Timetable</h2>
          <SearchBar value={search} onChange={setSearch} placeholder="Search subject, teacher, room…" className="w-64" />
        </div>
        <TimetableGrid timetable={filteredTt} />
      </div>
    </div>
  );
}

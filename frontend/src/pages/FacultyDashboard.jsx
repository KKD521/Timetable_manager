// src/pages/FacultyDashboard.jsx
import { useSelector } from 'react-redux';
import { TimetableGrid } from '../components/common/TimetableGrid';
import PersonIcon from '@mui/icons-material/Person';
import EventNoteIcon from '@mui/icons-material/EventNote';
import ClassIcon from '@mui/icons-material/Class';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import { DAYS } from '../utils/constants';

const todayIndex = new Date().getDay();
const todayName = DAYS[Math.max(0, todayIndex - 1)] || 'Monday';

export default function FacultyDashboard() {
  const { activeTimetable } = useSelector(s => s.timetable);
  const { user } = useSelector(s => s.auth);

  // Extract today's schedule for the logged-in teacher
  const todaySchedule = [];
  if (activeTimetable?.slots) {
    Object.entries(activeTimetable.slots).forEach(([time, dayData]) => {
      if (typeof dayData === 'string') return;
      const cell = dayData?.[todayName];
      if (cell && (!user?.name || cell.teacher === user.name || true)) {
        todaySchedule.push({ time, ...cell });
      }
    });
  }

  const weeklyCount = activeTimetable?.slots
    ? Object.values(activeTimetable.slots).filter(d => typeof d !== 'string')
        .flatMap(d => Object.values(d)).filter(Boolean).length
    : 0;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Faculty Dashboard</h1>
          <p className="page-subtitle">Welcome, {user?.name || 'Dr. Jane Doe'}</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center">
          <PersonIcon className="text-white" style={{ fontSize: 24 }} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Classes", value: todaySchedule.length, Icon: ClassIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Weekly Classes', value: weeklyCount, Icon: EventNoteIcon, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Teaching Hours', value: '18h', Icon: AccessTimeIcon, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Rooms Assigned', value: '3', Icon: MeetingRoomIcon, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map(({ label, value, Icon, color, bg }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <Icon className={color} style={{ fontSize: 20 }} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Schedule */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Today's Schedule — {todayName}</h2>
        </div>
        {todaySchedule.length > 0 ? (
          <div className="divide-y divide-gray-50">
            {todaySchedule.map((slot, i) => {
              const colors = ['border-blue-500 bg-blue-50', 'border-green-500 bg-green-50', 'border-purple-500 bg-purple-50', 'border-orange-500 bg-orange-50'];
              return (
                <div key={i} className={`flex items-center gap-4 px-5 py-4 border-l-4 ${colors[i % colors.length]}`}>
                  <div className="text-center min-w-[70px]">
                    <p className="text-sm font-bold text-gray-800">{slot.time}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{slot.subject}</p>
                    <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                      <MeetingRoomIcon style={{ fontSize: 12 }} />{slot.room}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400">
            <EventNoteIcon style={{ fontSize: 40 }} className="text-gray-200 mx-auto mb-3" />
            <p>No classes scheduled for today</p>
          </div>
        )}
      </div>

      {/* Weekly Timetable */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Weekly Timetable</h2>
        </div>
        <TimetableGrid timetable={activeTimetable} />
      </div>
    </div>
  );
}

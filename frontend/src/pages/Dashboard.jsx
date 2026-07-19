// src/pages/Dashboard.jsx
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { StatsCard } from '../components/common/StatsCard';
import PeopleIcon from '@mui/icons-material/People';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import ApartmentIcon from '@mui/icons-material/Apartment';
import ClassIcon from '@mui/icons-material/Class';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BoltIcon from '@mui/icons-material/Bolt';

const quickActions = [
  { label: 'Add Teacher', to: '/teachers', color: 'bg-blue-600' },
  { label: 'Add Subject', to: '/subjects', color: 'bg-green-600' },
  { label: 'Add Classroom', to: '/classrooms', color: 'bg-purple-600' },
  { label: 'Generate Timetable', to: '/timetable', color: 'bg-primary-600' },
];

const recentActivity = [
  { type: 'Timetable Generated', detail: 'CSE · Fall 2024 · Section A', time: '2 hours ago', color: 'bg-green-500' },
  { type: 'Teacher Added', detail: 'Dr. Sarah Connor · Mathematics', time: '5 hours ago', color: 'bg-blue-500' },
  { type: 'Subject Updated', detail: 'Data Structures · 4 hrs/week', time: '1 day ago', color: 'bg-purple-500' },
  { type: 'Department Created', detail: 'Artificial Intelligence', time: '2 days ago', color: 'bg-orange-500' },
  { type: 'Classroom Added', detail: 'RM 405 · CS Block · 50 cap.', time: '3 days ago', color: 'bg-teal-500' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const teachers = useSelector(s => s.teachers.items);
  const subjects = useSelector(s => s.subjects.items);
  const classrooms = useSelector(s => s.classrooms.items);
  const departments = useSelector(s => s.departments.items);
  const sections = useSelector(s => s.sections.items);
  const timetables = useSelector(s => s.timetable.timetables);
  const { user } = useSelector(s => s.auth);

  const stats = [
    { title: 'Total Teachers', value: teachers.length, Icon: PeopleIcon, color: 'blue', trend: 12 },
    { title: 'Total Subjects', value: subjects.length, Icon: MenuBookIcon, color: 'green', trend: 8 },
    { title: 'Total Classrooms', value: classrooms.length, Icon: MeetingRoomIcon, color: 'purple', trend: 5 },
    { title: 'Total Departments', value: departments.length, Icon: ApartmentIcon, color: 'orange', trend: 0 },
    { title: 'Total Sections', value: sections.length, Icon: ClassIcon, color: 'teal', trend: 15 },
    { title: 'Generated Timetables', value: timetables.length, Icon: CalendarMonthIcon, color: 'indigo', trend: 25 },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name?.split(' ')[0] || 'Admin'}! Here's what's happening today.</p>
        </div>
        <button
          onClick={() => navigate('/timetable')}
          className="btn-primary"
        >
          <BoltIcon style={{ fontSize: 18 }} />
          Generate Schedule
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(stat => (
          <StatsCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Recent Activity</h2>
            <span className="text-xs text-gray-400">Last 7 days</span>
          </div>
          <div className="divide-y divide-gray-50">
            {recentActivity.map((activity, i) => (
              <div key={i} className="px-5 py-3.5 flex items-start gap-3 hover:bg-gray-50/50 transition-colors">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${activity.color}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{activity.type}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{activity.detail}</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="space-y-2.5">
            {quickActions.map(action => (
              <button
                key={action.label}
                onClick={() => navigate(action.to)}
                className={`w-full flex items-center justify-between px-4 py-3 ${action.color} text-white rounded-xl font-medium text-sm hover:opacity-90 transition-opacity`}
              >
                {action.label}
                <ArrowForwardIcon style={{ fontSize: 18 }} />
              </button>
            ))}
          </div>

          {/* Summary box */}
          <div className="mt-5 bg-gray-900 rounded-xl p-4 text-white">
            <p className="text-xs text-gray-400 mb-1">Last Generation</p>
            <p className="font-bold text-lg">Oct 12, 2023</p>
            <p className="text-xs text-gray-400 mt-0.5">10:45 AM (Auto-Sync)</p>
          </div>
        </div>
      </div>

      {/* Timetable Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Weekly Classes', value: '24', badge: '+2 New', color: 'text-primary-600' },
          { label: 'Allocated Rooms', value: '12', sub: '85% Capacity', color: 'text-green-600' },
          { label: 'Teacher Load', value: '18h', sub: 'Avg / Week', color: 'text-orange-600' },
          { label: 'Active Sections', value: sections.length.toString(), sub: 'This semester', color: 'text-purple-600' },
        ].map(item => (
          <div key={item.label} className="card p-4">
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className={`text-3xl font-bold mt-1 ${item.color}`}>{item.value}</p>
            {item.badge && (
              <span className="badge badge-green mt-2">{item.badge}</span>
            )}
            {item.sub && <p className="text-xs text-gray-400 mt-1">{item.sub}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

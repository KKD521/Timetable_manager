// src/components/common/Sidebar.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { closeMobileSidebar } from '../../redux/slices/uiSlice';
import { toast } from 'react-toastify';

import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ApartmentIcon from '@mui/icons-material/Apartment';
import ClassIcon from '@mui/icons-material/Class';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import GridViewIcon from '@mui/icons-material/GridView';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import BoltIcon from '@mui/icons-material/Bolt';
import SchoolIcon from '@mui/icons-material/School';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { path: '/departments', label: 'Departments', Icon: ApartmentIcon },
  { path: '/teachers', label: 'Teachers', Icon: PeopleIcon },
  { path: '/subjects', label: 'Subjects', Icon: MenuBookIcon },
  { path: '/classrooms', label: 'Classrooms', Icon: MeetingRoomIcon },
  { path: '/sections', label: 'Sections', Icon: ClassIcon },
  { path: '/working-hours', label: 'Working Hours', Icon: ScheduleIcon },
  { path: '/timetable', label: 'Schedules', Icon: CalendarMonthIcon },
  { path: '/timetable-view', label: 'Timetable View', Icon: GridViewIcon },
];

export function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const { sidebarMobileOpen } = useSelector(s => s.ui);

  const handleLogout = () => {
    dispatch(logout());
    toast.info('Logged out successfully');
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Overlay */}
      {sidebarMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => dispatch(closeMobileSidebar())}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-56 bg-sidebar flex flex-col z-40
        shadow-sidebar transition-transform duration-300
        ${sidebarMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:flex
      `}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-5 border-b border-sidebar-border">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <SchoolIcon className="text-white" style={{ fontSize: 18 }} />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">EduSched Pro</p>
          </div>
        </div>

        {/* User Info */}
        <div className="px-4 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">
                {user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2) || 'AA'}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name || 'Academic Admin'}</p>
              <p className="text-gray-400 text-xs truncate capitalize">{user?.role || 'Admin'} · Manage Timetables</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-0.5">
          {navItems.map(({ path, label, Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => dispatch(closeMobileSidebar())}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon style={{ fontSize: 18 }} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Generate Schedule Button */}
        <div className="px-3 pb-3">
          <NavLink
            to="/timetable"
            onClick={() => dispatch(closeMobileSidebar())}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold text-sm transition-colors shadow-lg shadow-primary-900/30"
          >
            <BoltIcon style={{ fontSize: 18 }} />
            Generate Schedule
          </NavLink>
        </div>

        {/* Settings & Logout */}
        <div className="px-3 pb-4 space-y-0.5 border-t border-sidebar-border pt-3">
          <NavLink
            to="/settings"
            onClick={() => dispatch(closeMobileSidebar())}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <SettingsIcon style={{ fontSize: 18 }} />
            <span>Settings</span>
          </NavLink>
          <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-900/20">
            <LogoutIcon style={{ fontSize: 18 }} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

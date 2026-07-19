// src/components/common/Navbar.jsx
import { useDispatch, useSelector } from 'react-redux';
import { toggleMobileSidebar } from '../../redux/slices/uiSlice';
import { useNavigate, NavLink } from 'react-router-dom';
import { logout } from '../../redux/slices/authSlice';
import { toast } from 'react-toastify';

import MenuIcon from '@mui/icons-material/Menu';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import SchoolIcon from '@mui/icons-material/School';

export function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    toast.info('Logged out successfully');
    navigate('/login');
  };

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 gap-4 sticky top-0 z-20 shadow-sm">
      {/* Mobile Menu Toggle */}
      <button
        onClick={() => dispatch(toggleMobileSidebar())}
        className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
      >
        <MenuIcon fontSize="small" />
      </button>

      {/* Logo - Mobile */}
      <div className="flex items-center gap-2 lg:hidden">
        <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
          <SchoolIcon className="text-white" style={{ fontSize: 16 }} />
        </div>
        <span className="font-bold text-gray-900 text-sm">EduSched Pro</span>
      </div>

      {/* Nav Links - Desktop */}
      <nav className="hidden lg:flex items-center gap-1 ml-2">
        {[
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/timetable-view', label: 'Schedules' },
          { to: '/faculty-dashboard', label: 'Faculty' },
        ].map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-primary-600 underline decoration-2 underline-offset-4' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Divider */}
      <div className="h-6 w-px bg-gray-200 hidden lg:block" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors relative">
          <NotificationsNoneIcon fontSize="small" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>
        <button className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <HelpOutlineIcon fontSize="small" />
        </button>
      </div>

      {/* User Avatar */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-50 transition-colors"
        title="Click to logout"
      >
        <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center">
          <span className="text-white text-xs font-bold">
            {user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2) || 'AA'}
          </span>
        </div>
        <span className="text-sm font-medium text-gray-700 hidden sm:block">
          {user?.name?.split(' ')[0] || 'Profile'}
        </span>
      </button>
    </header>
  );
}

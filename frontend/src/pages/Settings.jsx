// src/pages/Settings.jsx
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { updateUser, logout } from '../redux/slices/authSlice';
import { setTheme } from '../redux/slices/uiSlice';
import { toast } from 'react-toastify';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonIcon from '@mui/icons-material/Person';
import PaletteIcon from '@mui/icons-material/Palette';
import LogoutIcon from '@mui/icons-material/Logout';
import LockIcon from '@mui/icons-material/Lock';
import CheckIcon from '@mui/icons-material/Check';

const themes = [
  { id: 'light', label: 'Light', colors: ['#ffffff', '#f3f4f6', '#4f46e5'] },
  { id: 'dark', label: 'Dark', colors: ['#111827', '#1f2937', '#6366f1'] },
  { id: 'blue', label: 'Ocean Blue', colors: ['#eff6ff', '#dbeafe', '#2563eb'] },
];

export default function Settings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const { theme } = useSelector(s => s.ui);
  const [activeTab, setActiveTab] = useState('profile');

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: user?.name || '', email: user?.email || '', role: user?.role || '' },
  });

  const { register: regPwd, handleSubmit: handlePwdSubmit, reset: resetPwd, watch } = useForm();
  const newPwd = watch('newPassword');

  const onProfileSave = (data) => {
    dispatch(updateUser(data));
    toast.success('Profile updated successfully!');
  };

  const onPasswordSave = (data) => {
    toast.success('Password changed successfully!');
    resetPwd();
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.info('Logged out');
    navigate('/login');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', Icon: PersonIcon },
    { id: 'theme', label: 'Appearance', Icon: PaletteIcon },
    { id: 'security', label: 'Security', Icon: LockIcon },
  ];

  return (
    <div className="animate-fade-in space-y-6 max-w-3xl">
      <div className="page-header">
        <h1 className="page-title flex items-center gap-2"><SettingsIcon className="text-primary-600" />Settings</h1>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Sidebar Tabs */}
        <div className="card p-3 w-full lg:w-52 flex-shrink-0 h-fit">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === id ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon style={{ fontSize: 18 }} />{label}
            </button>
          ))}
          <div className="border-t border-gray-100 mt-3 pt-3">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogoutIcon style={{ fontSize: 18 }} />Logout
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="card p-6 animate-fade-in">
              <h2 className="font-semibold text-gray-800 mb-5">Profile Information</h2>
              <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100">
                <div className="w-20 h-20 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-2xl font-bold">
                  {user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2) || 'AA'}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-lg">{user?.name}</p>
                  <p className="text-gray-500 text-sm capitalize">{user?.role} Account</p>
                  <p className="text-gray-400 text-xs mt-1">{user?.email}</p>
                </div>
              </div>
              <form onSubmit={handleSubmit(onProfileSave)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="form-label">Full Name</label>
                    <input {...register('name', { required: true })} className="form-input" />
                  </div>
                  <div className="col-span-2">
                    <label className="form-label">Email Address</label>
                    <input {...register('email')} type="email" className="form-input" />
                  </div>
                  <div>
                    <label className="form-label">Role</label>
                    <input {...register('role')} className="form-input bg-gray-50" readOnly />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="btn-primary">Save Changes</button>
                </div>
              </form>
            </div>
          )}

          {/* Theme Tab */}
          {activeTab === 'theme' && (
            <div className="card p-6 animate-fade-in">
              <h2 className="font-semibold text-gray-800 mb-5">Appearance</h2>
              <div className="grid grid-cols-3 gap-4">
                {themes.map(t => (
                  <button
                    key={t.id}
                    onClick={() => { dispatch(setTheme(t.id)); toast.success(`Theme changed to ${t.label}`); }}
                    className={`relative p-4 rounded-xl border-2 transition-all ${theme === t.id ? 'border-primary-500 shadow-lg' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    {theme === t.id && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                        <CheckIcon style={{ fontSize: 12 }} className="text-white" />
                      </div>
                    )}
                    <div className="flex gap-1.5 mb-3">
                      {t.colors.map((c, i) => (
                        <div key={i} className="w-6 h-6 rounded-full border border-gray-200 flex-1" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <p className="text-sm font-medium text-gray-800">{t.label}</p>
                  </button>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">Note: Dark mode is coming soon. Currently displaying Light theme.</p>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="card p-6 animate-fade-in">
              <h2 className="font-semibold text-gray-800 mb-5">Change Password</h2>
              <form onSubmit={handlePwdSubmit(onPasswordSave)} className="space-y-4">
                <div>
                  <label className="form-label">Current Password</label>
                  <input {...regPwd('currentPassword', { required: true })} type="password" className="form-input" placeholder="••••••••" />
                </div>
                <div>
                  <label className="form-label">New Password</label>
                  <input {...regPwd('newPassword', { required: true, minLength: 6 })} type="password" className="form-input" placeholder="Min 6 characters" />
                </div>
                <div>
                  <label className="form-label">Confirm New Password</label>
                  <input {...regPwd('confirmPassword', { required: true, validate: v => v === newPwd || 'Passwords do not match' })} type="password" className="form-input" placeholder="Repeat password" />
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="btn-primary">Update Password</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

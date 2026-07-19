// src/pages/Login.jsx
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { mockLogin } from '../redux/slices/authSlice';
import { toast } from 'react-toastify';
import SchoolIcon from '@mui/icons-material/School';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';

const demoAccounts = [
  { label: 'Admin', email: 'admin@edu.com', password: 'admin123', role: 'admin' },
  { label: 'Faculty', email: 'faculty@edu.com', password: 'faculty123', role: 'faculty' },
  { label: 'Student', email: 'student@edu.com', password: 'student123', role: 'student' },
];

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(s => s.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('admin');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: { email: 'admin@edu.com', password: 'admin123' },
  });

  const onSubmit = async (data) => {
    const result = await dispatch(mockLogin({ ...data, role: selectedRole }));
    if (mockLogin.fulfilled.match(result)) {
      toast.success('Welcome back! 🎉');
      const role = result.payload.role;
      if (role === 'faculty') navigate('/faculty-dashboard');
      else if (role === 'student') navigate('/student-dashboard');
      else navigate('/dashboard');
    } else {
      toast.error('Login failed. Please try again.');
    }
  };

  const fillDemo = (account) => {
    setSelectedRole(account.role);
    setValue('email', account.email);
    setValue('password', account.password);
  };

  return (
    <div className="animate-fade-in">
      {/* Card */}
      <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4">
            <SchoolIcon className="text-white" style={{ fontSize: 36 }} />
          </div>
          <h1 className="text-3xl font-bold text-white">EduSched Pro</h1>
          <p className="text-white/70 text-sm mt-1">Intelligent Timetable Management System</p>
        </div>

        {/* Demo Roles */}
        <div className="flex gap-2 mb-6">
          {demoAccounts.map(acc => (
            <button
              key={acc.role}
              onClick={() => fillDemo(acc)}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all border ${
                selectedRole === acc.role
                  ? 'bg-white text-primary-700 border-white shadow-lg'
                  : 'bg-white/10 text-white/80 border-white/20 hover:bg-white/20'
              }`}
            >
              {acc.label}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-white/80 text-sm font-medium mb-1.5">Email Address</label>
            <div className="relative">
              <EmailOutlinedIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" style={{ fontSize: 18 }} />
              <input
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                })}
                type="email"
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-white/40 transition-all text-sm"
              />
            </div>
            {errors.email && <p className="text-red-300 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-white/80 text-sm font-medium mb-1.5">Password</label>
            <div className="relative">
              <LockOutlinedIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" style={{ fontSize: 18 }} />
              <input
                {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80 transition-colors"
              >
                {showPassword ? <VisibilityOffIcon style={{ fontSize: 18 }} /> : <VisibilityIcon style={{ fontSize: 18 }} />}
              </button>
            </div>
            {errors.password && <p className="text-red-300 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded" defaultChecked />
              <span className="text-white/70 text-sm">Remember me</span>
            </label>
            <button type="button" className="text-white/70 text-sm hover:text-white transition-colors">
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-white text-primary-700 font-bold rounded-xl hover:bg-white/90 transition-all shadow-lg active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-300 border-t-primary-700 rounded-full animate-spin" />
                Signing in…
              </>
            ) : 'Sign In'}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-white/50 text-xs mt-6">
          © 2024 EduSched Pro · All rights reserved
        </p>
      </div>
    </div>
  );
}

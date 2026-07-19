// src/pages/WorkingHours.jsx
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { saveWorkingHours } from '../redux/slices/timetableSlice';
import { toast } from 'react-toastify';
import { DAYS } from '../utils/constants';
import ScheduleIcon from '@mui/icons-material/Schedule';
import SaveIcon from '@mui/icons-material/Save';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CoffeeIcon from '@mui/icons-material/Coffee';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import CalendarViewWeekIcon from '@mui/icons-material/CalendarViewWeek';

export default function WorkingHours() {
  const dispatch = useDispatch();
  const { workingHours } = useSelector(s => s.timetable);
  const [selectedDays, setSelectedDays] = useState(new Set(workingHours.workingDays));

  const { register, handleSubmit } = useForm({
    defaultValues: {
      startTime: workingHours.startTime,
      endTime: workingHours.endTime,
      lectureDuration: workingHours.lectureDuration,
      lunchStart: workingHours.lunchBreak?.start || '12:00',
      lunchEnd: workingHours.lunchBreak?.end || '13:00',
      teaStart: workingHours.teaBreak?.start || '10:00',
      teaEnd: workingHours.teaBreak?.end || '10:30',
    },
  });

  const toggleDay = (day) => {
    setSelectedDays(prev => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  };

  const onSubmit = (data) => {
    dispatch(saveWorkingHours({
      startTime: data.startTime,
      endTime: data.endTime,
      lectureDuration: Number(data.lectureDuration),
      lunchBreak: { start: data.lunchStart, end: data.lunchEnd },
      teaBreak: { start: data.teaStart, end: data.teaEnd },
      workingDays: [...selectedDays],
    }));
    toast.success('Working hours saved successfully!');
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2"><ScheduleIcon className="text-primary-600" />Working Hours</h1>
          <p className="page-subtitle">Configure the academic schedule parameters</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time Range */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <AccessTimeIcon className="text-primary-600" />
            <h2 className="font-semibold text-gray-800">Lecture Hours</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Start Time</label>
              <input type="time" {...register('startTime')} className="form-input" />
            </div>
            <div>
              <label className="form-label">End Time</label>
              <input type="time" {...register('endTime')} className="form-input" />
            </div>
          </div>
          <div>
            <label className="form-label">Lecture Duration</label>
            <div className="grid grid-cols-2 gap-3">
              {[{ label: '45 Minutes', value: 45 }, { label: '60 Minutes', value: 60 }].map(opt => (
                <label key={opt.value} className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                  <input type="radio" {...register('lectureDuration')} value={opt.value} className="text-primary-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{opt.label}</p>
                    <p className="text-xs text-gray-400">{opt.value === 45 ? 'Standard' : 'Extended'}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Breaks */}
        <div className="card p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <CoffeeIcon className="text-orange-600" />
            <h2 className="font-semibold text-gray-800">Break Configuration</h2>
          </div>
          <div>
            <label className="form-label flex items-center gap-1.5">
              <CoffeeIcon style={{ fontSize: 14 }} className="text-orange-500" />Tea Break
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-500 mb-1 block">Start</label><input type="time" {...register('teaStart')} className="form-input" /></div>
              <div><label className="text-xs text-gray-500 mb-1 block">End</label><input type="time" {...register('teaEnd')} className="form-input" /></div>
            </div>
          </div>
          <div>
            <label className="form-label flex items-center gap-1.5">
              <RestaurantIcon style={{ fontSize: 14 }} className="text-green-500" />Lunch Break
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-500 mb-1 block">Start</label><input type="time" {...register('lunchStart')} className="form-input" /></div>
              <div><label className="text-xs text-gray-500 mb-1 block">End</label><input type="time" {...register('lunchEnd')} className="form-input" /></div>
            </div>
          </div>
        </div>

        {/* Working Days */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <CalendarViewWeekIcon className="text-primary-600" />
            <h2 className="font-semibold text-gray-800">Working Days</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {DAYS.map(day => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all border ${
                  selectedDays.has(day)
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">{selectedDays.size} working days selected</p>
        </div>

        {/* Save */}
        <div className="lg:col-span-2 flex justify-end">
          <button type="submit" className="btn-primary px-8 py-3 text-base">
            <SaveIcon style={{ fontSize: 20 }} />
            Save Working Hours
          </button>
        </div>
      </form>
    </div>
  );
}

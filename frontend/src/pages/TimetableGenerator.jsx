// src/pages/TimetableGenerator.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { generateTimetableAsync, fetchWorkingHours } from '../redux/slices/timetableSlice';
import { fetchDepartments } from '../redux/slices/departmentsSlice';
import { toast } from 'react-toastify';
import { TimetableGrid } from '../components/common/TimetableGrid';
import { TimetableLoader } from '../components/common/Loader';
import { DAYS } from '../utils/constants';
import BoltIcon from '@mui/icons-material/Bolt';
import PrintIcon from '@mui/icons-material/Print';
import DownloadIcon from '@mui/icons-material/Download';
import FilterListIcon from '@mui/icons-material/FilterList';
import TuneIcon from '@mui/icons-material/Tune';

function generateRandomTimetable(dept, semester, section, teachers, subjects, classrooms) {
  const filteredSubjects = subjects.filter(s => s.department === dept || subjects.length <= 3);
  const useSubjects = filteredSubjects.length > 0 ? filteredSubjects : subjects.slice(0, 5);
  const timeSlots = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM'];

  const slots = {};
  timeSlots.forEach((slot, i) => {
    if (slot === '10:00 AM') { slots[slot] = 'TEA BREAK'; return; }
    if (slot === '12:00 PM') { slots[slot] = 'LUNCH INTERVAL'; return; }

    slots[slot] = {};
    DAYS.forEach((day, j) => {
      const shouldAssign = Math.random() > 0.45;
      if (!shouldAssign) { slots[slot][day] = null; return; }
      const subj = useSubjects[(i + j) % useSubjects.length];
      const teacher = teachers[(i + j * 2) % teachers.length];
      const room = classrooms[(i + j) % classrooms.length];
      slots[slot][day] = {
        subject: subj?.name || 'Subject',
        teacher: teacher?.name || '',
        room: room?.name || 'RM 101',
      };
    });
  });

  return {
    department: dept,
    semester,
    section,
    generatedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    slots,
  };
}

export default function TimetableGenerator() {
  const dispatch = useDispatch();
  const departments = useSelector(s => s.departments.items);
  const loading = useSelector(s => s.timetable.loading);
  const error = useSelector(s => s.timetable.error);
  const sections = useSelector(s => s.sections.items);
  const teachers = useSelector(s => s.teachers.items);
  const subjects = useSelector(s => s.subjects.items);
  const classrooms = useSelector(s => s.classrooms.items);
  
  const [selectedDept, setSelectedDept] = useState('');
  const [semester, setSemester] = useState('Fall 2024');
  const [section, setSection] = useState('Section A');
  const [filterTeacher, setFilterTeacher] = useState('');
  const [filterRoom, setFilterRoom] = useState('');

  const uniqueSemesters = [...new Set(sections.map(s => s.semester))];
  const uniqueSections = [...new Set(sections.filter(s => s.department === dept).map(s => s.name))];

  const handleGenerate = async () => {
    if (!dept || !semester || !section) {
      toast.warning('Please select Department, Semester, and Section');
      return;
    }
    dispatch(setGenerating(true));
    setGenerated(false);

    await new Promise(r => setTimeout(r, 2500));

    const newTimetable = generateRandomTimetable(dept, semester, section, teachers, subjects, classrooms);
    dispatch(addTimetable(newTimetable));
    dispatch(setGenerating(false));
    setGenerated(true);
    toast.success('Timetable generated successfully! ✨');
  };

  const { activeTimetable: tt } = useSelector(s => s.timetable);

  return (
    <div className="animate-fade-in space-y-6">
      {/* Controls */}
      <div className="card p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="form-label">Department</label>
            <select value={dept} onChange={e => setDept(e.target.value)} className="form-input">
              <option value="">Select Department</option>
              {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>
          </div>
          <div className="w-44">
            <label className="form-label">Semester</label>
            <select value={semester} onChange={e => setSemester(e.target.value)} className="form-input">
              {uniqueSemesters.length > 0
                ? uniqueSemesters.map(s => <option key={s} value={s}>{s}</option>)
                : ['Fall 2024', 'Spring 2025'].map(s => <option key={s} value={s}>{s}</option>)
              }
            </select>
          </div>
          <div className="w-44">
            <label className="form-label">Section</label>
            <select value={section} onChange={e => setSection(e.target.value)} className="form-input">
              {(uniqueSections.length > 0 ? uniqueSections : ['Section A', 'Section B']).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="btn-primary px-6 py-2.5 text-sm font-semibold"
          >
            <BoltIcon style={{ fontSize: 18 }} />
            {generating ? 'Generating…' : 'Generate Timetable'}
          </button>
        </div>
      </div>

      {/* Generating Loader */}
      {generating && (
        <div className="card">
          <TimetableLoader />
        </div>
      )}

      {/* Timetable Result */}
      {!generating && tt && (
        <div className="card overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Master Timetable</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {tt.department} | {tt.semester} | {tt.section}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="btn-secondary">
                  <PrintIcon style={{ fontSize: 16 }} />Print
                </button>
                <button className="btn-primary">
                  <DownloadIcon style={{ fontSize: 16 }} />Export PDF
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <div className="flex items-center gap-1.5 text-gray-500 text-sm">
                <FilterListIcon style={{ fontSize: 16 }} />Filters:
              </div>
              {filterTeacher && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                  Teacher: {filterTeacher}
                  <button onClick={() => setFilterTeacher('')} className="hover:text-primary-900">×</button>
                </span>
              )}
              {filterRoom && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                  Room: {filterRoom}
                  <button onClick={() => setFilterRoom('')} className="hover:text-primary-900">×</button>
                </span>
              )}
              {!filterTeacher && !filterRoom && (
                <>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">Teacher: All</span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">Room: All</span>
                </>
              )}
              <div className="ml-auto">
                <input
                  placeholder="Search Teacher/Room…"
                  className="form-input text-xs py-1.5 w-48"
                  onChange={e => {
                    const v = e.target.value;
                    setFilterTeacher(v);
                    setFilterRoom(v);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Grid */}
          <TimetableGrid timetable={tt} />

          {/* Bottom Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-gray-100">
            {[
              { label: 'Weekly Classes', value: '24', badge: '+2 New', badgeColor: 'badge-green' },
              { label: 'Allocated Rooms', value: classrooms.length.toString(), sub: '85% Capacity' },
              { label: 'Teacher Load', value: '18h', sub: 'Avg / Week' },
              { label: 'Last Generation', value: tt.generatedAt || 'Today', sub: '(Auto-Sync)', dark: true },
            ].map((item, i) => (
              <div key={i} className={`p-4 ${i < 3 ? 'border-r border-gray-100' : ''} ${item.dark ? 'bg-gray-900' : ''}`}>
                <p className={`text-xs font-medium ${item.dark ? 'text-gray-400' : 'text-gray-500'}`}>{item.label}</p>
                <p className={`text-2xl font-bold mt-1 ${item.dark ? 'text-white' : 'text-gray-900'}`}>{item.value}</p>
                {item.badge && <span className={`badge ${item.badgeColor} mt-1`}>{item.badge}</span>}
                {item.sub && <p className={`text-xs mt-0.5 ${item.dark ? 'text-gray-500' : 'text-gray-400'}`}>{item.sub}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

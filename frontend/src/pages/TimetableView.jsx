// src/pages/TimetableView.jsx
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { TimetableGrid } from '../components/common/TimetableGrid';
import { SearchBar } from '../components/common/SearchBar';
import GridViewIcon from '@mui/icons-material/GridView';
import FilterListIcon from '@mui/icons-material/FilterList';
import PrintIcon from '@mui/icons-material/Print';
import DownloadIcon from '@mui/icons-material/Download';

export default function TimetableView() {
  const { timetables, activeTimetable } = useSelector(s => s.timetable);
  const departments = useSelector(s => s.departments.items);
  const teachers = useSelector(s => s.teachers.items);
  const classrooms = useSelector(s => s.classrooms.items);

  const [filterDept, setFilterDept] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [filterTeacher, setFilterTeacher] = useState('');
  const [filterRoom, setFilterRoom] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTtIndex, setSelectedTtIndex] = useState(0);

  const selectedTt = timetables[selectedTtIndex] || activeTimetable;

  const uniqueSemesters = [...new Set(timetables.map(t => t.semester))];
  const uniqueSections = [...new Set(timetables.map(t => t.section))];

  return (
    <div className="animate-fade-in space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2"><GridViewIcon className="text-primary-600" />Timetable View</h1>
          <p className="page-subtitle">{timetables.length} timetable(s) generated</p>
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
      <div className="card p-4">
        <div className="flex items-center gap-2 mb-3">
          <FilterListIcon className="text-gray-400" style={{ fontSize: 18 }} />
          <span className="text-sm font-medium text-gray-700">Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="form-input w-auto min-w-[180px]">
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          <select value={filterSemester} onChange={e => setFilterSemester(e.target.value)} className="form-input w-auto min-w-[140px]">
            <option value="">All Semesters</option>
            {uniqueSemesters.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filterSection} onChange={e => setFilterSection(e.target.value)} className="form-input w-auto min-w-[130px]">
            <option value="">All Sections</option>
            {uniqueSections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filterTeacher} onChange={e => setFilterTeacher(e.target.value)} className="form-input w-auto min-w-[160px]">
            <option value="">All Teachers</option>
            {teachers.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
          </select>
          <select value={filterRoom} onChange={e => setFilterRoom(e.target.value)} className="form-input w-auto min-w-[120px]">
            <option value="">All Rooms</option>
            {classrooms.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search Teacher/Room…" className="min-w-[200px]" />
        </div>
      </div>

      {/* Timetable selector tabs */}
      {timetables.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {timetables.map((tt, i) => (
            <button
              key={i}
              onClick={() => setSelectedTtIndex(i)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                selectedTtIndex === i ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300'
              }`}
            >
              {tt.department?.split(' ').slice(0, 2).join(' ')} · {tt.semester} · {tt.section}
            </button>
          ))}
        </div>
      )}

      {/* Main Grid */}
      {selectedTt ? (
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 text-lg">
              {selectedTt.department} — {selectedTt.semester} — {selectedTt.section}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Generated: {selectedTt.generatedAt || 'N/A'}</p>
          </div>
          <TimetableGrid timetable={selectedTt} />
        </div>
      ) : (
        <div className="card p-20 text-center">
          <GridViewIcon className="text-gray-200 mx-auto" style={{ fontSize: 60 }} />
          <p className="text-gray-400 mt-4">No timetable generated yet.</p>
          <a href="/timetable" className="btn-primary mt-4 inline-flex">Generate Now</a>
        </div>
      )}
    </div>
  );
}

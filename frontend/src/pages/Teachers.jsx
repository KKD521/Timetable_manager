// src/pages/Teachers.jsx
import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchTeachers, addTeacherAsync, updateTeacherAsync, deleteTeacherAsync, updateAvailabilityAsync } from '../redux/slices/teachersSlice';
import { useCrud } from '../hooks/useCrud';
import { usePagination } from '../hooks/usePagination';
import { filterBySearch } from '../utils/helpers';
import { DAYS, ITEMS_PER_PAGE } from '../utils/constants';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { SearchBar } from '../components/common/SearchBar';
import { Pagination } from '../components/common/Pagination';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PeopleIcon from '@mui/icons-material/People';
import { getInitials } from '../utils/helpers';

function TeacherForm({ defaultValues, onSubmit, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  const departments = useSelector(s => s.departments.items);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Full Name *</label>
          <input {...register('name', { required: 'Name is required' })} className="form-input" placeholder="Dr. John Doe" />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="form-label">Email *</label>
          <input {...register('email', { required: 'Email required', pattern: { value: /^\S+@\S+$/, message: 'Invalid email' } })} className="form-input" placeholder="john@edu.com" />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Phone</label>
          <input {...register('phone')} className="form-input" placeholder="+1-555-0100" />
        </div>
        <div>
          <label className="form-label">Department *</label>
          <select {...register('department', { required: 'Department required' })} className="form-input">
            <option value="">Select Department</option>
            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          {errors.department && <p className="form-error">{errors.department.message}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Specialization</label>
          <input {...register('specialization')} className="form-input" placeholder="Data Structures" />
        </div>
        <div>
          <label className="form-label">Status</label>
          <select {...register('status')} className="form-input">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Teacher</button>
      </div>
    </form>
  );
}

function AvailabilityModal({ teacher, onClose, onSave }) {
  const TIME_SLOTS = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'];
  const [avail, setAvail] = useState(teacher?.availability || {});

  const toggle = (day, slot) => {
    setAvail(prev => {
      const daySlots = prev[day] || [];
      const exists = daySlots.includes(slot);
      return { ...prev, [day]: exists ? daySlots.filter(s => s !== slot) : [...daySlots, slot] };
    });
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Availability — ${teacher?.name}`} size="xl"
      footer={<><button onClick={onClose} className="btn-secondary">Cancel</button><button onClick={() => onSave(avail)} className="btn-primary">Save Availability</button></>}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="text-left pb-3 text-gray-500 font-medium">Time</th>
              {DAYS.map(d => <th key={d} className="pb-3 text-gray-700 font-semibold text-center">{d.slice(0, 3)}</th>)}
            </tr>
          </thead>
          <tbody>
            {TIME_SLOTS.map(slot => (
              <tr key={slot} className="border-t border-gray-50">
                <td className="py-2 pr-4 text-gray-500 whitespace-nowrap font-medium">{slot}</td>
                {DAYS.map(day => {
                  const available = (avail[day] || []).includes(slot);
                  return (
                    <td key={day} className="py-2 text-center">
                      <button
                        onClick={() => toggle(day, slot)}
                        className={`w-8 h-7 rounded-md border transition-all text-xs font-medium ${available ? 'bg-green-500 border-green-400 text-white' : 'bg-gray-100 border-gray-200 text-gray-400 hover:bg-gray-200'}`}
                      >
                        {available ? '✓' : ''}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

export default function Teachers() {
  const dispatch = useDispatch();
  const teachers = useSelector(s => s.teachers.items);
  const loading = useSelector(s => s.teachers.loading);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [availTeacher, setAvailTeacher] = useState(null);
  const departments = useSelector(s => s.departments.items);

  useEffect(() => {
    dispatch(fetchTeachers());
  }, [dispatch]);

  const crud = useCrud({ items: teachers, addAction: addTeacherAsync, updateAction: updateTeacherAsync, deleteAction: deleteTeacherAsync, dispatch, entityName: 'Teacher' });

  const filtered = useMemo(() => {
    let res = filterBySearch(teachers, search, ['name', 'email', 'specialization']);
    if (filterDept) res = res.filter(t => t.department === filterDept);
    return res;
  }, [teachers, search, filterDept]);

  const { page, totalPages, paginatedItems, goToPage } = usePagination(filtered, ITEMS_PER_PAGE);

  const handleSaveAvailability = (availability) => {
    dispatch(updateAvailability({ id: availTeacher.id, availability }));
    setAvailTeacher(null);
  };

  return (
    <div className="animate-fade-in space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2"><PeopleIcon className="text-primary-600" />Teachers</h1>
          <p className="page-subtitle">{teachers.length} teachers registered</p>
        </div>
        <button onClick={crud.openAdd} className="btn-primary"><AddIcon style={{ fontSize: 18 }} />Add Teacher</button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name, email…" className="flex-1" />
        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="form-input w-full sm:w-48">
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Teacher', 'Email', 'Department', 'Specialization', 'Status', 'Actions'].map(h => (
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">No teachers found</td></tr>
              ) : paginatedItems.map(teacher => (
                <tr key={teacher.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {getInitials(teacher.name)}
                      </div>
                      <span className="font-medium text-gray-900">{teacher.name}</span>
                    </div>
                  </td>
                  <td className="table-cell text-gray-500">{teacher.email}</td>
                  <td className="table-cell">{teacher.department}</td>
                  <td className="table-cell text-gray-500">{teacher.specialization}</td>
                  <td className="table-cell">
                    <span className={teacher.status === 'active' ? 'badge badge-green' : 'badge badge-red'}>
                      {teacher.status}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setAvailTeacher(teacher)} className="btn-ghost text-teal-600 hover:bg-teal-50 px-2 py-1.5" title="Availability">
                        <EventAvailableIcon style={{ fontSize: 16 }} />
                      </button>
                      <button onClick={() => crud.openEdit(teacher)} className="btn-ghost text-primary-600 hover:bg-primary-50 px-2 py-1.5">
                        <EditIcon style={{ fontSize: 16 }} />
                      </button>
                      <button onClick={() => crud.openDelete(teacher.id)} className="btn-ghost text-red-500 hover:bg-red-50 px-2 py-1.5">
                        <DeleteIcon style={{ fontSize: 16 }} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} totalItems={filtered.length} perPage={ITEMS_PER_PAGE} />
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={crud.modalOpen} onClose={crud.closeModal} title={crud.editingItem ? 'Edit Teacher' : 'Add Teacher'} size="md">
        <TeacherForm defaultValues={crud.editingItem || { status: 'active' }} onSubmit={crud.handleSubmit} onClose={crud.closeModal} />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog isOpen={crud.deleteDialogOpen} onClose={crud.closeDelete} onConfirm={crud.handleDelete}
        title="Delete Teacher" message="This will permanently remove the teacher and their schedule data." />

      {/* Availability Modal */}
      {availTeacher && (
        <AvailabilityModal teacher={availTeacher} onClose={() => setAvailTeacher(null)} onSave={handleSaveAvailability} />
      )}
    </div>
  );
}

// src/pages/Subjects.jsx
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchSubjects, addSubjectAsync, updateSubjectAsync, deleteSubjectAsync } from '../redux/slices/subjectsSlice';
import { useCrud } from '../hooks/useCrud';
import { usePagination } from '../hooks/usePagination';
import { filterBySearch } from '../utils/helpers';
import { ITEMS_PER_PAGE } from '../utils/constants';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { SearchBar } from '../components/common/SearchBar';
import { Pagination } from '../components/common/Pagination';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MenuBookIcon from '@mui/icons-material/MenuBook';

function SubjectForm({ defaultValues, onSubmit, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  const departments = useSelector(s => s.departments.items);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Subject Name *</label>
          <input {...register('name', { required: 'Name required' })} className="form-input" placeholder="Data Structures" />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="form-label">Subject Code *</label>
          <input {...register('code', { required: 'Code required' })} className="form-input" placeholder="CS301" />
          {errors.code && <p className="form-error">{errors.code.message}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Department *</label>
          <select {...register('department', { required: 'Required' })} className="form-input">
            <option value="">Select Department</option>
            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          {errors.department && <p className="form-error">{errors.department.message}</p>}
        </div>
        <div>
          <label className="form-label">Weekly Lecture Hours *</label>
          <input type="number" {...register('weeklyHours', { required: 'Required', min: 1, max: 20 })} className="form-input" placeholder="3" />
          {errors.weeklyHours && <p className="form-error">{errors.weeklyHours.message}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Type</label>
          <select {...register('type')} className="form-input">
            <option value="Theory">Theory</option>
            <option value="Lab">Lab</option>
            <option value="Tutorial">Tutorial</option>
          </select>
        </div>
        <div>
          <label className="form-label">Semester</label>
          <input {...register('semester')} className="form-input" placeholder="Semester 3" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Subject</button>
      </div>
    </form>
  );
}

export default function Subjects() {
  const dispatch = useDispatch();
  const subjects = useSelector(s => s.subjects.items);
  const loading = useSelector(s => s.subjects.loading);
  const departments = useSelector(s => s.departments.items);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchSubjects());
  }, [dispatch]);

  const crud = useCrud({ items: subjects, addAction: addSubjectAsync, updateAction: updateSubjectAsync, deleteAction: deleteSubjectAsync, dispatch, entityName: 'Subject' });

  const filtered = useMemo(() => filterBySearch(subjects, search, ['name', 'code', 'department']), [subjects, search]);
  const { page, totalPages, paginatedItems, goToPage } = usePagination(filtered, ITEMS_PER_PAGE);

  const typeColors = { Theory: 'badge-blue', Lab: 'badge-purple', Tutorial: 'badge-green' };

  return (
    <div className="animate-fade-in space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2"><MenuBookIcon className="text-primary-600" />Subjects</h1>
          <p className="page-subtitle">{subjects.length} subjects configured</p>
        </div>
        <button onClick={crud.openAdd} className="btn-primary"><AddIcon style={{ fontSize: 18 }} />Add Subject</button>
      </div>

      <div className="card p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name, code, department…" className="max-w-sm" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Subject', 'Code', 'Department', 'Weekly Hours', 'Type', 'Semester', 'Actions'].map(h => (
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">No subjects found</td></tr>
              ) : paginatedItems.map(subject => (
                <tr key={subject.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="table-cell font-medium text-gray-900">{subject.name}</td>
                  <td className="table-cell"><span className="badge badge-blue font-mono">{subject.code}</span></td>
                  <td className="table-cell text-gray-500">{subject.department}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-500 rounded-full" style={{ width: `${Math.min(100, (subject.weeklyHours / 6) * 100)}%` }} />
                      </div>
                      <span className="text-gray-700 font-medium">{subject.weeklyHours}h</span>
                    </div>
                  </td>
                  <td className="table-cell"><span className={`badge ${typeColors[subject.type] || 'badge-blue'}`}>{subject.type}</span></td>
                  <td className="table-cell text-gray-500">{subject.semester}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button onClick={() => crud.openEdit(subject)} className="btn-ghost text-primary-600 hover:bg-primary-50 px-2 py-1.5">
                        <EditIcon style={{ fontSize: 16 }} />
                      </button>
                      <button onClick={() => crud.openDelete(subject.id)} className="btn-ghost text-red-500 hover:bg-red-50 px-2 py-1.5">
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

      <Modal isOpen={crud.modalOpen} onClose={crud.closeModal} title={crud.editingItem ? 'Edit Subject' : 'Add Subject'} size="md">
        <SubjectForm defaultValues={crud.editingItem || { type: 'Theory', weeklyHours: 3 }} onSubmit={crud.handleSubmit} onClose={crud.closeModal} />
      </Modal>
      <ConfirmDialog isOpen={crud.deleteDialogOpen} onClose={crud.closeDelete} onConfirm={crud.handleDelete} title="Delete Subject" />
    </div>
  );
}

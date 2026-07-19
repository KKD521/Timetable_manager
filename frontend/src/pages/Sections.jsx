// src/pages/Sections.jsx
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchSections, addSectionAsync, updateSectionAsync, deleteSectionAsync } from '../redux/slices/sectionsSlice';
import { useCrud } from '../hooks/useCrud';
import { usePagination } from '../hooks/usePagination';
import { filterBySearch } from '../utils/helpers';
import { ITEMS_PER_PAGE, SEMESTERS } from '../utils/constants';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { SearchBar } from '../components/common/SearchBar';
import { Pagination } from '../components/common/Pagination';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ClassIcon from '@mui/icons-material/Class';
import GroupsIcon from '@mui/icons-material/Groups';

function SectionForm({ defaultValues, onSubmit, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  const departments = useSelector(s => s.departments.items);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Section Name *</label>
          <input {...register('name', { required: 'Required' })} className="form-input" placeholder="Section A" />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="form-label">Department *</label>
          <select {...register('department', { required: 'Required' })} className="form-input">
            <option value="">Select Department</option>
            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          {errors.department && <p className="form-error">{errors.department.message}</p>}
        </div>
        <div>
          <label className="form-label">Semester *</label>
          <select {...register('semester', { required: 'Required' })} className="form-input">
            <option value="">Select Semester</option>
            {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {errors.semester && <p className="form-error">{errors.semester.message}</p>}
        </div>
        <div>
          <label className="form-label">Student Strength *</label>
          <input type="number" {...register('strength', { required: 'Required', min: 1 })} className="form-input" placeholder="45" />
          {errors.strength && <p className="form-error">{errors.strength.message}</p>}
        </div>
        <div>
          <label className="form-label">Room ID</label>
          <input {...register('roomId')} className="form-input" placeholder="RM-101" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Section</button>
      </div>
    </form>
  );
}

export default function Sections() {
  const dispatch = useDispatch();
  const sections = useSelector(s => s.sections.items);
  const loading = useSelector(s => s.sections.loading);
  const departments = useSelector(s => s.departments.items);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchSections());
  }, [dispatch]);

  const crud = useCrud({ items: sections, addAction: addSectionAsync, updateAction: updateSectionAsync, deleteAction: deleteSectionAsync, dispatch, entityName: 'Section' });

  const filtered = useMemo(() => filterBySearch(sections, search, ['name', 'department', 'semester']), [sections, search]);
  const { page, totalPages, paginatedItems, goToPage } = usePagination(filtered, ITEMS_PER_PAGE);

  const semesterColors = ['bg-blue-100 text-blue-700', 'bg-green-100 text-green-700', 'bg-purple-100 text-purple-700', 'bg-orange-100 text-orange-700'];

  return (
    <div className="animate-fade-in space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2"><ClassIcon className="text-primary-600" />Sections / Classes</h1>
          <p className="page-subtitle">{sections.length} sections across all departments</p>
        </div>
        <button onClick={crud.openAdd} className="btn-primary"><AddIcon style={{ fontSize: 18 }} />Add Section</button>
      </div>

      <div className="card p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name, department, semester…" className="max-w-sm" />
      </div>

      {/* Section cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sections.map((sec, i) => (
          <div key={sec.id} className="card p-4 hover:shadow-card-hover transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                <ClassIcon className="text-primary-600" style={{ fontSize: 20 }} />
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${semesterColors[i % semesterColors.length]}`}>
                {sec.semester}
              </span>
            </div>
            <h3 className="font-bold text-gray-900">{sec.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5 truncate">{sec.department}</p>
            <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-gray-50">
              <GroupsIcon style={{ fontSize: 14 }} className="text-gray-400" />
              <span className="text-xs text-gray-600 font-medium">{sec.strength} students</span>
              {sec.roomId && <span className="text-xs text-gray-400 ml-auto">{sec.roomId}</span>}
            </div>
            <div className="flex gap-1 mt-3">
              <button onClick={() => crud.openEdit(sec)} className="flex-1 btn-secondary text-xs py-1.5 justify-center"><EditIcon style={{ fontSize: 14 }} />Edit</button>
              <button onClick={() => crud.openDelete(sec.id)} className="btn-ghost text-red-500 hover:bg-red-50 px-2"><DeleteIcon style={{ fontSize: 16 }} /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['Section', 'Department', 'Semester', 'Strength', 'Room', 'Actions'].map(h => (
                <th key={h} className="table-header text-left">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.map((sec, i) => (
                <tr key={sec.id} className="hover:bg-gray-50/50">
                  <td className="table-cell font-medium text-gray-900">{sec.name}</td>
                  <td className="table-cell text-gray-500">{sec.department}</td>
                  <td className="table-cell"><span className={`badge ${semesterColors[i % semesterColors.length]}`}>{sec.semester}</span></td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5">
                      <GroupsIcon style={{ fontSize: 14 }} className="text-gray-400" />
                      {sec.strength}
                    </div>
                  </td>
                  <td className="table-cell text-gray-500">{sec.roomId || '—'}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button onClick={() => crud.openEdit(sec)} className="btn-ghost text-primary-600 px-2 py-1.5"><EditIcon style={{ fontSize: 16 }} /></button>
                      <button onClick={() => crud.openDelete(sec.id)} className="btn-ghost text-red-500 px-2 py-1.5"><DeleteIcon style={{ fontSize: 16 }} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} totalItems={filtered.length} perPage={ITEMS_PER_PAGE} />}
      </div>

      <Modal isOpen={crud.modalOpen} onClose={crud.closeModal} title={crud.editingItem ? 'Edit Section' : 'Add Section'} size="md">
        <SectionForm defaultValues={crud.editingItem || {}} onSubmit={crud.handleSubmit} onClose={crud.closeModal} />
      </Modal>
      <ConfirmDialog isOpen={crud.deleteDialogOpen} onClose={crud.closeDelete} onConfirm={crud.handleDelete} title="Delete Section" />
    </div>
  );
}

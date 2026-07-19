// src/pages/Departments.jsx
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchDepartments, addDepartmentAsync, updateDepartmentAsync, deleteDepartmentAsync } from '../redux/slices/departmentsSlice';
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
import ApartmentIcon from '@mui/icons-material/Apartment';

function DepartmentForm({ defaultValues, onSubmit, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="form-label">Department Name *</label>
          <input {...register('name', { required: 'Name required' })} className="form-input" placeholder="Computer Science & Engineering" />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="form-label">Code *</label>
          <input {...register('code', { required: 'Code required' })} className="form-input" placeholder="CSE" />
          {errors.code && <p className="form-error">{errors.code.message}</p>}
        </div>
        <div>
          <label className="form-label">Department Head</label>
          <input {...register('head')} className="form-input" placeholder="Dr. Smith" />
        </div>
        <div>
          <label className="form-label">Total Teachers</label>
          <input type="number" {...register('totalTeachers')} className="form-input" placeholder="0" defaultValue={0} />
        </div>
        <div>
          <label className="form-label">Total Subjects</label>
          <input type="number" {...register('totalSubjects')} className="form-input" placeholder="0" defaultValue={0} />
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
        <button type="submit" className="btn-primary">Save Department</button>
      </div>
    </form>
  );
}

export default function Departments() {
  const dispatch = useDispatch();
  const departments = useSelector(s => s.departments.items);
  const loading = useSelector(s => s.departments.loading);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchDepartments());
  }, [dispatch]);

  const crud = useCrud({ items: departments, addAction: addDepartmentAsync, updateAction: updateDepartmentAsync, deleteAction: deleteDepartmentAsync, dispatch, entityName: 'Department' });

  const filtered = useMemo(() => filterBySearch(departments, search, ['name', 'code', 'head']), [departments, search]);
  const { page, totalPages, paginatedItems, goToPage } = usePagination(filtered, ITEMS_PER_PAGE);

  const deptColors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-teal-500', 'bg-pink-500'];

  return (
    <div className="animate-fade-in space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2"><ApartmentIcon className="text-primary-600" />Departments</h1>
          <p className="page-subtitle">{departments.length} departments registered</p>
        </div>
        <button onClick={crud.openAdd} className="btn-primary"><AddIcon style={{ fontSize: 18 }} />Add Department</button>
      </div>

      {/* Cards view */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {departments.map((dept, i) => (
          <div key={dept.id} className="card p-4 hover:shadow-card-hover transition-shadow">
            <div className={`w-10 h-10 ${deptColors[i % deptColors.length]} rounded-xl flex items-center justify-center mb-3`}>
              <ApartmentIcon className="text-white" style={{ fontSize: 20 }} />
            </div>
            <h3 className="font-semibold text-gray-900 text-sm">{dept.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{dept.code} · {dept.head || 'No Head'}</p>
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-50">
              <span className="text-xs text-gray-600"><strong>{dept.totalTeachers}</strong> Teachers</span>
              <span className="text-xs text-gray-600"><strong>{dept.totalSubjects}</strong> Subjects</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search departments…" className="max-w-sm" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['Department', 'Code', 'Head', 'Teachers', 'Subjects', 'Status', 'Actions'].map(h => (
                <th key={h} className="table-header text-left">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.map((dept, i) => (
                <tr key={dept.id} className="hover:bg-gray-50/50">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 ${deptColors[i % deptColors.length]} rounded-lg flex items-center justify-center text-white text-xs font-bold`}>
                        {dept.code?.slice(0, 2)}
                      </div>
                      <span className="font-medium text-gray-900">{dept.name}</span>
                    </div>
                  </td>
                  <td className="table-cell font-mono text-gray-600">{dept.code}</td>
                  <td className="table-cell text-gray-500">{dept.head || '—'}</td>
                  <td className="table-cell">{dept.totalTeachers}</td>
                  <td className="table-cell">{dept.totalSubjects}</td>
                  <td className="table-cell"><span className={dept.status === 'active' ? 'badge badge-green' : 'badge badge-red'}>{dept.status}</span></td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button onClick={() => crud.openEdit(dept)} className="btn-ghost text-primary-600 px-2 py-1.5"><EditIcon style={{ fontSize: 16 }} /></button>
                      <button onClick={() => crud.openDelete(dept.id)} className="btn-ghost text-red-500 px-2 py-1.5"><DeleteIcon style={{ fontSize: 16 }} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} totalItems={filtered.length} perPage={ITEMS_PER_PAGE} />}
      </div>

      <Modal isOpen={crud.modalOpen} onClose={crud.closeModal} title={crud.editingItem ? 'Edit Department' : 'Add Department'} size="md">
        <DepartmentForm defaultValues={crud.editingItem || { status: 'active' }} onSubmit={crud.handleSubmit} onClose={crud.closeModal} />
      </Modal>
      <ConfirmDialog isOpen={crud.deleteDialogOpen} onClose={crud.closeDelete} onConfirm={crud.handleDelete} title="Delete Department" />
    </div>
  );
}

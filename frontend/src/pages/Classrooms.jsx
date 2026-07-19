// src/pages/Classrooms.jsx
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchClassrooms, addClassroomAsync, updateClassroomAsync, deleteClassroomAsync } from '../redux/slices/classroomsSlice';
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
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';

function ClassroomForm({ defaultValues, onSubmit, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Room Name/ID *</label>
          <input {...register('name', { required: 'Required' })} className="form-input" placeholder="RM 101" />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="form-label">Building</label>
          <input {...register('building')} className="form-input" placeholder="Main Block" />
        </div>
        <div>
          <label className="form-label">Floor</label>
          <input {...register('floor')} className="form-input" placeholder="1st" />
        </div>
        <div>
          <label className="form-label">Capacity *</label>
          <input type="number" {...register('capacity', { required: 'Required', min: 1 })} className="form-input" placeholder="60" />
          {errors.capacity && <p className="form-error">{errors.capacity.message}</p>}
        </div>
        <div>
          <label className="form-label">Room Type</label>
          <select {...register('type')} className="form-input">
            <option value="Classroom">Classroom</option>
            <option value="Lecture Hall">Lecture Hall</option>
            <option value="Lab">Lab</option>
            <option value="Computer Lab">Computer Lab</option>
            <option value="Seminar Hall">Seminar Hall</option>
          </select>
        </div>
        <div>
          <label className="form-label">Status</label>
          <select {...register('status')} className="form-input">
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Classroom</button>
      </div>
    </form>
  );
}

export default function Classrooms() {
  const dispatch = useDispatch();
  const classrooms = useSelector(s => s.classrooms.items);
  const loading = useSelector(s => s.classrooms.loading);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchClassrooms());
  }, [dispatch]);

  const crud = useCrud({ items: classrooms, addAction: addClassroomAsync, updateAction: updateClassroomAsync, deleteAction: deleteClassroomAsync, dispatch, entityName: 'Classroom' });

  const filtered = useMemo(() => filterBySearch(classrooms, search, ['roomNumber', 'type']), [classrooms, search]);
  const { page, totalPages, paginatedItems, goToPage } = usePagination(filtered, ITEMS_PER_PAGE);

  const statusColors = { available: 'badge-green', occupied: 'badge-yellow', maintenance: 'badge-red' };
  const typeColors = { Lab: 'badge-purple', 'Computer Lab': 'badge-blue', 'Lecture Hall': 'badge-green', Classroom: 'badge-blue', 'Seminar Hall': 'badge-yellow' };

  const totalCapacity = classrooms.reduce((sum, c) => sum + Number(c.capacity), 0);

  return (
    <div className="animate-fade-in space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2"><MeetingRoomIcon className="text-primary-600" />Classrooms</h1>
          <p className="page-subtitle">{classrooms.length} rooms · {totalCapacity} total capacity</p>
        </div>
        <button onClick={crud.openAdd} className="btn-primary"><AddIcon style={{ fontSize: 18 }} />Add Classroom</button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Rooms', value: classrooms.length, color: 'text-blue-600' },
          { label: 'Available', value: classrooms.filter(c => c.status === 'available').length, color: 'text-green-600' },
          { label: 'Labs', value: classrooms.filter(c => c.type.includes('Lab')).length, color: 'text-purple-600' },
          { label: 'Total Capacity', value: totalCapacity, color: 'text-orange-600' },
        ].map(item => (
          <div key={item.label} className="card p-4">
            <p className="text-xs text-gray-500">{item.label}</p>
            <p className={`text-2xl font-bold mt-1 ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="card p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by room name, building…" className="max-w-sm" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['Room', 'Building', 'Floor', 'Capacity', 'Type', 'Status', 'Actions'].map(h => (
                <th key={h} className="table-header text-left">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.map(room => (
                <tr key={room.id} className="hover:bg-gray-50/50">
                  <td className="table-cell font-semibold text-gray-900">{room.name}</td>
                  <td className="table-cell text-gray-500">{room.building}</td>
                  <td className="table-cell text-gray-500">{room.floor}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <PeopleAltIcon style={{ fontSize: 14 }} className="text-gray-400" />
                      <span className="font-medium">{room.capacity}</span>
                    </div>
                  </td>
                  <td className="table-cell"><span className={`badge ${typeColors[room.type] || 'badge-blue'}`}>{room.type}</span></td>
                  <td className="table-cell"><span className={`badge ${statusColors[room.status]}`}>{room.status}</span></td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button onClick={() => crud.openEdit(room)} className="btn-ghost text-primary-600 px-2 py-1.5"><EditIcon style={{ fontSize: 16 }} /></button>
                      <button onClick={() => crud.openDelete(room.id)} className="btn-ghost text-red-500 px-2 py-1.5"><DeleteIcon style={{ fontSize: 16 }} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} totalItems={filtered.length} perPage={ITEMS_PER_PAGE} />}
      </div>

      <Modal isOpen={crud.modalOpen} onClose={crud.closeModal} title={crud.editingItem ? 'Edit Classroom' : 'Add Classroom'} size="md">
        <ClassroomForm defaultValues={crud.editingItem || { type: 'Classroom', status: 'available' }} onSubmit={crud.handleSubmit} onClose={crud.closeModal} />
      </Modal>
      <ConfirmDialog isOpen={crud.deleteDialogOpen} onClose={crud.closeDelete} onConfirm={crud.handleDelete} title="Delete Classroom" />
    </div>
  );
}

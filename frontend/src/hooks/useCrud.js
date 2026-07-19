// src/hooks/useCrud.js
import { useState } from 'react';
import { toast } from 'react-toastify';

export function useCrud({ items, addAction, updateAction, deleteAction, dispatch, entityName = 'Item' }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const openAdd = () => { setEditingItem(null); setModalOpen(true); };
  const openEdit = (item) => { setEditingItem(item); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingItem(null); };

  const openDelete = (id) => { setDeletingId(id); setDeleteDialogOpen(true); };
  const closeDelete = () => { setDeletingId(null); setDeleteDialogOpen(false); };

  const handleSubmit = (data) => {
    if (editingItem) {
      dispatch(updateAction({ ...editingItem, ...data }));
      toast.success(`${entityName} updated successfully!`);
    } else {
      dispatch(addAction(data));
      toast.success(`${entityName} added successfully!`);
    }
    closeModal();
  };

  const handleDelete = () => {
    dispatch(deleteAction(deletingId));
    toast.success(`${entityName} deleted successfully!`);
    closeDelete();
  };

  return {
    modalOpen, deleteDialogOpen, editingItem, deletingId,
    openAdd, openEdit, closeModal, openDelete, closeDelete,
    handleSubmit, handleDelete,
  };
}

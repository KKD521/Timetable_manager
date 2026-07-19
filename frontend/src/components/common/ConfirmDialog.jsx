// src/components/common/ConfirmDialog.jsx
import { Modal } from './Modal';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

export function ConfirmDialog({ isOpen, onClose, onConfirm, title = 'Confirm Action', message, confirmLabel = 'Delete', loading = false }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="sm"
      footer={
        <>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="btn-danger"
          >
            {loading ? 'Deleting…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center py-2">
        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <WarningAmberIcon className="text-red-500" style={{ fontSize: 32 }} />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed">
          {message || 'Are you sure you want to delete this item? This action cannot be undone.'}
        </p>
      </div>
    </Modal>
  );
}

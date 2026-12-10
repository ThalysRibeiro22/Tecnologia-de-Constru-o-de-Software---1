import React from 'react';
import { Feedback, Modal } from './Feedback.jsx';

export default function ConfirmModal({ item, error, busy, onCancel, onConfirm }) {
  return <Modal title="Confirmar exclusão" onClose={onCancel}><div className="confirm-body">{error && <Feedback>{error}</Feedback>}<p>Deseja excluir <strong>{item}</strong>? Esta ação não pode ser desfeita.</p><div className="form-actions"><button className="secondary" onClick={onCancel}>Cancelar</button><button className="button-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Excluindo...' : 'Excluir registro'}</button></div></div></Modal>;
}

import React from 'react';

export function Loading({ children = 'Carregando...' }) {
  return <div className="notice loading" role="status"><span className="spinner" aria-hidden="true" />{children}</div>;
}

export function Feedback({ type = 'error', children, action, onAction }) {
  return <div className={`notice ${type}`} role={type === 'error' ? 'alert' : 'status'}>
    <span>{children}</span>{action && <button className="text-button" type="button" onClick={onAction}>{action}</button>}
  </div>;
}

export function Modal({ title, onClose, children, wide = false }) {
  React.useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-heading"><h2 id="modal-title">{title}</h2><button className="icon-button" type="button" onClick={onClose} aria-label="Fechar">×</button></div>
      {children}
    </section>
  </div>;
}
